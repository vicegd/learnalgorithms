/** /study-paths — ways of going through the course with a goal (src/data/studyPaths.js). */
import React, {useEffect, useState} from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {useHistory} from '@docusaurus/router';
import {usePluginData} from '@docusaurus/useGlobalData';
import {STUDY_PATHS, stepUrl} from '@site/src/data/studyPaths';
import {forgetPath, goToStep, onPathChange, readPath, writePath} from '@site/src/utils/studyPath';
import {normalizePermalink, useStudyProgress} from '@site/src/utils/studyProgress';
import styles from './study-paths.module.css';

function Path({path, byUrl, isCompleted, state}) {
  const history = useHistory();
  const steps = path.steps.map((s) => {
    const url = stepUrl(s);
    const page = typeof s === 'string' ? byUrl.get(url) : null;
    return {url, label: typeof s === 'string' ? page?.title || s : s.label, page};
  });
  const at = state.at[path.id];
  const started = at !== undefined;
  const finished = at === steps.length;
  const active = state.active === path.id;
  // about 170 words per minute: reading that includes looking at the code and the figures
  const hours = Math.max(1, Math.round(steps.reduce((n, s) => n + (s.page?.readability?.words || 0), 0) / 170 / 60));
  const go = (n) => {
    writePath(goToStep(state, path.id, n));
    history.push(steps[n].url);
  };
  return (
    <section className={clsx(styles.path, active && styles.active)} id={path.id}>
      <h2><span aria-hidden="true">{path.icon}</span> {path.title}</h2>
      <p>{path.goal}</p>
      <p className={styles.meta}>
        {steps.length} steps · about {hours} {hours === 1 ? 'hour' : 'hours'} of reading
        {finished ? ' · finished 🎉' : started ? ` · you are at step ${at + 1}` : ''}
      </p>
      <details>
        <summary>See the steps</summary>
        <ol>
          {steps.map((s, i) => {
            const done = (started && i < at) || (s.page && isCompleted(s.url));
            return (
              <li key={i} className={clsx(done && styles.done, started && i === at && styles.current)}>
                <Link to={s.url} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(i); }}>{s.label}</Link>
                {done ? <span className={styles.check}> ✓</span> : null}
              </li>
            );
          })}
        </ol>
      </details>
      <div className={styles.actions}>
        {finished || !started
          ? <button type="button" className="button button--primary button--sm" onClick={() => go(0)}>{finished ? 'Do it again' : 'Start'}</button>
          : <button type="button" className="button button--primary button--sm" onClick={() => go(at)}>Continue: {steps[at].label}</button>}
        {started && !finished && at > 0 ? <button type="button" className="button button--secondary button--sm" onClick={() => go(0)}>From the beginning</button> : null}
        {started ? <button type="button" className="button button--link button--sm" onClick={() => writePath(forgetPath(state, path.id))} aria-label={`Remove the path ${path.title}`}>Remove</button> : null}
      </div>
    </section>
  );
}

export default function StudyPathsPage() {
  const {concepts = []} = usePluginData('docusaurus-plugin-site-data') || {};
  const {isCompleted} = useStudyProgress();
  const [state, setState] = useState({active: null, at: {}});
  useEffect(() => { const sync = () => setState(readPath()); sync(); return onPathChange(sync); }, []);
  const byUrl = new Map(concepts.map((c) => [normalizePermalink(c.url), c]));
  return (
    <Layout title="Study paths" description="Ways of going through the algorithms course with a goal: from scratch, calculating complexities, design techniques, graphs, technical interviews, or the week before an exam.">
      <main className={styles.main}>
        <h1>Study paths</h1>
        <p className={styles.intro}>The course can be read <Link to="/concepts">from beginning to end</Link>. If you have a particular goal, start one of these paths: a bar at the bottom of the page will take you from each step to the next. You can leave it at any moment and continue another day, change to another path, or follow several.</p>
        <div className={styles.grid}>{STUDY_PATHS.map((p) => <Path key={p.id} path={p} byUrl={byUrl} isCompleted={isCompleted} state={state} />)}</div>
        <p className={styles.intro}>To see how the lessons depend on each other, open the <Link to="/knowledge-graph">Dependency Map</Link>.</p>
      </main>
    </Layout>
  );
}
