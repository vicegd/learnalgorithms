import React from 'react';

/*
 * Parts of the admin dashboard built from GET /admin/stats: the summary, the
 * visitors, the study tools and the A/B tests. They receive the dashboard's own
 * CSS module so they look like the rest of the page.
 */

export const VIEWS = [
  {id: 'summary', label: 'Summary', text: 'Key figures of the period and links to each part.'},
  {id: 'visits', label: 'Visits', text: 'Visitors per day, countries, referring sites, languages, devices and most visited pages.'},
  {id: 'learning', label: 'Learning', text: 'Lesson completions, sections marked to review later, study tools and readability.'},
  {id: 'opinion', label: 'Questions & feedback', text: 'Anonymous questions to answer, lesson ratings, course survey and GitHub issues.'},
  {id: 'report', label: 'Report', text: 'Teaching report with its AI interpretation, A/B tests and Core Web Vitals.'},
  {id: 'system', label: 'System', text: 'Events by type, raw events and CSV, Prometheus metrics and the glossary.'},
];

function displayName(kind, code) {
  try {
    return new Intl.DisplayNames(['en'], {type: kind}).of(kind === 'region' ? code.toUpperCase() : code) || code;
  } catch {
    return code;
  }
}

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

function SmallTable({styles, rows, columns, empty}) {
  if (!rows || rows.length === 0) return <p className={styles.empty}>{empty}</p>;
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.label} scope="col">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {columns.map((c) => (
                <td key={c.label} className={c.mono ? styles.mono : undefined}>{c.render(r)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Time as "2 h 05 min", "12 min" or "40 s". */
function formatTime(ms) {
  if (ms === null || ms === undefined) return '—';
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

function Kpi({styles, value, label, href}) {
  const body = (
    <>
      <div className={styles.kpiValue}>{value ?? '—'}</div>
      <div className={styles.kpiLabel}>{label}</div>
    </>
  );
  return href ? (
    <a href={href} className={`${styles.kpiCard} ${styles.kpiLink}`}>{body}</a>
  ) : (
    <div className={styles.kpiCard}>{body}</div>
  );
}

export function ViewNav({styles, view}) {
  return (
    <nav className={styles.viewNav} aria-label="Parts of the dashboard">
      {VIEWS.map((v) => (
        <a key={v.id} href={`#${v.id}`} className={styles.viewTab} aria-current={view === v.id ? 'page' : undefined}>
          {v.label}
        </a>
      ))}
    </nav>
  );
}

export function SummaryView({styles, stats, feedback, survey, issues, pendingQuestions}) {
  const visits = stats?.visits || {};
  const daily = visits.daily || [];
  const today = daily.find((d) => d.day === todayUtc());
  const completions = stats?.eventsByType?.lesson_complete ?? 0;
  return (
    <>
      <div className={styles.kpiGrid}>
        <Kpi styles={styles} value={today ? today.visitors : 0} label="Visitors today (UTC)" href="#visits" />
        <Kpi styles={styles} value={today ? today.visits : undefined} label="Visits today" href="#visits" />
        <Kpi styles={styles} value={visits.visits} label="Visits in the period" href="#visits" />
        <Kpi styles={styles} value={completions} label="Lesson completions" href="#learning" />
        <Kpi styles={styles} value={pendingQuestions} label="Questions to answer" href="#opinion" />
        <Kpi styles={styles} value={feedback.length} label="Lesson ratings" href="#opinion" />
        <Kpi styles={styles} value={survey?.total ?? 0} label="Survey responses" href="#opinion" />
        <Kpi styles={styles} value={visits.robots ? visits.robots.probable + visits.robots.declaredHits : undefined} label="Robots (probable visitors + declared page views)" href="#visits" />
        <Kpi styles={styles} value={issues.length} label="GitHub issue events" href="#opinion" />
        <Kpi styles={styles} value={stats?.totals?.events ?? 0} label="Telemetry events" href="#system" />
      </div>

      <div className={styles.summaryGrid}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Top countries</h2>
          <SmallTable
            styles={styles}
            rows={(visits.countries || []).slice(0, 5)}
            empty="No countries yet."
            columns={[
              {label: 'Country', render: (r) => displayName('region', r.country)},
              {label: 'Visitors', render: (r) => r.visits},
            ]}
          />
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Top sources</h2>
          <SmallTable
            styles={styles}
            rows={(visits.referrers || []).slice(0, 5)}
            empty="No visitors yet."
            columns={[
              {label: 'Source', render: (r) => r.domain, mono: true},
              {label: 'Visitors', render: (r) => r.visits},
            ]}
          />
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Most viewed pages</h2>
          <SmallTable
            styles={styles}
            rows={(stats?.topPages || []).slice(0, 5)}
            empty="No page views yet."
            columns={[
              {label: 'Page', render: (r) => r.page, mono: true},
              {label: 'Views', render: (r) => r.views},
            ]}
          />
        </section>
      </div>

      <div className={styles.viewCards}>
        {VIEWS.filter((v) => v.id !== 'summary').map((v) => (
          <a key={v.id} href={`#${v.id}`} className={styles.viewCard}>
            <strong>{v.label} →</strong>
            <span>{v.text}</span>
          </a>
        ))}
        <a href="/admin/pending" className={styles.viewCard}>
          <strong>Pending tasks →</strong>
          <span>Private to-do list: things to do.</span>
        </a>
        <a href="/admin/notes" className={styles.viewCard}>
          <strong>Notes →</strong>
          <span>How-tos and reference information (for example, how to update the server).</span>
        </a>
        <a href="/admin/roadmap" className={styles.viewCard}>
          <strong>Roadmap →</strong>
          <span>Roadmap, server keys and change log, with versions.</span>
        </a>
      </div>
    </>
  );
}

/** People by source, then robots (marked 🤖) so that everything is in one list. */
function sourceRows(visits) {
  const rows = (visits.referrers || []).map((r) => ({label: r.domain, count: r.visits}));
  for (const b of visits.robots?.declared || []) {
    rows.push({label: `🤖 ${b.bot}`, count: b.hits});
  }
  if (visits.robots?.probable) {
    rows.push({label: '🤖 Unidentified robots', count: visits.robots.probable});
  }
  return rows;
}

/** Visitors per day: one bar per day (oldest on the left), with its number and date. */
function VisitorsChart({styles, daily, max}) {
  const days = [...daily].reverse().slice(-60);
  const every = days.length <= 15 ? 1 : Math.ceil(days.length / 10);
  const label = (day) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;
  return (
    <figure className={styles.chartFigure}>
      <figcaption className={styles.chartCaption}>
        <span className={styles.legendSwatch} aria-hidden="true" /> Visitors per day (people only; hover a bar for its
        visits and robots)
      </figcaption>
      <div className={styles.barChart} role="img" aria-label={`Visitors per day, from ${days[0].day} to ${days[days.length - 1].day}`}>
        {days.map((d, i) => (
          <div
            key={d.day}
            className={styles.barCol}
            title={`${d.day}: ${d.visitors} visitors, ${d.visits ?? '?'} visits, ${d.probableRobots ?? 0} unidentified robots`}>
            <div className={styles.barArea}>
              <span className={styles.barValue}>{d.visitors || ''}</span>
              <div className={styles.bar} style={{height: `${Math.round((d.visitors / max) * 82)}%`}} />
            </div>
            <span className={styles.barLabel}>{i % every === 0 || i === days.length - 1 ? label(d.day) : ''}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

export function VisitorsSection({styles, stats}) {
  const visits = stats?.visits || {};
  const daily = visits.daily || [];
  const max = Math.max(1, ...daily.map((d) => d.visitors));
  const devices = visits.devices || {};
  const deviceTotal = Object.values(devices).reduce((a, b) => a + b, 0);
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>
        Visitors <code className={styles.endpointTag}>GET /admin/stats</code>
      </h2>
      <div className={styles.sectionHint}>
        <p>How they are counted, without cookies:</p>
        <ul>
          <li>
            <strong>Visitor:</strong> a person (an IP address with a browser) on one day. The server turns both into a
            key that changes every day and stores only the key, never the IP. The same person on two days counts as
            two visitors, because the days cannot be linked: that is what keeps it anonymous.
          </li>
          <li>
            <strong>Visit:</strong> a period of activity of a visitor. A new visit starts after {visits.visitTimeoutMinutes ?? 30}{' '}
            minutes without activity (the usual rule of web analytics, also used by Matomo), so someone who comes back
            two hours later makes two visits.
          </li>
          <li>
            <strong>Robots</strong> are counted apart and left out of every other figure. <em>Declared</em> robots
            (Google, Bing, AI crawlers…) say so in their browser name: only their name and the pages they open are
            counted. <em>Probable</em> robots do not say so, but never leave a page: they open a single page, or several
            (often one every hour or so) without their browser ever reporting the exit or the page load. A person's
            browser sends both when the tab is closed or hidden.
          </li>
          <li>
            <strong>Source:</strong> the first external site a visitor came from, or <em>Direct</em> (typed address,
            bookmark, link in an app or e-mail, or a browser that hides where it came from).
          </li>
          <li>
            <strong>Time on the pages</strong> counts only while the page is visible on screen (the browser pauses it
            when the tab is hidden), at most one hour per page, and only for people. It is time with the page open,
            not proof of reading.
          </li>
          <li>
            <strong>Country</strong> comes from a local IP-to-country table (only the code is kept); of the referring
            site only its domain is kept. Crawlers are discarded.
          </li>
          <li>
            Events recorded before 7 December 2026 have no visitor key, country or referrer: there, each browser tab
            counts as one visitor and one visit.
          </li>
        </ul>
      </div>
      <div className={styles.kpiGrid}>
        <Kpi styles={styles} value={visits.visits} label="Visits" />
        <Kpi styles={styles} value={visits.pageViews ?? '—'} label="Page views (people, all pages)" />
        <Kpi styles={styles} value={formatTime(visits.readingMs)} label="Time on the pages (total)" />
        <Kpi styles={styles} value={formatTime(visits.avgReadingPerVisitMs)} label="Time per visit (average)" />
        <Kpi styles={styles} value={visits.visitorDays ?? 0} label="Visitors (added up day by day)" />
        <Kpi styles={styles} value={visits.avgVisitorsPerDay} label="Visitors per active day (average)" />
        <Kpi styles={styles} value={visits.robots?.probable} label="Probable robots (not counted)" />
        <Kpi styles={styles} value={visits.robots?.declaredHits} label="Page views of declared robots" />
      </div>
      {daily.length > 0 && <VisitorsChart styles={styles} daily={daily} max={max} />}
      <details>
        <summary className={styles.subTitle}>Day by day</summary>
        <SmallTable
          styles={styles}
          rows={daily}
          empty=""
          columns={[
            {label: 'Day (UTC)', render: (r) => r.day, mono: true},
            {label: 'Visitors', render: (r) => r.visitors},
            {label: 'Visits', render: (r) => r.visits ?? '—'},
            {label: 'Probable robots', render: (r) => r.probableRobots ?? '—'},
            {label: 'Declared robot page views', render: (r) => r.declaredRobotHits ?? '—'},
          ]}
        />
      </details>
      <div className={styles.summaryGrid}>
        <div>
          <h3 className={styles.subTitle}>Countries</h3>
          <SmallTable
            styles={styles}
            rows={visits.countries}
            empty="No countries yet (is the IP-to-country table loaded on the server?)."
            columns={[
              {label: 'Country', render: (r) => `${displayName('region', r.country)} (${r.country})`},
              {label: 'Visitors', render: (r) => r.visits},
            ]}
          />
        </div>
        <div>
          <h3 className={styles.subTitle}>Sources</h3>
          <SmallTable
            styles={styles}
            rows={sourceRows(visits)}
            empty="No visitors yet."
            columns={[
              {label: 'Source', render: (r) => r.label},
              {label: 'Visitors', render: (r) => r.count},
            ]}
          />
          <p className={styles.sectionHint}>
            🤖 rows are robots, left out of every other figure. Named robots declare themselves in their browser name
            (only that name and the pages they open are kept), so for them the figure is the number of pages they
            opened. Unidentified robots do not declare themselves but behave like one: they open a single page and
            never leave it.
          </p>
        </div>
        <div>
          <h3 className={styles.subTitle}>Browser languages</h3>
          <SmallTable
            styles={styles}
            rows={visits.languages}
            empty="No languages yet."
            columns={[
              {label: 'Language', render: (r) => `${displayName('language', r.lang)} (${r.lang})`},
              {label: 'Visitors', render: (r) => r.visits},
            ]}
          />
          <h3 className={styles.subTitle}>Devices</h3>
          <SmallTable
            styles={styles}
            rows={Object.entries(devices).map(([k, n]) => ({k, n}))}
            empty="No page views yet."
            columns={[
              {label: 'Device', render: (r) => r.k},
              {label: 'Visitors', render: (r) => `${r.n} (${deviceTotal ? Math.round((100 * r.n) / deviceTotal) : 0}%)`},
            ]}
          />
        </div>
      </div>
    </section>
  );
}

const TOOL_ROWS = [
  ['flashcard_review', 'Flashcard reviews', '/flashcards'],
  ['graph_select', 'Lessons selected in the dependency map', '/knowledge-graph'],
  ['benchmark_run', 'Benchmark runs', '/benchmarks'],
  ['cheat_sheet_filter', 'Cheat sheet filters', '/cheat-sheet'],
  ['cheat_sheet_compare', 'Cheat sheet comparisons', '/cheat-sheet'],
  ['search', 'Searches', null],
  ['data_export', 'My study: data exported', '/my-study'],
  ['data_import', 'My study: data imported', '/my-study'],
  ['data_delete', 'My study: data deleted', '/my-study'],
];

export function ToolsSection({styles, stats}) {
  const tools = stats?.tools || {};
  const views = Object.fromEntries((stats?.topPages || []).map((p) => [p.page, p.views]));
  const fc = tools.flashcard_review;
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>
        Study tools <code className={styles.endpointTag}>GET /admin/stats</code>
      </h2>
      <p className={styles.sectionHint}>
        How the tools are used beyond opening them. Flashcard reviews count each card graded as known or not known
        {fc && fc.count ? ` (${Math.round((100 * fc.known) / fc.count)}% known in this period)` : ''}.
      </p>
      <SmallTable
        styles={styles}
        rows={TOOL_ROWS.map(([type, label, page]) => ({label, count: tools[type]?.count || 0, page, views: page ? views[page] || 0 : null}))}
        empty=""
        columns={[
          {label: 'Action', render: (r) => r.label},
          {label: 'Times', render: (r) => r.count},
          {label: 'Page views of the tool', render: (r) => (r.page ? `${r.views} (${r.page})` : '—')},
        ]}
      />
    </section>
  );
}

const AB_DESCRIPTIONS = {
  survey_prompt_cta: {
    where: 'Survey invitation at the foot of every lesson (src/components/SurveyPrompt.jsx)',
    A: 'Button "Take 1-min survey →"',
    B: 'Button "Rate this course (60s) →"',
  },
};

export function AbTestsSection({styles, stats}) {
  const rows = stats?.abTests || [];
  const experiments = [...new Set(rows.map((r) => r.experiment))];
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>
        A/B tests <code className={styles.endpointTag}>GET /admin/stats</code>
      </h2>
      <p className={styles.sectionHint}>
        Each visitor is shown, at random, one of two versions of the same element (same content, different wording or
        design). An exposure is counted when the element is shown and a conversion when it is used. The report below
        compares both versions with a two-proportion z-test.
      </p>
      {experiments.length === 0 ? (
        <p className={styles.empty}>No A/B exposures in this period.</p>
      ) : (
        experiments.map((ex) => {
          const d = AB_DESCRIPTIONS[ex] || {};
          return (
            <div key={ex}>
              <h3 className={styles.subTitle}>
                <code>{ex}</code>
                {d.where ? ` — ${d.where}` : ''}
              </h3>
              <SmallTable
                styles={styles}
                rows={rows.filter((r) => r.experiment === ex)}
                empty=""
                columns={[
                  {label: 'Version', render: (r) => (d[r.variant] ? `${r.variant}: ${d[r.variant]}` : r.variant)},
                  {label: 'Shown', render: (r) => r.exposures},
                  {label: 'Used', render: (r) => r.conversions},
                  {label: 'Rate', render: (r) => (r.exposures ? `${((100 * r.conversions) / r.exposures).toFixed(1)}%` : '—')},
                ]}
              />
            </div>
          );
        })
      )}
    </section>
  );
}
