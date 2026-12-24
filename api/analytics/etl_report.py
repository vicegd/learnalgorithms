#!/usr/bin/env python3
"""
Reproducible ETL pipeline for learnalgorithms.dev teaching-innovation analytics.

Extracts anonymized telemetry events from SQLite (api.sqlite3) or from an
exported CSV (/admin/events?format=csv), cleans and aggregates learning metrics
(reading time, scroll depth, zero-result searches, opened checkpoints, Core Web
Vitals), and outputs structured JSON and a Markdown report ready for annual
teaching-innovation reports.

Standard library only (no third-party packages).
"""
import argparse
import csv
import datetime
import json
import math
import re
import sqlite3
import statistics
from collections import Counter, defaultdict
from pathlib import Path

try:
    from names import country_name, language_name
except ImportError:  # imported as a package module
    from .names import country_name, language_name

STOPWORDS = frozenset({
    # English
    "the", "and", "for", "that", "this", "with", "from", "have", "was", "were", "are", "but",
    "not", "you", "your", "very", "more", "some", "into", "about", "just", "like", "what",
    "when", "where", "which", "how", "can", "could", "would", "should", "there", "their",
    "been", "being", "than", "then", "also", "only", "page", "lesson",
    # Spanish
    "los", "las", "una", "uno", "unos", "unas", "para", "por", "con", "sin", "sobre", "entre",
    "como", "pero", "mas", "muy", "este", "esta", "estos", "estas", "eso", "esa", "todo",
    "toda", "todos", "que", "del", "hay", "ser", "esta", "son", "fue", "tiene", "bien",
})
TOKEN_RE = re.compile(r"[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]{3,}")

INTENT_LEXICON = {
    "bug_typo": ("typo", "error", "broken", "bug", "wrong", "errata", "fallo", "roto", "mal", "incorrect"),
    "confusion": ("confus", "unclear", "hard", "difficult", "understand", "duda", "entiendo", "difícil", "dificil", "claro", "explic"),
    "suggestion": ("add", "more", "example", "diagram", "visual", "improve", "añadir", "ejemplo", "mejorar", "falt", "suggest", "would be"),
    "positive": ("great", "clear", "helpful", "good", "nice", "excellent", "thanks", "genial", "claro", "útil", "util", "buen", "gracias", "excelente"),
}


def classify_comment_intent(text, helpful=None):
    low = (text or "").lower()
    for intent in ("bug_typo", "confusion", "suggestion", "positive"):
        if any(kw in low for kw in INTENT_LEXICON[intent]):
            return intent
    if helpful is True:
        return "positive"
    if helpful is False:
        return "confusion"
    return "neutral"


ES_MARKERS = frozenset({
    "que", "los", "las", "una", "para", "por", "con", "muy", "más", "mas", "bien",
    "pero", "este", "esta", "esto", "gracias", "genial", "claro", "ejemplo", "duda", "error", "entiendo",
})


def detect_language(text):
    low = (text or "").lower()
    if any(ch in low for ch in "áéíóúüñ¿¡"):
        return "es"
    words = TOKEN_RE.findall(low)
    es_hits = sum(1 for w in words if w in ES_MARKERS)
    return "es" if es_hits >= 1 else "en"


def polarity_score(text, helpful=None):
    low = (text or "").lower()
    pos = sum(1 for kw in INTENT_LEXICON["positive"] if kw in low)
    neg = sum(1 for kw in INTENT_LEXICON["bug_typo"] + INTENT_LEXICON["confusion"] if kw in low)
    if pos == 0 and neg == 0:
        if helpful is True:
            return 0.5
        if helpful is False:
            return -0.5
        return 0.0
    return round((pos - neg) / (pos + neg), 2)


def analyze_nlp(feedback_list, all_searches):
    term_counts = Counter()
    bigram_counts = Counter()
    intents = Counter()
    languages = Counter()
    polarities = []
    classified_comments = []

    def add_text_ngrams(text, weight=1):
        toks = [t for t in TOKEN_RE.findall((text or "").lower()) if t not in STOPWORDS]
        for t in toks:
            term_counts[t] += weight
        for a, b in zip(toks, toks[1:]):
            bigram_counts[f"{a} {b}"] += weight

    for q, count in all_searches.items():
        add_text_ngrams(q, count)

    for f in feedback_list:
        comment = (f.get("comment") or "").strip()
        if not comment:
            continue
        intent = classify_comment_intent(comment, f.get("helpful"))
        lang = detect_language(comment)
        pol = polarity_score(comment, f.get("helpful"))
        intents[intent] += 1
        languages[lang] += 1
        polarities.append(pol)
        classified_comments.append({
            "page": f.get("page", ""),
            "intent": intent,
            "lang": lang,
            "polarity": pol,
            "comment": comment,
        })
        add_text_ngrams(comment, 1)

    return {
        "analyzedComments": len(classified_comments),
        "avgPolarity": round(statistics.mean(polarities), 2) if polarities else None,
        "languages": dict(languages.most_common()),
        "intentBreakdown": dict(intents.most_common()),
        "topTerms": [{"term": t, "count": c} for t, c in term_counts.most_common(15)],
        "topBigrams": [{"bigram": bg, "count": c} for bg, c in bigram_counts.most_common(10)],
    }


def extract_from_sqlite(db_path):
    conn = sqlite3.connect(db_path)
    try:
        rows = conn.execute(
            """SELECT ts, day, session_id, event_type, page, duration_ms, scroll_pct, meta
               FROM telemetry_events ORDER BY id ASC"""
        ).fetchall()
    finally:
        conn.close()
    events = []
    for ts, day, sid, et, pg, dur, sc, meta_raw in rows:
        meta = json.loads(meta_raw) if meta_raw else {}
        events.append({
            "ts": ts,
            "day": day,
            "sessionId": sid,
            "eventType": et,
            "page": pg,
            "durationMs": dur,
            "scrollPct": sc,
            "meta": meta if isinstance(meta, dict) else {},
        })
    return events


def extract_from_csv(csv_path):
    events = []
    with open(csv_path, encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            meta_str = (row.get("meta") or "").lstrip("'")
            try:
                meta = json.loads(meta_str) if meta_str else {}
            except ValueError:
                meta = {}
            dur = int(row["durationMs"]) if row.get("durationMs") else None
            sc = int(row["scrollPct"]) if row.get("scrollPct") else None
            events.append({
                "ts": row.get("ts", ""),
                "day": row.get("day", ""),
                "sessionId": row.get("sessionId", ""),
                "eventType": row.get("eventType", ""),
                "page": (row.get("page") or "").lstrip("'"),
                "durationMs": dur,
                "scrollPct": sc,
                "meta": meta if isinstance(meta, dict) else {},
            })
    return events


def extract_extras_from_sqlite(db_path):
    conn = sqlite3.connect(db_path)
    feedback, issues = [], []
    try:
        tables = {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
        if "feedback" in tables:
            rows = conn.execute(
                "SELECT page, helpful, comment, day FROM feedback ORDER BY id DESC LIMIT 500"
            ).fetchall()
            feedback = [{"page": p, "helpful": bool(h), "comment": c, "day": d} for p, h, c, d in rows]
        if "github_issues" in tables:
            rows = conn.execute(
                "SELECT delivery, action, number, title, url, received FROM github_issues ORDER BY received DESC LIMIT 200"
            ).fetchall()
            issues = [
                {"delivery": d, "action": a, "number": n, "title": t, "url": u, "received": r}
                for d, a, n, t, u, r in rows
            ]
    finally:
        conn.close()
    return feedback, issues


def percentile(values, p):
    if not values:
        return None
    s = sorted(values)
    idx = min(len(s) - 1, max(0, int(round((p / 100.0) * (len(s) - 1)))))
    return s[idx]


def analyze_visits(events, visit_timeout=30, bot_hits=None):
    """Visit statistics without cookies.

    A visitor is a daily key (or, for events recorded before the key existed, a tab
    session). A visitor that never left a page (no page_leave) is counted as a probable
    robot when it opened a single page, or when its browser never reported the page
    load either (no web_vitals): crawlers that run JavaScript behave like that, some
    of them coming back to a new page every hour or so. A person's browser sends both
    when the page is closed or hidden.
    Robots that declare themselves are not stored as events; they arrive here as
    `bot_hits` (rows with day, bot, page, hits). Every other figure (visits,
    countries, languages, referring sites, devices) counts people only.
    """
    groups = {}
    for e in events:
        key = e.get("visitor") or e.get("sessionId")
        day = e.get("day")
        if not key or not day:
            continue
        g = groups.setdefault((day, key), {"leaves": 0, "vitals": 0, "ms": 0, "pages": set(), "ts": [], "keyed": bool(e.get("visitor")),
                                           "country": None, "lang": None, "refs": [], "devices": [],
                                           "views": []})
        et = e.get("eventType")
        if et == "page_leave":
            g["leaves"] += 1
            dur = e.get("durationMs")
            if isinstance(dur, int) and not isinstance(dur, bool) and dur > 0:
                g["ms"] += dur
        elif et == "web_vitals":
            g["vitals"] += 1
        elif et == "page_view":
            g["pages"].add(e.get("page"))
            # Older events kept the referring domain in meta.referrerHost.
            ref = e.get("referrer") or (e.get("meta") or {}).get("referrerHost")
            if ref:
                g["refs"].append(str(ref).lower().removeprefix("www."))
            g["views"].append(e.get("page"))
            vp = (e.get("meta") or {}).get("viewport")
            if vp in ("mobile", "tablet", "desktop"):
                g["devices"].append(vp)
        g["country"] = g["country"] or e.get("country")
        g["lang"] = g["lang"] or e.get("lang")
        if e.get("ts"):
            g["ts"].append(str(e["ts"]))

    people, robots, visits = Counter(), Counter(), Counter()
    countries, langs, refs, devices = Counter(), Counter(), Counter(), Counter()
    page_views, page_visitors = Counter(), Counter()
    reading_ms = 0
    for (day, _key), g in groups.items():
        if g["leaves"] == 0 and (len(g["pages"]) <= 1 or g["vitals"] == 0):
            robots[day] += 1
            continue
        people[day] += 1
        n = 1
        if g["keyed"]:
            times = []
            for t in g["ts"]:
                try:
                    times.append(datetime.datetime.fromisoformat(t))
                except ValueError:
                    pass
            times.sort()
            n += sum(1 for x, y in zip(times, times[1:]) if (y - x).total_seconds() > visit_timeout * 60)
        visits[day] += n
        reading_ms += g["ms"]
        if g["country"]:
            countries[g["country"]] += 1
        if g["lang"]:
            langs[g["lang"]] += 1
        # Source of the visitor: the first external site it came from, or "Direct" (typed
        # address, bookmark, link in an app or e-mail, or a browser that hides the referrer).
        refs[g["refs"][0] if g["refs"] else "Direct"] += 1
        # Device of the visitor (the one it used first that day).
        if g["devices"]:
            devices[g["devices"][0]] += 1
        page_views.update(g["views"])
        page_visitors.update(set(g["views"]))

    declared, declared_by_day, declared_pages = Counter(), Counter(), Counter()
    for r in bot_hits or []:
        declared[r["bot"]] += r["hits"]
        declared_by_day[r["day"]] += r["hits"]
        declared_pages[r["page"]] += r["hits"]

    days = sorted(set(people) | set(robots) | set(declared_by_day))
    weekly = Counter()
    for d in days:
        try:
            y, w, _ = datetime.date.fromisoformat(d).isocalendar()
            weekly[f"{y}-W{w:02d}"] += people[d]
        except ValueError:
            pass
    active = [people[d] for d in days if people[d]]
    return {
        "visitorDays": sum(people.values()),
        "visits": sum(visits.values()),
        "pageViews": sum(page_views.values()),
        # Time with the pages visible on screen (the browser pauses the count while the tab
        # is hidden; at most one hour per page), people only.
        "readingMs": reading_ms,
        "avgReadingPerVisitMs": round(reading_ms / sum(visits.values())) if sum(visits.values()) else None,  # people only, all pages (the Top views table shows the first ones)
        "visitTimeoutMinutes": visit_timeout,
        "avgVisitorsPerDay": round(statistics.mean(active), 1) if active else 0,
        "maxVisitorsPerDay": max(active) if active else 0,
        "robots": {
            "probable": sum(robots.values()),
            "declaredHits": sum(declared.values()),
            "declared": [{"bot": b, "hits": n} for b, n in declared.most_common(15)],
            "declaredPages": [{"page": p, "hits": n} for p, n in declared_pages.most_common(10)],
        },
        "daily": [
            {"day": d, "visitors": people[d], "visits": visits[d], "probableRobots": robots[d],
             "declaredRobotHits": declared_by_day[d]}
            for d in reversed(days)
        ],
        "weekly": [{"week": w, "visitors": n} for w, n in sorted(weekly.items())],
        "countries": [{"country": c, "visits": n} for c, n in countries.most_common(30)],
        "referrers": [{"domain": r, "visits": n} for r, n in refs.most_common(30)],
        "languages": [{"lang": l, "visits": n} for l, n in langs.most_common(30)],
        "devices": dict(devices.most_common()),
        "pages": {p: {"views": n, "visitors": page_visitors[p]} for p, n in page_views.items()},
    }


def analyze_later(events):
    """Sections marked to review later: where students get stuck."""
    marked, done, removed = Counter(), Counter(), Counter()
    titles = {}
    for e in events:
        et = e.get("eventType")
        if et not in ("section_later", "section_later_done", "section_later_remove"):
            continue
        meta = e.get("meta") or {}
        key = (e["page"], str(meta.get("anchor") or ""))
        if meta.get("title"):
            titles[key] = str(meta["title"])
        {"section_later": marked, "section_later_done": done, "section_later_remove": removed}[et][key] += 1
    rows = [
        {"page": p, "anchor": a, "title": titles.get((p, a), a), "marked": n,
         "understood": done.get((p, a), 0), "unmarked": removed.get((p, a), 0)}
        for (p, a), n in marked.most_common(20)
    ]
    return {"total": sum(marked.values()), "understood": sum(done.values()), "sections": rows}


def analyze_tools(events):
    """Use of the study tools beyond opening their pages."""
    reviews, known = 0, 0
    counts = Counter()
    imports = Counter()
    tool_pages = ("/flashcards", "/cheat-sheet", "/knowledge-graph", "/benchmarks", "/my-study", "/later", "/ask")
    visits = Counter()
    for e in events:
        et, meta = e.get("eventType"), e.get("meta") or {}
        if et == "page_view" and e.get("page") in tool_pages:
            visits[e["page"]] += 1
        elif et == "flashcard_review":
            reviews += 1
            known += 1 if meta.get("result") == "known" else 0
        elif et in ("data_export", "data_delete", "graph_select", "benchmark_run"):
            counts[et] += 1
        elif et == "data_import":
            imports[str(meta.get("mode") or "unknown")] += 1
    return {
        "pageViews": dict(visits.most_common()),
        "flashcardReviews": reviews,
        "flashcardKnownPct": round(100 * known / reviews, 1) if reviews else None,
        "exports": counts["data_export"],
        "imports": dict(imports),
        "deletes": counts["data_delete"],
        "graphSelections": counts["graph_select"],
        "benchmarkRuns": counts["benchmark_run"],
    }


def analyze_questions(questions):
    """Private questions per lesson and answer times (their text is not used)."""
    questions = questions or []
    by_page = Counter((q.get("page") or "(no page)") for q in questions)
    waits = []
    for q in questions:
        if q.get("status") == "answered" and q.get("answeredDay") and q.get("day"):
            try:
                waits.append((datetime.date.fromisoformat(q["answeredDay"])
                              - datetime.date.fromisoformat(q["day"])).days)
            except ValueError:
                pass
    return {
        "total": len(questions),
        "answered": sum(1 for q in questions if q.get("status") == "answered"),
        "medianDaysToAnswer": statistics.median(waits) if waits else None,
        "byPage": [{"page": p, "questions": n} for p, n in by_page.most_common(15)],
    }


def analyze_code_runs(events):
    """Runs of the code of the lessons (the Run button): resource_click events with
    kind code_run and target "<block>:<language>"."""
    def empty():
        return {"runs": 0, "edited": 0, "errors": 0, "stopped": 0}

    total, langs, pages, blocks = empty(), defaultdict(empty), defaultdict(empty), defaultdict(empty)
    sessions, editors, all_sessions = set(), set(), set()
    for e in events:
        sid = e.get("sessionId")
        if sid:
            all_sessions.add(sid)
        meta = e.get("meta") or {}
        if e.get("eventType") != "resource_click" or meta.get("kind") != "code_run":
            continue
        block, _, lang = str(meta.get("target") or "").rpartition(":")
        edited = meta.get("edited") in (True, 1, "true")
        # events before 25 December 2026 have no outcome
        outcome = meta.get("outcome")
        for row in (total, langs[lang or "unknown"], pages[e.get("page") or "unknown"], blocks[block or "unknown"]):
            row["runs"] += 1
            row["edited"] += edited
            row["errors"] += outcome == "error"
            row["stopped"] += outcome == "stopped"
        if sid:
            sessions.add(sid)
            if edited:
                editors.add(sid)

    def table(rows, key, limit=None):
        ordered = sorted(rows.items(), key=lambda kv: (-kv[1]["runs"], kv[0]))
        return [{key: k, **v} for k, v in ordered[:limit]]

    return {
        **total,
        "editedPct": round(100 * total["edited"] / total["runs"], 1) if total["runs"] else None,
        "sessions": len(sessions),
        "sessionsPct": round(100 * len(sessions) / len(all_sessions), 1) if all_sessions else None,
        "sessionsEditing": len(editors),
        "byLanguage": table(langs, "language"),
        "byPage": table(pages, "page", 20),
        "byBlock": table(blocks, "block", 20),
    }


def transform(events, feedback=None, issues=None, popular=None, survey=None, questions=None, bot_hits=None):
    sessions = set()
    days = set()
    by_type = Counter()
    page_views = Counter()
    page_durations = defaultdict(list)
    page_scrolls = defaultdict(list)
    completions = Counter()
    uncompletions = Counter()
    zero_searches = Counter()
    all_searches = Counter()
    top_checkpoints = Counter()
    resource_by_kind = Counter()
    cheat_filters = Counter()
    cheat_compares = 0
    daily_events = Counter()
    daily_sessions = defaultdict(set)
    device_counts = Counter()
    ttfb_vals, lcp_vals, cls_vals = [], [], []
    transfer_kb_vals, co2_mg_vals = [], []

    for e in events:
        if e["sessionId"]:
            sessions.add(e["sessionId"])
        if e["day"]:
            days.add(e["day"])
            daily_events[e["day"]] += 1
            if e["sessionId"]:
                daily_sessions[e["day"]].add(e["sessionId"])
        et = e["eventType"]
        by_type[et] += 1
        page = e["page"]
        meta = e.get("meta") or {}

        if et == "page_view":
            page_views[page] += 1
            vp = str(meta.get("viewport") or "")
            if vp in ("mobile", "tablet", "desktop"):
                device_counts[vp] += 1
            elif "x" in vp:
                try:
                    w = int(vp.split("x", 1)[0])
                    if w < 768:
                        device_counts["mobile"] += 1
                    elif w < 1024:
                        device_counts["tablet"] += 1
                    else:
                        device_counts["desktop"] += 1
                except ValueError:
                    pass
        elif et == "page_leave":
            if isinstance(e["durationMs"], int) and e["durationMs"] >= 0:
                page_durations[page].append(e["durationMs"])
            if isinstance(e["scrollPct"], int) and 0 <= e["scrollPct"] <= 100:
                page_scrolls[page].append(e["scrollPct"])
        elif et == "lesson_complete":
            completions[page] += 1
        elif et == "lesson_uncomplete":
            uncompletions[page] += 1
        elif et == "search" and meta.get("query"):
            q = str(meta["query"]).strip().lower()
            if q:
                all_searches[q] += 1
                if meta.get("results") == 0:
                    zero_searches[q] += 1
        elif et == "details_open" and meta.get("summary"):
            top_checkpoints[str(meta["summary"])] += 1
        elif et == "resource_click":
            kind = str(meta.get("kind") or "other")
            resource_by_kind[kind] += 1
        elif et == "cheat_sheet_filter":
            label = str(meta.get("paradigm") or meta.get("property") or meta.get("filter") or "filter")
            cheat_filters[label] += 1
        elif et == "cheat_sheet_compare":
            cheat_compares += 1
        elif et == "web_vitals":
            if isinstance(meta.get("ttfbMs"), (int, float)):
                ttfb_vals.append(meta["ttfbMs"])
            if isinstance(meta.get("lcpMs"), (int, float)):
                lcp_vals.append(meta["lcpMs"])
            if isinstance(meta.get("cls"), (int, float)):
                cls_vals.append(meta["cls"])
            if isinstance(meta.get("transferKB"), (int, float)):
                transfer_kb_vals.append(meta["transferKB"])
            if isinstance(meta.get("co2Mg"), (int, float)):
                co2_mg_vals.append(meta["co2Mg"])

    top_pages = []
    for pg, views in page_views.most_common(25):
        durs = page_durations.get(pg, [])
        scs = page_scrolls.get(pg, [])
        top_pages.append({
            "page": pg,
            "views": views,
            "medianDurationSec": round(statistics.median(durs) / 1000.0, 1) if durs else None,
            "avgScrollPct": round(statistics.mean(scs), 1) if scs else None,
            "completions": completions.get(pg, 0),
            "uncompletions": uncompletions.get(pg, 0),
        })

    fb_list = list(feedback or [])
    fb_helpful = sum(1 for f in fb_list if f.get("helpful"))
    fb_not_helpful = len(fb_list) - fb_helpful
    fb_by_page_map = defaultdict(lambda: {"helpful": 0, "notHelpful": 0})
    fb_comments = []
    for f in fb_list:
        pg = f.get("page") or ""
        if f.get("helpful"):
            fb_by_page_map[pg]["helpful"] += 1
        else:
            fb_by_page_map[pg]["notHelpful"] += 1
        if f.get("comment"):
            fb_comments.append({
                "day": f.get("day", ""),
                "page": pg,
                "helpful": bool(f.get("helpful")),
                "comment": str(f.get("comment")),
            })
    fb_by_page = [
        {"page": pg, "helpful": v["helpful"], "notHelpful": v["notHelpful"]}
        for pg, v in sorted(fb_by_page_map.items(), key=lambda kv: -(kv[1]["helpful"] + kv[1]["notHelpful"]))[:20]
    ]

    issues_list = list(issues or [])
    popular_list = list(popular or [])
    nlp = analyze_nlp(fb_list, all_searches)

    daily_activity = [
        {"day": d, "events": daily_events[d], "sessions": len(daily_sessions[d])}
        for d in sorted(daily_events.keys())[-30:]
    ]
    total_dev = sum(device_counts.values())
    devices = {
        "total": total_dev,
        "desktop": device_counts.get("desktop", 0),
        "tablet": device_counts.get("tablet", 0),
        "mobile": device_counts.get("mobile", 0),
    }

    return {
        "visits": analyze_visits(events, bot_hits=bot_hits),
        "reviewLater": analyze_later(events),
        "tools": analyze_tools(events),
        "codeRuns": analyze_code_runs(events),
        "questions": analyze_questions(questions),
        "totals": {
            "events": len(events),
            "sessions": len(sessions),
            "activeDays": len(days),
            "completions": sum(completions.values()),
            "feedback": len(fb_list),
            "issues": len(issues_list),
        },
        "eventsByType": dict(by_type.most_common()),
        "dailyActivity": daily_activity,
        "devices": devices,
        "topPages": top_pages,
        "popularPages": popular_list,
        "topSearches": [{"query": q, "count": c} for q, c in all_searches.most_common(15)],
        "zeroResultSearches": [{"query": q, "count": c} for q, c in zero_searches.most_common(20)],
        "topCheckpoints": [{"summary": s, "count": c} for s, c in top_checkpoints.most_common(20)],
        "resourceClicks": dict(resource_by_kind.most_common()),
        "cheatSheetUsage": {
            "filters": dict(cheat_filters.most_common(15)),
            "compares": cheat_compares,
        },
        "feedback": {
            "total": len(fb_list),
            "helpful": fb_helpful,
            "notHelpful": fb_not_helpful,
            "byPage": fb_by_page,
            "recentComments": fb_comments[:25],
        },
        "survey": survey or {"total": 0, "averages": {}, "distribution": {}, "entries": []},
        "nlp": nlp,
        "abExperiments": analyze_ab_experiments(events),
        "mlClustering": cluster_lessons_kmeans(top_pages, k=3),
        "issues": issues_list[:20],
        "webVitals": {
            "samples": max(len(ttfb_vals), len(lcp_vals), len(cls_vals)),
            "ttfbP50Ms": percentile(ttfb_vals, 50),
            "ttfbP95Ms": percentile(ttfb_vals, 95),
            "lcpP50Ms": percentile(lcp_vals, 50),
            "lcpP95Ms": percentile(lcp_vals, 95),
            "clsP95": percentile(cls_vals, 95),
        },
        "greenSoftware": {
            "samples": len(co2_mg_vals),
            "avgTransferKB": round(statistics.mean(transfer_kb_vals), 1) if transfer_kb_vals else None,
            "p95TransferKB": percentile(transfer_kb_vals, 95),
            "avgCo2Mg": round(statistics.mean(co2_mg_vals), 1) if co2_mg_vals else None,
            "totalCo2Grams": round(sum(co2_mg_vals) / 1000.0, 4) if co2_mg_vals else None,
            "rating": (
                "A+" if co2_mg_vals and statistics.mean(co2_mg_vals) < 95 else
                "A" if co2_mg_vals and statistics.mean(co2_mg_vals) < 186 else
                "B" if co2_mg_vals and statistics.mean(co2_mg_vals) < 341 else
                "C" if co2_mg_vals else None
            ),
        },
    }


def render_markdown(report):
    t = report["totals"]
    lines = [
        "# learnalgorithms.dev — Learning Analytics ETL Report",
        "",
        f"- **Total events:** {t['events']}",
        f"- **Anonymous sessions:** {t['sessions']}",
        f"- **Active days:** {t['activeDays']}",
        f"- **Lesson completions:** {t['completions']}",
        f"- **Feedback votes:** {t.get('feedback', 0)}",
        f"- **GitHub issue events:** {t.get('issues', 0)}",
    ]

    v = report.get("visits") or {}
    if v.get("visitorDays"):
        lines.extend([
            "", "## Visitors (no cookies)", "",
            "_Distinct visitors per day, identified by a key that changes every day and cannot be linked across days._",
            "",
            f"- **Visitor-days:** {v['visitorDays']}",
            f"- **Visits:** {v.get('visits', 0)} (a new visit starts after {v.get('visitTimeoutMinutes', 30)} minutes without activity)",
            f"- **Average visitors per day:** {v['avgVisitorsPerDay']} (max {v['maxVisitorsPerDay']})",
            f"- **Robots:** {v.get('robots', {}).get('probable', 0)} probable (never left a page, not counted as "
            f"visitors) and {v.get('robots', {}).get('declaredHits', 0)} page views of robots that declare themselves",
        ])
        if v.get("weekly"):
            lines.extend(["", "| Week | Visitors |", "| :--- | ---: |"])
            lines.extend(f"| {w['week']} | {w['visitors']} |" for w in v["weekly"])
        for title, key, col, label, name in (("Countries", "countries", "country", "Country", country_name),
                                             ("Sources (first site the visitor came from, or Direct)", "referrers", "domain", "Source", None),
                                             ("Browser languages", "languages", "lang", "Language", language_name)):
            if v.get(key):
                lines.extend(["", f"### {title}", "", f"| {label} | Visitors |",
                              "| :--- | ---: |"])
                lines.extend(f"| {name(r[col]) + ' (' + r[col] + ')' if name else r[col]} | {r['visits']} |"
                             for r in v[key])
                if key == "referrers":
                    robots = v.get("robots", {})
                    lines.extend(f"| 🤖 {r['bot']} | {r['hits']} |" for r in robots.get("declared", []))
                    if robots.get("probable"):
                        lines.append(f"| 🤖 Unidentified robots | {robots['probable']} |")
                    lines.extend(["", "_🤖 rows are robots, left out of every other figure. Named robots declare "
                                  "themselves (for them the figure is pages opened); unidentified robots open a single "
                                  "page and never leave it._"])

    rl = report.get("reviewLater") or {}
    if rl.get("total"):
        lines.extend([
            "", "## Sections Marked to Review Later (Difficulty Hotspots)", "",
            f"- **Marks:** {rl['total']} · **marked as understood:** {rl['understood']}",
            "", "| Page | Section | Marked | Understood | Unmarked |", "| :--- | :--- | ---: | ---: | ---: |",
        ])
        lines.extend(f"| `{s['page']}` | {s['title']} | {s['marked']} | {s['understood']} | {s['unmarked']} |"
                     for s in rl["sections"])

    tl = report.get("tools") or {}
    if tl.get("pageViews") or tl.get("flashcardReviews") or tl.get("exports"):
        lines.extend(["", "## Study Tools Usage", ""])
        if tl.get("pageViews"):
            lines.extend(["| Page | Views |", "| :--- | ---: |"])
            lines.extend(f"| `{p}` | {n} |" for p, n in tl["pageViews"].items())
            lines.append("")
        lines.extend([
            f"- **Flashcard reviews:** {tl['flashcardReviews']}"
            + (f" ({tl['flashcardKnownPct']}% known)" if tl.get("flashcardKnownPct") is not None else ""),
            f"- **My study:** {tl['exports']} exports, {sum(tl['imports'].values())} imports, {tl['deletes']} deletions",
            f"- **Knowledge graph selections:** {tl['graphSelections']} · **benchmark runs:** {tl['benchmarkRuns']}",
        ])

    cr = report.get("codeRuns") or {}
    if cr.get("runs"):
        names = {"java": "Java", "python": "Python", "javascript": "JavaScript"}
        lines.extend([
            "", "## Code Run in the Lessons", "",
            f"- **Runs:** {cr['runs']} · **with edited code:** {cr['edited']} ({cr['editedPct']}%)"
            f" · **ended in an error:** {cr['errors']} · **stopped (time limit):** {cr['stopped']}",
            f"- **Sessions that ran code:** {cr['sessions']} ({cr['sessionsPct']}% of all sessions)"
            f" · **that edited it:** {cr['sessionsEditing']}",
        ])
        for title, key, rows in (("Language", "language", cr["byLanguage"]), ("Page", "page", cr["byPage"]),
                                 ("Block", "block", cr["byBlock"])):
            lines.extend(["", f"| {title} | Runs | Edited | Errors | Stopped |", "| :--- | ---: | ---: | ---: | ---: |"])
            for r in rows:
                name = names.get(r[key], r[key]) if key == "language" else f"`{r[key]}`"
                lines.append(f"| {name} | {r['runs']} | {r['edited']} | {r['errors']} | {r['stopped']} |")

    qs = report.get("questions") or {}
    if qs.get("total"):
        median = qs.get("medianDaysToAnswer")
        lines.extend([
            "", "## Private Questions", "",
            f"- **Questions:** {qs['total']} · **answered:** {qs['answered']}"
            + (f" · **median days to answer:** {median}" if median is not None else ""),
            "", "| Page | Questions |", "| :--- | ---: |",
        ])
        lines.extend(f"| `{r['page']}` | {r['questions']} |" for r in qs["byPage"])

    if report.get("eventsByType"):
        lines.extend(["", "## Events by Type", ""])
        for et, count in report["eventsByType"].items():
            lines.append(f"- `{et}`: {count}")

    if report.get("dailyActivity"):
        lines.extend([
            "",
            "## Daily Activity",
            "",
            "| Day | Events | Anonymous sessions |",
            "| :--- | ---: | ---: |",
        ])
        for row in report["dailyActivity"]:
            lines.append(f"| {row['day']} | {row['events']} | {row['sessions']} |")

    dev = report.get("devices") or {}
    if dev.get("total", 0) > 0:
        tot = dev["total"]
        lines.extend([
            "",
            "## Devices (Page Views)",
            "",
            f"- **Desktop:** {dev['desktop']} ({round(100 * dev['desktop'] / tot)}%)",
            f"- **Mobile:** {dev['mobile']} ({round(100 * dev['mobile'] / tot)}%)",
            f"- **Tablet:** {dev['tablet']} ({round(100 * dev['tablet'] / tot)}%)",
        ])

    lines.extend([
        "",
        "## Top Pages",
        "",
        "| Page | Views | Median time (s) | Avg scroll (%) | Completions |",
        "| :--- | ---: | ---: | ---: | ---: |",
    ])
    for p in report["topPages"]:
        dur = f"{p['medianDurationSec']}" if p["medianDurationSec"] is not None else "—"
        sc = f"{p['avgScrollPct']}" if p["avgScrollPct"] is not None else "—"
        lines.append(f"| `{p['page']}` | {p['views']} | {dur} | {sc} | {p['completions']} |")

    if report.get("popularPages"):
        lines.extend(["", "## Popular Lessons (Matomo · Last 7 Days)", ""])
        for p in report["popularPages"]:
            lines.append(f"- `{p['page']}`: {p['visits']} visits")

    if report.get("topSearches"):
        lines.extend(["", "## Top Searches", ""])
        for item in report["topSearches"]:
            lines.append(f"- `{item['query']}` ({item['count']})")

    if report["zeroResultSearches"]:
        lines.extend(["", "## Zero-Result Searches (Content Gaps)", ""])
        for item in report["zeroResultSearches"]:
            lines.append(f"- `{item['query']}` ({item['count']})")

    if report["topCheckpoints"]:
        lines.extend(["", "## Most Opened Checkpoints & Solutions", ""])
        for item in report["topCheckpoints"]:
            lines.append(f"- {item['summary']} ({item['count']})")

    res_clicks = report.get("resourceClicks") or {}
    cs = report.get("cheatSheetUsage") or {}
    if res_clicks or cs.get("filters") or cs.get("compares"):
        lines.extend(["", "## Resource Clicks & Cheat Sheet Usage", ""])
        for kind, count in res_clicks.items():
            lines.append(f"- Resource click `{kind}`: {count}")
        if cs.get("compares"):
            lines.append(f"- Cheat Sheet algorithm comparisons: {cs['compares']}")
        for flt, count in (cs.get("filters") or {}).items():
            lines.append(f"- Cheat Sheet filter `{flt}`: {count}")

    fb = report.get("feedback") or {}
    if fb.get("total", 0) > 0:
        lines.extend([
            "",
            "## Student Feedback",
            "",
            f"- **Helpful:** {fb['helpful']} · **Not helpful:** {fb['notHelpful']} (total {fb['total']})",
        ])
        if fb.get("byPage"):
            lines.extend(["", "| Page | Helpful | Not helpful |", "| :--- | ---: | ---: |"])
            for row in fb["byPage"]:
                lines.append(f"| `{row['page']}` | {row['helpful']} | {row['notHelpful']} |")
        if fb.get("recentComments"):
            lines.extend(["", "### Recent Feedback Comments", ""])
            for c in fb["recentComments"]:
                tag = "Helpful" if c["helpful"] else "Not helpful"
                lines.append(f"- [{c['day']}] `{c['page']}` ({tag}): {c['comment']}")

    sv = report.get("survey") or {}
    if sv.get("total", 0) > 0:
        avg = sv.get("averages") or {}
        lines.extend([
            "",
            "## Student Satisfaction Survey (1–5 Scale)",
            "",
            f"- **Total responses:** {sv['total']}",
            f"- **Clarity of explanations:** {avg.get('clarity')} / 5",
            f"- **Usefulness for studying:** {avg.get('usefulness')} / 5",
            f"- **Interactive tools (Cheat Sheet, Knowledge Graph, Audio):** {avg.get('tools')} / 5",
            f"- **Overall satisfaction:** {avg.get('overall')} / 5",
        ])
        sv_comments = [e for e in (sv.get("entries") or []) if e.get("comment")][:15]
        if sv_comments:
            lines.extend(["", "### Recent Survey Comments", ""])
            for c in sv_comments:
                lines.append(f"- [{c['day']}] (overall {c['overall']}/5): {c['comment']}")

    nlp = report.get("nlp") or {}
    if nlp.get("analyzedComments", 0) > 0 or nlp.get("topTerms"):
        lines.extend(["", "## NLP Analysis (Feedback & Search Terms)", ""])
        if nlp.get("intentBreakdown"):
            intents_str = ", ".join(f"`{k}`: {v}" for k, v in nlp["intentBreakdown"].items())
            lines.append(f"- **Comment intent classification ({nlp['analyzedComments']} comments):** {intents_str}")
        if nlp.get("avgPolarity") is not None:
            lines.append(f"- **Average sentiment polarity (-1 to +1):** {nlp['avgPolarity']}")
        if nlp.get("languages"):
            lang_str = ", ".join(f"`{k}`: {v}" for k, v in nlp["languages"].items())
            lines.append(f"- **Detected comment languages:** {lang_str}")
        if nlp.get("topTerms"):
            terms_str = ", ".join(f"`{t['term']}` ({t['count']})" for t in nlp["topTerms"])
            lines.append(f"- **Top extracted terms:** {terms_str}")
        if nlp.get("topBigrams"):
            bg_str = ", ".join(f"`{b['bigram']}` ({b['count']})" for b in nlp["topBigrams"])
            lines.append(f"- **Top bigrams:** {bg_str}")

    issues = report.get("issues") or []
    if issues:
        lines.extend(["", "## GitHub Issues", ""])
        for it in issues:
            lines.append(f"- [{it.get('action', '')}] #{it.get('number', '')} {it.get('title', '')}")

    wv = report["webVitals"]
    if wv["samples"] > 0:
        lines.extend([
            "",
            "## Core Web Vitals",
            "",
            f"- Samples: {wv['samples']}",
            f"- TTFB p50 / p95: {wv['ttfbP50Ms']} ms / {wv['ttfbP95Ms']} ms",
            f"- LCP p50 / p95: {wv['lcpP50Ms']} ms / {wv['lcpP95Ms']} ms",
            f"- CLS p95: {wv['clsP95']}",
        ])

    gs = report.get("greenSoftware") or {}
    if gs.get("samples", 0) > 0:
        lines.extend([
            "",
            "## Green Software (Carbon Footprint · SWDM)",
            "",
            "_Estimated via the Sustainable Web Design Model (SWDM: ~0.35 mg CO2 per KB transferred over the network via `PerformanceResourceTiming`; cached PWA loads transfer ~0 KB). Ratings: **A+** < 95 mg, **A** < 186 mg, **B** < 341 mg, **C** >= 341 mg per visit._",
            "",
            f"- **Samples:** {gs['samples']} (real page loads reporting network transfer size)",
            f"- **Avg / p95 transfer per load:** {gs['avgTransferKB']} KB / {gs['p95TransferKB']} KB (data downloaded per visit)",
            f"- **Avg CO2 per visit:** {gs['avgCo2Mg']} mg (environmental rating **{gs['rating']}**)",
            f"- **Total estimated CO2 (period):** {gs['totalCo2Grams']} g (cumulative across all measured loads)",
        ])

    ab_exps = report.get("abExperiments") or []
    if ab_exps:
        lines.extend(["", "## UX A/B Experiments", ""])
        for exp in ab_exps:
            sig = "statistically significant (p < 0.05)" if exp.get("significant") else "not yet significant"
            lines.append(f"### Experiment `{exp['experiment']}` — z = {exp['zScore']}, p = {exp['pValue']} ({sig})")
            lines.append("")
            lines.append("| Variant | Exposures | Conversions | Conversion Rate (%) |")
            lines.append("| :--- | ---: | ---: | ---: |")
            for v in exp["variants"]:
                lines.append(f"| {v['variant']} | {v['exposures']} | {v['conversions']} | {v['ratePct']}% |")
            lines.append("")

    ml = report.get("mlClustering") or {}
    if ml.get("clusters"):
        sil = ml.get("silhouette")
        sil_interp = (
            "strong cluster separation" if sil is not None and sil >= 0.5 else
            "moderate cluster separation" if sil is not None and sil >= 0.25 else
            "overlapping engagement profiles" if sil is not None else "n/a"
        )
        lines.extend([
            "",
            "## Unsupervised ML — Lesson Engagement Clusters (K-Means)",
            "",
            "_Groups `/concepts/` lessons into engagement profiles via standardized (z-score) K-Means on views, median active time, average scroll depth, and completions. Silhouette score ranges from -1 to +1 (> 0.5 strong separation, 0.25–0.5 moderate, < 0.25 overlapping)._",
            "",
            f"- **Clusters (k):** {ml['k']} · **Silhouette score:** {sil} ({sil_interp})",
            "",
            "| Cluster | Lessons | Avg Views | Avg Time (s) | Avg Scroll (%) | Avg Completions | Representative Lessons |",
            "| :--- | ---: | ---: | ---: | ---: | ---: | :--- |",
        ])
        for cl in ml["clusters"]:
            samples = ", ".join(f"`{p}`" for p in (cl.get("samplePages") or [])[:4]) or "—"
            lines.append(
                f"| {cl['cluster']} | {cl['count']} | {cl['avgViews']} | {cl['avgDurationSec']} | {cl['avgScrollPct']}% | {cl['avgCompletions']} | {samples} |"
            )

    return "\n".join(lines) + "\n"


def two_proportion_z_test(conv_a, exp_a, conv_b, exp_b):
    """Two-sided two-proportion z-test returning (z_score, p_value) using stdlib math.erfc."""
    if exp_a <= 0 or exp_b <= 0:
        return None, None
    p_a = conv_a / exp_a
    p_b = conv_b / exp_b
    pooled = (conv_a + conv_b) / (exp_a + exp_b)
    se = math.sqrt(max(0.0, pooled * (1.0 - pooled) * (1.0 / exp_a + 1.0 / exp_b)))
    if se == 0.0:
        return 0.0, 1.0
    z = (p_b - p_a) / se
    p_val = math.erfc(abs(z) / math.sqrt(2.0))
    return round(z, 3), round(p_val, 4)


def analyze_ab_experiments(events):
    """Aggregate anonymous A/B exposures & conversions with two-proportion z-test significance."""
    exp_sessions = defaultdict(lambda: defaultdict(set))
    conv_sessions = defaultdict(lambda: defaultdict(set))
    for ev in events:
        et = ev.get("eventType")
        if et not in ("ab_exposure", "ab_conversion"):
            continue
        meta = ev.get("meta")
        if not isinstance(meta, dict):
            continue
        exp_id = str(meta.get("experiment") or "").strip()[:60]
        variant = str(meta.get("variant") or "").strip().upper()[:16]
        sid = ev.get("sessionId") or ""
        if not exp_id or not variant or not sid:
            continue
        if et == "ab_exposure":
            exp_sessions[exp_id][variant].add(sid)
        else:
            conv_sessions[exp_id][variant].add(sid)

    results = []
    for exp_id in sorted(exp_sessions.keys()):
        variants_map = exp_sessions[exp_id]
        variant_rows = []
        for v in sorted(variants_map.keys()):
            e_cnt = len(variants_map[v])
            c_cnt = len(conv_sessions[exp_id].get(v, set()) & variants_map[v]) or len(conv_sessions[exp_id].get(v, set()))
            rate = round((100.0 * c_cnt / e_cnt), 2) if e_cnt > 0 else 0.0
            variant_rows.append({
                "variant": v,
                "exposures": e_cnt,
                "conversions": c_cnt,
                "ratePct": rate,
            })
        z_score, p_value = (None, None)
        significant = False
        if len(variant_rows) >= 2:
            a, b = variant_rows[0], variant_rows[1]
            z_score, p_value = two_proportion_z_test(
                a["conversions"], a["exposures"], b["conversions"], b["exposures"]
            )
            significant = p_value is not None and p_value < 0.05
        results.append({
            "experiment": exp_id,
            "variants": variant_rows,
            "zScore": z_score,
            "pValue": p_value,
            "significant": significant,
        })
    return results


def cluster_lessons_kmeans(top_pages, k=3, max_iter=30):
    """Unsupervised ML: K-Means clustering on standardized lesson engagement features
    (views, medianDurationSec, avgScrollPct, completions) with deterministic farthest-point
    initialization and Silhouette Score evaluation (Python stdlib only)."""
    items = [p for p in top_pages if (p.get("page") or "").startswith("/concepts/")]
    n = len(items)
    if n < 3:
        return {"k": 0, "silhouette": None, "clusters": [], "assignments": []}
    k = min(k, n)

    raw_feats = [
        [
            float(p.get("views") or 0),
            float(p.get("medianDurationSec") or 0.0),
            float(p.get("avgScrollPct") or 0.0),
            float(p.get("completions") or 0),
        ]
        for p in items
    ]
    dim = 4
    means = [sum(row[j] for row in raw_feats) / n for j in range(dim)]
    stds = [
        math.sqrt(sum((row[j] - means[j]) ** 2 for row in raw_feats) / n) or 1.0
        for j in range(dim)
    ]
    X = [[(row[j] - means[j]) / stds[j] for j in range(dim)] for row in raw_feats]

    def dist2(a, b):
        return sum((a[j] - b[j]) ** 2 for j in range(dim))

    # Deterministic K-Means++ style farthest-point initialization
    centroids = [list(X[0])]
    while len(centroids) < k:
        best_idx = max(
            range(n),
            key=lambda i: min(dist2(X[i], c) for c in centroids),
        )
        centroids.append(list(X[best_idx]))

    labels = [0] * n
    for _ in range(max_iter):
        new_labels = [
            min(range(k), key=lambda c_idx: dist2(X[i], centroids[c_idx]))
            for i in range(n)
        ]
        if new_labels == labels:
            break
        labels = new_labels
        for c_idx in range(k):
            members = [X[i] for i in range(n) if labels[i] == c_idx]
            if members:
                centroids[c_idx] = [
                    sum(m[j] for m in members) / len(members) for j in range(dim)
                ]

    # Silhouette score
    sil_vals = []
    for i in range(n):
        ci = labels[i]
        same = [math.sqrt(dist2(X[i], X[j])) for j in range(n) if j != i and labels[j] == ci]
        a_i = sum(same) / len(same) if same else 0.0
        b_i = None
        for c_other in range(k):
            if c_other == ci:
                continue
            others = [math.sqrt(dist2(X[i], X[j])) for j in range(n) if labels[j] == c_other]
            if others:
                mean_d = sum(others) / len(others)
                if b_i is None or mean_d < b_i:
                    b_i = mean_d
        if b_i is None or max(a_i, b_i) == 0:
            sil_vals.append(0.0)
        else:
            sil_vals.append((b_i - a_i) / max(a_i, b_i))
    silhouette = round(sum(sil_vals) / len(sil_vals), 3) if sil_vals else None

    # Build cluster summaries and rank them by engagement score for semantic naming
    cluster_rows = []
    for c_idx in range(k):
        idxs = [i for i in range(n) if labels[i] == c_idx]
        if not idxs:
            continue
        avg_views = round(sum(raw_feats[i][0] for i in idxs) / len(idxs), 1)
        avg_dur = round(sum(raw_feats[i][1] for i in idxs) / len(idxs), 1)
        avg_scroll = round(sum(raw_feats[i][2] for i in idxs) / len(idxs), 1)
        avg_comp = round(sum(raw_feats[i][3] for i in idxs) / len(idxs), 1)
        score = avg_scroll + 0.5 * min(avg_dur, 300) + 10.0 * avg_comp
        cluster_rows.append({
            "rawId": c_idx,
            "score": score,
            "count": len(idxs),
            "avgViews": avg_views,
            "avgDurationSec": avg_dur,
            "avgScrollPct": avg_scroll,
            "avgCompletions": avg_comp,
            "pages": [items[i]["page"] for i in idxs],
        })

    cluster_rows.sort(key=lambda r: r["score"], reverse=True)
    semantic_names = ["High Engagement", "Steady / Reference", "Low Engagement / Bottleneck"]
    raw_to_name = {}
    clusters_out = []
    for rank, row in enumerate(cluster_rows):
        name = semantic_names[min(rank, len(semantic_names) - 1)]
        raw_to_name[row["rawId"]] = name
        clusters_out.append({
            "cluster": name,
            "count": row["count"],
            "avgViews": row["avgViews"],
            "avgDurationSec": row["avgDurationSec"],
            "avgScrollPct": row["avgScrollPct"],
            "avgCompletions": row["avgCompletions"],
            "samplePages": row["pages"][:5],
        })

    assignments = [
        {"page": items[i]["page"], "cluster": raw_to_name.get(labels[i], "Other")}
        for i in range(n)
    ]
    return {
        "k": len(clusters_out),
        "silhouette": silhouette,
        "clusters": clusters_out,
        "assignments": assignments,
    }


def main():
    parser = argparse.ArgumentParser(description="ETL report generator for learnalgorithms.dev telemetry")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--sqlite", help="Path to SQLite database (api.sqlite3)")
    group.add_argument("--csv", help="Path to exported CSV (learnalgorithms-events.csv)")
    parser.add_argument("--out-json", help="Optional path to write JSON summary")
    parser.add_argument("--out-md", help="Optional path to write Markdown report")
    args = parser.parse_args()

    if args.sqlite:
        events = extract_from_sqlite(args.sqlite)
        feedback, issues = extract_extras_from_sqlite(args.sqlite)
    else:
        events = extract_from_csv(args.csv)
        feedback, issues = [], []

    report = transform(events, feedback=feedback, issues=issues)
    md = render_markdown(report)

    if args.out_json:
        Path(args.out_json).write_text(json.dumps(report, indent=2), encoding="utf-8")
    if args.out_md:
        Path(args.out_md).write_text(md, encoding="utf-8")
    if not args.out_json and not args.out_md:
        print(md)


if __name__ == "__main__":
    main()
