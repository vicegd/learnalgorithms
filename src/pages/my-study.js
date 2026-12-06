/**
 * /my-study — everything the site keeps about the student, in one place:
 * progress per chapter, study days, sections to review, flashcards and private
 * questions. All of it lives only in this browser; the page lets the student
 * export it, import it on another computer, or delete it.
 */
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import {computeStreak, normalizePermalink} from '@site/src/utils/studyProgress';
import {MAX_BOX, isDue, todayIso} from '@site/src/utils/leitner';
import {CHANGED_EVENT, refreshQuestions} from '@site/src/utils/questions';
import {recommendNextLessons} from '@site/src/utils/recommender';
import {createProgressBadge, renderBadgeSvg, verifyProgressBadge} from '@site/src/utils/progressBadge';
import {
  FORMAT, buildExport, deleteAll, emptyData, mergeData, parseExport, readAll, summarize, writeAll,
} from '@site/src/utils/myData';
import styles from './my-study.module.css';

const WEEKS = 12;

/** Same chapter order as the site map: numbered chapters, synthesis after 8, appendices last. */
function chapterRank(chapter) {
  const m = chapter.match(/^(\d+)\./);
  if (m) return Number(m[1]);
  if (chapter === 'Synthesis') return 8.5;
  if (/^[A-Z]\./.test(chapter)) return 100 + chapter.charCodeAt(0);
  return 1000;
}

/** The synthesis "chapter" is a single lesson: show it by its title, as in the sidebar. */
function chapterTitle(chapter) {
  return chapter === 'Synthesis' ? 'Choosing a Technique' : chapter;
}

function plural(n, one, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

function describe(s) {
  return [
    plural(s.lessons, 'completed lesson'),
    plural(s.days, 'study day'),
    plural(s.later, 'section in Review later', 'sections in Review later'),
    plural(s.flashcards, 'flashcard'),
    plural(s.questions, 'question'),
  ].join(', ');
}

/** Last WEEKS weeks, Monday to Sunday, ending this week. */
function calendarDays(today) {
  const [y, m, d] = today.split('-').map(Number);
  const end = new Date(y, m - 1, d);
  const sunday = new Date(end);
  sunday.setDate(end.getDate() + ((7 - end.getDay()) % 7));
  const days = [];
  for (let i = WEEKS * 7 - 1; i >= 0; i -= 1) {
    const dt = new Date(sunday);
    dt.setDate(sunday.getDate() - i);
    days.push({iso: todayIso(dt), future: dt > end});
  }
  return days;
}

function Section({title, children, action}) {
  return (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function ProgressSection({data, concepts}) {
  const done = useMemo(() => new Set(data.completedLessons.map(normalizePermalink)), [data]);
  const chapters = useMemo(() => {
    const map = new Map();
    for (const c of concepts) {
      if (!c.chapter) continue;
      if (!map.has(c.chapter)) map.set(c.chapter, []);
      map.get(c.chapter).push(c);
    }
    return [...map.entries()].sort((a, b) => chapterRank(a[0]) - chapterRank(b[0]));
  }, [concepts]);
  const total = concepts.filter((c) => c.chapter).length;
  const completed = concepts.filter((c) => c.chapter && done.has(normalizePermalink(c.url))).length;

  return (
    <Section title="Progress" action={<span className={styles.headStat}>{completed} / {total} lessons</span>}>
      <ul className={styles.chapters}>
        {chapters.map(([chapter, lessons]) => {
          const n = lessons.filter((l) => done.has(normalizePermalink(l.url))).length;
          const pending = lessons.filter((l) => !done.has(normalizePermalink(l.url)));
          const pct = Math.round((n / lessons.length) * 100);
          return (
            <li key={chapter}>
              <details>
                <summary>
                  <span className={styles.chapterName}>{chapterTitle(chapter)}</span>
                  <span className={styles.bar} aria-hidden="true"><span style={{width: `${pct}%`}} /></span>
                  <span className={styles.chapterCount}>{n}/{lessons.length}</span>
                </summary>
                {pending.length === 0 ? (
                  <p className={styles.muted}>All lessons completed. ✓</p>
                ) : (
                  <ul className={styles.pending}>
                    {pending.map((l) => (
                      <li key={l.url}><Link to={l.url}>{l.title}</Link></li>
                    ))}
                  </ul>
                )}
              </details>
            </li>
          );
        })}
      </ul>
      <p className={styles.muted}>Open a chapter to see the lessons you have not completed yet.</p>
    </Section>
  );
}

function DaysSection({data}) {
  const today = todayIso();
  const studied = useMemo(() => new Set(data.studyDays), [data]);
  const days = useMemo(() => calendarDays(today), [today]);
  const streak = computeStreak(data.studyDays, today);
  const recent = days.filter((d) => studied.has(d.iso)).length;
  return (
    <Section title="Study days" action={<span className={styles.headStat}>🔥 {plural(streak, 'day')} in a row</span>}>
      <div className={styles.calendar} role="img"
        aria-label={`Days with a completed lesson in the last ${WEEKS} weeks: ${recent}`}>
        {days.map((d) => (
          <span key={d.iso} title={d.iso}
            className={`${styles.day} ${studied.has(d.iso) ? styles.dayOn : ''} ${d.future ? styles.dayFuture : ''}`} />
        ))}
      </div>
      <p className={styles.muted}>
        Each square is a day of the last {WEEKS} weeks (one column per week); green days are those
        on which you completed a lesson. In total: {plural(data.studyDays.length, 'day')}.
      </p>
    </Section>
  );
}

function Stat({value, label, highlight}) {
  return (
    <div className={`${styles.stat} ${highlight ? styles.statHighlight : ''}`}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function LaterSection({data}) {
  const n = data.later.length;
  const pages = new Set(data.later.map((x) => x.page)).size;
  const oldest = data.later.map((x) => x.addedAt).filter(Boolean).sort()[0];
  return (
    <Section title="Review later" action={<Link to="/later">{n > 0 ? 'Review them →' : 'Open →'}</Link>}>
      {n === 0 ? (
        <p className={styles.muted}>
          Nothing yet. Use the 🔖 button next to any section of a lesson to come back to it later.
        </p>
      ) : (
        <>
          <div className={styles.stats}>
            <Stat value={n} label={n === 1 ? 'section' : 'sections'} highlight />
            <Stat value={pages} label={pages === 1 ? 'lesson' : 'lessons'} />
          </div>
          {oldest ? <p className={styles.muted}>The oldest one was marked on {oldest}.</p> : null}
        </>
      )}
    </Section>
  );
}

function FlashcardsSection({data}) {
  const today = todayIso();
  const ids = Object.keys(data.flashcards);
  const perBox = Array.from({length: MAX_BOX}, (_, i) => ids.filter((id) => data.flashcards[id].box === i + 1).length);
  const due = ids.filter((id) => isDue(data.flashcards, id, today)).length;
  return (
    <Section title="Flashcards" action={<Link to="/flashcards">Study →</Link>}>
      {ids.length === 0 ? (
        <p className={styles.muted}>You have not reviewed any flashcard yet.</p>
      ) : (
        <>
          <div className={styles.boxes}>
            {perBox.map((n, i) => (
              <div key={i} className={styles.box}>
                <strong>{n}</strong>
                <span>{i + 1 === MAX_BOX ? 'Mastered' : `Box ${i + 1}`}</span>
              </div>
            ))}
          </div>
          <p className={styles.muted}>
            {due > 0 ? `${plural(due, 'card')} to review today.` : 'No cards to review today.'}
          </p>
        </>
      )}
    </Section>
  );
}

function QuestionsSection({data}) {
  const answered = data.questions.filter((q) => q.status === 'answered');
  const unread = answered.filter((q) => !q.seen).length;
  const waiting = data.questions.length - answered.length;
  return (
    <Section title="My questions" action={<Link to="/ask">{data.questions.length > 0 ? 'See them →' : 'Ask →'}</Link>}>
      {data.questions.length === 0 ? (
        <p className={styles.muted}>You have not asked any private question from this browser.</p>
      ) : (
        <>
          <div className={styles.stats}>
            <Stat value={unread} label={unread === 1 ? 'new answer' : 'new answers'} highlight={unread > 0} />
            <Stat value={waiting} label="waiting" />
            <Stat value={answered.length} label="answered" />
          </div>
          {unread > 0 ? (
            <p className={styles.newAnswer}>
              💬 <Link to="/ask">{unread === 1 ? 'The teacher has answered one of your questions.' : `The teacher has answered ${unread} of your questions.`} Read {unread === 1 ? 'it' : 'them'} →</Link>
            </p>
          ) : null}
          <p className={styles.muted}>
            The questions and their answers are on the <Link to="/ask">Ask a question</Link> page.
            Their codes are part of your data: export them so they are not lost.
          </p>
        </>
      )}
    </Section>
  );
}

/** Groups the lessons by chapter, in course order. */
function groupChapters(concepts) {
  const map = new Map();
  for (const c of concepts) {
    if (!c.chapter) continue;
    if (!map.has(c.chapter)) map.set(c.chapter, []);
    map.get(c.chapter).push(c);
  }
  return [...map.entries()].sort((a, b) => chapterRank(a[0]) - chapterRank(b[0]));
}

function NextSection({data, concepts}) {
  const done = useMemo(() => new Set(data.completedLessons.map(normalizePermalink)), [data]);
  const recs = useMemo(() => recommendNextLessons(concepts, done, 3), [concepts, done]);
  return (
    <Section title="Next for you">
      {recs.length === 0 ? (
        <p className={styles.muted}>
          {done.size === 0
            ? <>Start with the <Link to="/concepts">course overview</Link>; suggestions appear as you complete lessons.</>
            : 'You have completed every lesson. Well done!'}
        </p>
      ) : (
        <ul className={styles.recs}>
          {recs.map((r) => (
            <li key={r.url}>
              <Link to={r.url}>{r.title}</Link>
              <span className={styles.muted}> — {r.reason}</span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function download(content, filename, mime) {
  const blob = new Blob([content], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Builds the progress badge (and asks the API to sign it) whenever the data change. */
function useProgressBadge(data, concepts) {
  const [badge, setBadge] = useState(null);
  useEffect(() => {
    let cancelled = false;
    const done = new Set(data.completedLessons.map(normalizePermalink));
    const lessons = concepts.filter((c) => c.chapter);
    const completed = lessons.filter((c) => done.has(normalizePermalink(c.url)));
    if (completed.length === 0) {
      setBadge(null);
      return undefined;
    }
    const mastered = groupChapters(concepts)
      .filter(([, ls]) => ls.every((l) => done.has(normalizePermalink(l.url)))).length;
    createProgressBadge({
      completedLessons: completed.map((c) => normalizePermalink(c.url)),
      totalLessons: lessons.length,
      masteredChapters: mastered,
      streakDays: computeStreak(data.studyDays),
    })
      .then((b) => !cancelled && setBadge({badge: b, svg: renderBadgeSvg(b), mastered}))
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [data, concepts]);
  return badge;
}

function BadgeSection({badge}) {
  const [verify, setVerify] = useState(null);
  const fileRef = useRef(null);
  const mastered = badge ? badge.mastered : 0;

  const verifyFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const json = JSON.parse(await file.text());
      // An export of "Your data" carries the signed progress; an old badge file is the progress itself.
      const parsed = json && json.format === FORMAT ? json.progress : json;
      const ok = await verifyProgressBadge(parsed);
      setVerify(ok
        ? {ok: true, text: `Valid badge: ${parsed.payload.completedCount}/${parsed.payload.totalLessons} lessons, issued ${(parsed.payload.issuedAt || '').slice(0, 10)}.`}
        : {ok: false, text: 'Not valid: the file was modified, is not signed, or is not a badge.'});
    } catch (err) {
      setVerify({ok: false, text: err instanceof SyntaxError
        ? 'The file could not be read.'
        : 'The check could not be done right now. Please try again later.'});
    }
  };

  return (
    <Section title="Progress badge" action={mastered > 0 ? <span className={styles.headStat}>🏆 {plural(mastered, 'chapter')} mastered</span> : null}>
      {badge ? (
        <>
          <img className={styles.badgeImg} alt="Your learnalgorithms.dev progress badge"
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(badge.svg)}`} />
          <div className={styles.actions}>
            <button type="button" className="button button--sm button--primary"
              onClick={() => download(badge.svg, 'learnalgorithms-progress-badge.svg', 'image/svg+xml;charset=utf-8')}>
              Download badge
            </button>
          </div>
        </>
      ) : (
        <p className={styles.muted}>Complete a lesson to get a badge with your progress.</p>
      )}
      <p className={styles.muted}>
        The badge is made in your browser from your progress. The file you download in{' '}
        <a href="#your-data">Your data</a> also carries your progress signed by the site with a
        secret key, so a file edited by hand fails the check. Lessons are marked as completed by you,
        so the badge is not a certificate.
      </p>
      <div className={styles.actions}>
        <button type="button" className="button button--sm button--outline button--secondary"
          onClick={() => fileRef.current && fileRef.current.click()}>
          Check an exported file…
        </button>
        <span className={styles.muted}>Select a <code>learnalgorithms-my-study-….json</code> file.</span>
      </div>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={verifyFile} />
      {verify ? <p className={verify.ok ? styles.ok : styles.error} role="status">{verify.text}</p> : null}
    </Section>
  );
}

function DataSection({data, badge, onChange}) {
  const fileRef = useRef(null);
  const [mode, setMode] = useState('merge');
  const [pending, setPending] = useState(null); // data read from a file, waiting for confirmation
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState(null);

  const exportFile = () => {
    const file = {...buildExport(data), progress: badge && badge.badge.proof ? badge.badge : null};
    const blob = new Blob([JSON.stringify(file, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learnalgorithms-my-study-${todayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setMessage({ok: true, text: 'File downloaded. Keep it, or open this page on the other computer and import it.'});
  };

  const readFile = async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      setPending(parseExport(await file.text()));
      setMessage(null);
    } catch (e) {
      setPending(null);
      setMessage({ok: false, text: e.message});
    }
  };

  const applyImport = () => {
    try {
      writeAll(mode === 'merge' ? mergeData(data, pending) : pending);
      setMessage({ok: true, text: mode === 'merge' ? 'Imported and added to your data.' : 'Imported: your data was replaced.'});
    } catch {
      setMessage({ok: false, text: 'Your browser did not allow saving the data (private mode or storage full).'});
    }
    setPending(null);
    onChange();
  };

  const applyDelete = () => {
    deleteAll();
    setConfirmDelete(false);
    setMessage({ok: true, text: 'All your data was deleted from this browser.'});
    onChange();
  };

  return (
    <Section title="Your data">
      <p>
        You have: {describe(summarize(data))}. Export it to keep a copy or to continue on another
        computer or browser.
      </p>
      <div className={styles.actions}>
        <button type="button" className="button button--primary" onClick={exportFile}>⬇ Export</button>
        <button type="button" className="button button--secondary" onClick={() => fileRef.current && fileRef.current.click()}>
          ⬆ Import…
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={readFile} />
        <button type="button" className="button button--outline button--danger" onClick={() => setConfirmDelete(true)}>Delete everything…</button>
      </div>

      {pending ? (
        <div className={styles.confirm}>
          <p>The file contains: {describe(summarize(pending))}.</p>
          <fieldset className={styles.modes}>
            <label>
              <input type="radio" name="mode" value="merge" checked={mode === 'merge'} onChange={() => setMode('merge')} />{' '}
              <strong>Add to what is here</strong>: nothing is lost; for each flashcard, the most advanced box is kept.
            </label>
            <label>
              <input type="radio" name="mode" value="replace" checked={mode === 'replace'} onChange={() => setMode('replace')} />{' '}
              <strong>Replace everything</strong>: this browser keeps only what is in the file.
            </label>
          </fieldset>
          <div className={styles.actions}>
            <button type="button" className="button button--primary" onClick={applyImport}>Import</button>
            <button type="button" className="button button--secondary" onClick={() => setPending(null)}>Cancel</button>
          </div>
        </div>
      ) : null}

      {confirmDelete ? (
        <div className={styles.confirm}>
          <p>
            This deletes your progress, study days, Review later list, flashcards and question codes
            from this browser. It cannot be undone: export a copy first if you may need it.
          </p>
          <div className={styles.actions}>
            <button type="button" className="button button--danger" onClick={applyDelete}>Delete everything</button>
            <button type="button" className="button button--secondary" onClick={() => setConfirmDelete(false)}>Cancel</button>
          </div>
        </div>
      ) : null}

      {message ? <p className={message.ok ? styles.ok : styles.error} role="status">{message.text}</p> : null}
    </Section>
  );
}

export default function MyStudy() {
  const {concepts = []} = usePluginData('docusaurus-plugin-site-data') || {};
  const [data, setData] = useState(emptyData);
  const refresh = useCallback(() => setData(readAll()), []);
  const badge = useProgressBadge(data, concepts);

  useEffect(() => {
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener(CHANGED_EVENT, refresh);
    // Ask the API right away whether any question has been answered (no 15-minute wait on this page).
    refreshQuestions({force: true}).catch(() => null);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(CHANGED_EVENT, refresh);
    };
  }, [refresh]);

  return (
    <Layout title="My study" description="Your progress, sections to review, flashcards and questions, stored only in your browser.">
      <main className={`container margin-vert--lg ${styles.page}`}>
        <h1>My study</h1>
        <p className={styles.notice}>
          🔒 Everything on this page is stored <strong>only in this browser</strong>. There are no
          accounts and nothing here is sent to the server, so it does not follow you to another
          computer: use <a href="#your-data">Export and Import</a> for that. See the{' '}
          <Link to="/privacy">privacy notice</Link>.
        </p>
        <div className={styles.summary}>
          <DaysSection data={data} />
          <FlashcardsSection data={data} />
          <LaterSection data={data} />
          <QuestionsSection data={data} />
        </div>
        <div className={styles.pair}>
          <ProgressSection data={data} concepts={concepts} />
          <div className={styles.stack}>
            <NextSection data={data} concepts={concepts} />
            <BadgeSection badge={badge} />
          </div>
        </div>
        <div id="your-data">
          <DataSection data={data} badge={badge} onChange={refresh} />
        </div>
      </main>
    </Layout>
  );
}
