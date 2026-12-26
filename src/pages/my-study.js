/**
 * /my-study — everything the site keeps about the student, in one place:
 * progress per chapter, study days, sections to review, flashcards, results of
 * practice and private questions. All of it lives only in this browser; the page lets the student
 * export it, import it on another computer, or delete it.
 */
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import Layout from '@theme/Layout';
import {trackEvent} from '@site/src/telemetry';
import Link from '@docusaurus/Link';
import {useHistory} from '@docusaurus/router';
import {usePluginData} from '@docusaurus/useGlobalData';
import {isLessonUrl, computeStreak, normalizePermalink} from '@site/src/utils/studyProgress';
import {MAX_BOX, isDue, todayIso} from '@site/src/utils/leitner';
import {CHANGED_EVENT, refreshQuestions} from '@site/src/utils/questions';
import {recommendNextLessons} from '@site/src/utils/recommender';
import {createProgressBadge, renderBadgeSvg, verifyProgressBadge} from '@site/src/utils/progressBadge';
import {
  buildExport, checkExportSignature, deleteAll, digestData, emptyData, mergeData, readAll, summarize, writeAll,
} from '@site/src/utils/myData';
import {STUDY_PATHS, stepUrl} from '@site/src/data/studyPaths';
import {forgetPath, goToStep, sanitizePath, writePath} from '@site/src/utils/studyPath';
import {byTopic} from '@site/src/practice/engine';
import {MAX_QR, linkFor, pack, takeIncoming, unpack} from '@site/src/utils/transfer';
import LaterList from '@site/src/components/Later/LaterList';
import {LATER_EVENT} from '@site/src/utils/later';
import styles from './my-study.module.css';

const WEEKS = 12;

/** Same chapter order as the site map: numbered chapters, then the appendices. */
function chapterRank(chapter) {
  const m = chapter.match(/^(\d+)\./);
  if (m) return Number(m[1]);
  if (/^[A-Z]\./.test(chapter)) return 100 + chapter.charCodeAt(0);
  return 1000;
}

function plural(n, one, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

function describe(s) {
  return [
    plural(s.lessons, 'completed page'),
    plural(s.days, 'study day'),
    plural(s.later, 'section in Review later', 'sections in Review later'),
    plural(s.flashcards, 'flashcard'),
    plural(s.questions, 'question'),
    plural(s.practice, 'practice answer'),
    ...(s.paths ? [plural(s.paths, 'study path')] : []),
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
  const chapters = useMemo(() => groupChapters(concepts), [concepts]);
  const total = concepts.filter((c) => c.chapter && isLessonUrl(c.url)).length;
  const completed = concepts.filter((c) => c.chapter && isLessonUrl(c.url) && done.has(normalizePermalink(c.url))).length;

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
                  <span className={styles.chapterName}>{chapter}</span>
                  <span className={styles.bar} aria-hidden="true"><span style={{width: `${pct}%`}} /></span>
                  <span className={styles.chapterCount}>{n}/{lessons.length}</span>
                </summary>
                {pending.length === 0 ? (
                  <p className={styles.muted}>All its lessons completed. ✓</p>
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
      <p className={styles.muted}>Open a chapter to see the lessons you have not completed yet. Summaries, exercises, proofs and references do not count here.</p>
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
    <Section title="Review later" action={n > 0 ? <a href="#later">See them ↓</a> : null}>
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

function PathSection({data, concepts}) {
  const history = useHistory();
  const state = sanitizePath(data.studyPath);
  const open = STUDY_PATHS.filter((p) => state.at[p.id] !== undefined && state.at[p.id] < p.steps.length)
    .sort((a, b) => (b.id === state.active) - (a.id === state.active));
  const finished = STUDY_PATHS.filter((p) => state.at[p.id] === p.steps.length);
  const title = (step) => (typeof step === 'string' ? concepts.find((c) => normalizePermalink(c.url) === stepUrl(step))?.title || step : step.label);
  return (
    <Section title="Study path" action={<Link to="/study-paths">{open.length ? 'Change or add →' : 'All the paths →'}</Link>}>
      {open.length === 0 ? (
        <p className={styles.muted}>You are not following any path. If you have a goal, such as an exam or an interview, <Link to="/study-paths">choose one</Link>, and it will guide you step by step.</p>
      ) : open.map((p) => {
        const at = state.at[p.id];
        return (
          <div key={p.id} className={styles.path}>
            <p><span aria-hidden="true">{p.icon}</span> <strong>{p.title}</strong> · step {at + 1} of {p.steps.length}</p>
            <div className={styles.pathTrack} aria-hidden="true"><span style={{width: `${(100 * at) / p.steps.length}%`}} /></div>
            <button type="button" className={`button button--sm ${p.id === open[0].id ? 'button--primary' : 'button--secondary'}`}
              onClick={() => { writePath(goToStep(state, p.id, at)); history.push(stepUrl(p.steps[at])); }}>Continue: {title(p.steps[at])}</button>{' '}
            <button type="button" className="button button--sm button--link" onClick={() => writePath(forgetPath(state, p.id))} aria-label={`Remove the path ${p.title}`}>Remove</button>
          </div>
        );
      })}
      {finished.length ? <p className={styles.muted}>Finished: {finished.map((p) => p.title).join(', ')} 🎉</p> : null}
    </Section>
  );
}

function PracticeSection({data}) {
  const topics = byTopic(data.practice || {}).filter((t) => t.total);
  const weakest = topics.filter((t) => t.total >= 3).sort((a, b) => a.right / a.total - b.right / b.total)[0];
  const total = topics.reduce((n, t) => n + t.total, 0);
  const right = topics.reduce((n, t) => n + t.right, 0);
  return (
    <Section title="Practice" action={<Link to="/practice">Practice →</Link>}>
      {total === 0 ? (
        <p className={styles.muted}>You have not answered any practice question yet. They are new every time, and corrected at once.</p>
      ) : (
        <>
          <div className={styles.stats}>
            <Stat value={total} label={total === 1 ? 'answer' : 'answers'} />
            <Stat value={`${Math.round((100 * right) / total)}%`} label="right" highlight />
          </div>
          {weakest && weakest.right < weakest.total ? (
            <p className={styles.muted}>
              Your weakest topic is <Link to={`/practice?topic=${weakest.id}`}>{weakest.label.toLowerCase()}</Link>: {weakest.right} of {weakest.total} right.
            </p>
          ) : null}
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
              💬 <Link to="/ask">{unread === 1 ? 'The author has answered one of your questions.' : `The author has answered ${unread} of your questions.`} Read {unread === 1 ? 'it' : 'them'} →</Link>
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
    if (!c.chapter || !isLessonUrl(c.url)) continue;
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

/** The progress summary that a badge (and the signature of an export) carries. */
function progressSummary(data, concepts) {
  const done = new Set(data.completedLessons.map(normalizePermalink));
  const lessons = concepts.filter((c) => c.chapter && isLessonUrl(c.url));
  const completed = lessons.filter((c) => done.has(normalizePermalink(c.url)));
  const mastered = groupChapters(concepts)
    .filter(([, ls]) => ls.every((l) => done.has(normalizePermalink(l.url)))).length;
  return {
    completedLessons: completed.map((c) => normalizePermalink(c.url)),
    totalLessons: lessons.length,
    masteredChapters: mastered,
    streakDays: computeStreak(data.studyDays),
  };
}

/** Builds the progress badge (and asks the API to sign it) whenever the data change. */
function useProgressBadge(data, concepts) {
  const [badge, setBadge] = useState(null);
  useEffect(() => {
    let canceled = false;
    const summary = progressSummary(data, concepts);
    if (summary.completedLessons.length === 0) {
      setBadge(null);
      return undefined;
    }
    // only a preview: the list of lessons is sent to be signed when the reader downloads the badge
    createProgressBadge(summary, {sign: false})
      .then((b) => !canceled && setBadge({summary, svg: renderBadgeSvg(b), mastered: summary.masteredChapters}))
      .catch(() => null);
    return () => {
      canceled = true;
    };
  }, [data, concepts]);
  return badge;
}

function BadgeSection({badge}) {
  const mastered = badge ? badge.mastered : 0;

  return (
    <Section title="Progress badge" action={mastered > 0 ? <span className={styles.headStat}>🏆 {plural(mastered, 'chapter')} mastered</span> : null}>
      {badge ? (
        <>
          <img className={styles.badgeImg} alt="Your learnalgorithms.dev progress badge"
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(badge.svg)}`} />
          <div className={styles.actions}>
            <button type="button" className="button button--sm button--primary"
              onClick={async () => download(renderBadgeSvg(await createProgressBadge(badge.summary)), 'learnalgorithms-progress-badge.svg', 'image/svg+xml;charset=utf-8')}>
              Download badge
            </button>
          </div>
        </>
      ) : (
        <p className={styles.muted}>Complete a lesson to get a badge with your progress.</p>
      )}
    </Section>
  );
}

function DataSection({data, concepts, onChange}) {
  const fileRef = useRef(null);
  const [mode, setMode] = useState('merge');
  const [pending, setPending] = useState(null); // data read from a file, waiting for confirmation
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState(null);

  const [link, setLink] = useState(null); // {url, qr}: the data inside a link, for another device
  const box = useRef(null);
  const copyBox = useRef(null);

  // The site signs the progress and a digest of all the data, so an edited copy cannot be imported.
  const signedExport = async () => {
    const progress = await createProgressBadge({...progressSummary(data, concepts), dataDigest: await digestData(data)});
    if (!progress.proof) {
      setMessage({ok: false, text: 'The copy could not be signed right now. Please try again later.'});
      return null;
    }
    return {...buildExport(data), progress};
  };

  const createLink = async () => {
    setMessage(null);
    try {
      const file = await signedExport();
      if (!file) return;
      const url = linkFor(await pack(file), window.location.origin);
      const qr = url.length <= MAX_QR ? (await import('uqr')).renderSVG(url, {ecc: 'L', border: 2}) : null;
      setLink({url, qr});
      trackEvent('data_export');
    } catch {
      setMessage({ok: false, text: 'Your browser cannot create the link. Download a copy instead, and restore it on the other device.'});
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      setMessage({ok: true, text: 'Link copied. Open it on the other device.'});
    } catch {
      setMessage({ok: false, text: 'Your browser did not allow copying the link. Download a copy instead, and restore it on the other device.'});
    }
  };

  useEffect(() => { if (pending) copyBox.current?.scrollIntoView({block: 'center'}); }, [pending]);

  // Data that arrived in the address (see src/utils/transfer.js): checked, and then the reader decides.
  useEffect(() => {
    const read = async () => {
      const packed = takeIncoming();
      if (!packed) return;
      box.current?.scrollIntoView({block: 'center'});
      try {
        setPending(await checkExportSignature(await unpack(packed), verifyProgressBadge));
        setMessage(null);
      } catch (e) {
        setPending(null);
        setMessage({ok: false, text: e.message.replace('The file', 'The link')});
      }
    };
    read();
    // the same page was already open, and a new link arrives
    const onHash = () => {
      if (!window.location.hash.startsWith('#import=')) return;
      try { window.sessionStorage.setItem('learnalgorithms:incoming', window.location.hash.slice(8)); } catch { return; }
      window.history.replaceState(null, '', window.location.pathname);
      read();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const exportFile = async () => {
    const file = await signedExport();
    if (!file) return;
    const blob = new Blob([JSON.stringify(file, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learnalgorithms-my-study-${todayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    trackEvent('data_export');
    setMessage({ok: true, text: 'Copy downloaded. To recover your data, here or in another browser, open this page and choose “Restore a copy”.'});
  };

  const readFile = async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      setPending(await checkExportSignature(await file.text(), verifyProgressBadge));
      setMessage(null);
    } catch (e) {
      setPending(null);
      setMessage({ok: false, text: e.message});
    }
  };

  const applyImport = () => {
    try {
      writeAll(mode === 'merge' ? mergeData(data, pending) : pending);
      trackEvent('data_import', {mode});
      setMessage({ok: true, text: mode === 'merge' ? 'Added to what was here.' : 'Done: this browser has only what was in the copy.'});
    } catch {
      setMessage({ok: false, text: 'Your browser did not allow saving the data (private mode or storage full).'});
    }
    setPending(null);
    onChange();
  };

  const applyDelete = () => {
    deleteAll();
    trackEvent('data_delete');
    setConfirmDelete(false);
    setMessage({ok: true, text: 'All your data was deleted from this browser.'});
    onChange();
  };

  return (
    <Section title="Your data">
      <span ref={box} />
      <p>You have: {describe(summarize(data))}.</p>
      <div className={styles.ways}>
        <div>
          <h3>To another device</h3>
          <p>Go on studying on your phone, or on another computer, with a QR code or a link.</p>
          <button type="button" className="button button--primary" onClick={createLink}>📱 Continue on another device</button>
        </div>
        <div>
          <h3>A copy in a file</h3>
          <p>Keep a copy in case you clean the browser or change computer. It is signed, so one edited by hand is not accepted.</p>
          <div className={styles.actions}>
            <button type="button" className="button button--secondary" onClick={exportFile}>⬇ Download a copy</button>
            <button type="button" className="button button--secondary" onClick={() => fileRef.current && fileRef.current.click()}>⬆ Restore a copy…</button>
            <input ref={fileRef} type="file" accept="application/json,.json" aria-label="File with the copy" hidden onChange={readFile} />
          </div>
        </div>
      </div>

      {link ? (
        <div className={styles.confirm}>
          {link.qr ? (
            <>
              <p>Scan this code with the camera of the other device, or send yourself the link.</p>
              <div className={styles.qr} role="img" aria-label="QR code with the link to your data" dangerouslySetInnerHTML={{__html: link.qr}} />
            </>
          ) : <p>You have made a lot of progress, too much for a QR code. Send yourself the link, and open it on the other device.</p>}
          <div className={styles.actions}>
            {typeof navigator !== 'undefined' && navigator.share
              ? <button type="button" className="button button--primary" onClick={() => navigator.share({title: 'My study · learnalgorithms.dev', url: link.url}).catch(() => null)}>Share the link</button> : null}
            <button type="button" className="button button--secondary" onClick={copyLink}>Copy the link</button>
            <button type="button" className="button button--secondary" onClick={() => setLink(null)}>Close</button>
          </div>
          <p className={styles.muted}>
            Your data are <strong>inside the link</strong>: our server does not store them. Whoever has the link can see them, including the codes of your questions, so do not publish it. It is a copy of this moment: create another one when you want to continue here.
          </p>
        </div>
      ) : null}

      {pending ? (
        <div ref={copyBox} className={styles.confirm}>
          <p>The copy contains: {describe(summarize(pending))}.</p>
          <fieldset className={styles.modes}>
            <label>
              <input type="radio" name="mode" value="merge" checked={mode === 'merge'} onChange={() => setMode('merge')} />{' '}
              <strong>Add to what is here</strong>: nothing is lost; for each flashcard, the most advanced box is kept.
            </label>
            <label>
              <input type="radio" name="mode" value="replace" checked={mode === 'replace'} onChange={() => setMode('replace')} />{' '}
              <strong>Replace everything</strong>: this browser keeps only what is in the copy.
            </label>
          </fieldset>
          <div className={styles.actions}>
            <button type="button" className="button button--primary" onClick={applyImport}>{mode === 'merge' ? 'Add it' : 'Replace it'}</button>
            <button type="button" className="button button--secondary" onClick={() => setPending(null)}>Cancel</button>
          </div>
        </div>
      ) : null}

      {message ? <p className={message.ok ? styles.ok : styles.error} role="status">{message.text}</p> : null}
      <p className={styles.deleteRow}><button type="button" className="button button--sm button--outline button--danger" onClick={() => setConfirmDelete(true)}>Delete everything…</button></p>
      {confirmDelete ? (
        <div className={styles.confirm}>
          <p>
            This deletes your progress, study days, Review later list, flashcards, practice results, study paths and
            question codes from this browser. It cannot be undone: download a copy first if you may need it.
          </p>
          <div className={styles.actions}>
            <button type="button" className="button button--danger" onClick={applyDelete}>Delete everything</button>
            <button type="button" className="button button--secondary" onClick={() => setConfirmDelete(false)}>Cancel</button>
          </div>
        </div>
      ) : null}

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
    window.addEventListener(LATER_EVENT, refresh);
    // Ask the API right away whether any question has been answered (no 15-minute wait on this page).
    refreshQuestions({force: true}).catch(() => null);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(CHANGED_EVENT, refresh);
      window.removeEventListener(LATER_EVENT, refresh);
    };
  }, [refresh]);

  return (
    <Layout title="My study" description="Your progress, sections to review, flashcards, practice and questions, stored only in your browser.">
      <main className={`container margin-vert--lg ${styles.page}`}>
        <h1>My study</h1>
        <p className={styles.notice}>
          🔒 Everything on this page is stored <strong>only in this browser</strong>. There are no
          accounts, and our server does not keep a copy, so if you clear the data of this
          browser, they are lost, and they do not follow you to another device. You can{' '}
          <a href="#your-data">take them there, or keep a copy</a>. See the{' '}
          <Link to="/privacy">privacy notice</Link>.
        </p>
        <div className={styles.summary}>
          <DaysSection data={data} />
          <PathSection data={data} concepts={concepts} />
          <FlashcardsSection data={data} />
          <PracticeSection data={data} />
          <LaterSection data={data} />
          <QuestionsSection data={data} />
        </div>
        <LaterList />
        <div className={styles.pair}>
          <ProgressSection data={data} concepts={concepts} />
          <div className={styles.stack}>
            <NextSection data={data} concepts={concepts} />
            <BadgeSection badge={badge} />
            <div id="your-data" className={styles.data}>
              <DataSection data={data} concepts={concepts} onChange={refresh} />
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}
