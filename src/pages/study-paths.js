/** /study-paths — ways of going through the course with a goal (src/data/studyPaths.js). */
import React from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import {STUDY_PATHS, stepUrl} from '@site/src/data/studyPaths';
import {normalizePermalink, useStudyProgress} from '@site/src/utils/studyProgress';
import styles from './study-paths.module.css';

function Path({path, byUrl, isCompleted}) {
  const steps = path.steps.map((s) => {
    const url = stepUrl(s);
    const page = typeof s === 'string' ? byUrl.get(url) : null;
    return {url, label: typeof s === 'string' ? page?.title || s : s.label, page, done: Boolean(page) && isCompleted(url)};
  });
  const lessons = steps.filter((s) => s.page);
  const done = lessons.filter((s) => s.done).length;
  // about 170 words per minute: reading that includes looking at the code and the figures
  const hours = Math.max(1, Math.round(lessons.reduce((n, s) => n + (s.page.readability?.words || 0), 0) / 170 / 60));
  const next = steps.find((s) => s.page && !s.done);
  return (
    <section className={styles.path} id={path.id}>
      <h2><span aria-hidden="true">{path.icon}</span> {path.title}</h2>
      <p>{path.goal}</p>
      <p className={styles.meta}>{lessons.length} pages · about {hours} {hours === 1 ? 'hour' : 'hours'} of reading{done ? ` · ${done} completed` : ''}</p>
      <details>
        <summary>See the {steps.length} steps</summary>
        <ol>
          {steps.map((s, i) => (
            <li key={i} className={clsx(s.done && styles.done)}>
              <Link to={s.url}>{s.label}</Link>{s.done ? <span className={styles.check}> ✓</span> : null}
            </li>
          ))}
        </ol>
      </details>
      {next
        ? <Link className="button button--primary button--sm" to={done ? next.url : steps[0].url}>{done ? `Continue: ${next.label}` : 'Start'}</Link>
        : <p className={styles.finished}>You have completed all its lessons. 🎉</p>}
    </section>
  );
}

export default function StudyPathsPage() {
  const {concepts = []} = usePluginData('docusaurus-plugin-site-data') || {};
  const {isCompleted} = useStudyProgress();
  const byUrl = new Map(concepts.map((c) => [normalizePermalink(c.url), c]));
  return (
    <Layout title="Study paths" description="Ways of going through the algorithms course with a goal: from scratch, calculating complexities, design techniques, graphs, technical interviews, or the week before an exam.">
      <main className={styles.main}>
        <h1>Study paths</h1>
        <p className={styles.intro}>The course can be read <Link to="/concepts">from beginning to end</Link>. If you have a particular goal, start with one of these paths. The lessons that you mark as completed count in all of them.</p>
        <div className={styles.grid}>{STUDY_PATHS.map((p) => <Path key={p.id} path={p} byUrl={byUrl} isCompleted={isCompleted} />)}</div>
        <p className={styles.intro}>To see how the lessons depend on each other, open the <Link to="/knowledge-graph">Dependency Map</Link>.</p>
      </main>
    </Layout>
  );
}
