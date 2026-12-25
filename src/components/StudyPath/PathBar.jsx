/** The bar that guides the reader from one step of a study path to the next. */
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useHistory, useLocation} from '@docusaurus/router';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import {STUDY_PATHS, stepUrl} from '@site/src/data/studyPaths';
import {goToStep, onPathChange, readPath, writePath} from '@site/src/utils/studyPath';
import {normalizePermalink, readCompletedSet, useStudyProgress} from '@site/src/utils/studyProgress';
import {LATER_EVENT, getReview} from '@site/src/utils/later';
import styles from './styles.module.css';

export default function PathBar() {
  const {pathname} = useLocation();
  const history = useHistory();
  const {concepts = []} = usePluginData('docusaurus-plugin-site-data') || {};
  const {toggleCompleted} = useStudyProgress();
  const [state, setState] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const [opened, setOpened] = useState(null); // the page where the reader has opened the small bar

  useEffect(() => {
    const sync = () => { setState(readPath()); setReviewing(Boolean(getReview())); };
    sync();
    window.addEventListener(LATER_EVENT, sync);
    const off = onPathChange(sync);
    return () => { off(); window.removeEventListener(LATER_EVENT, sync); };
  }, []);

  // room at the end of the page, so that the bar never hides the last buttons
  const watcher = useRef(null);
  const barRef = useCallback((bar) => {
    watcher.current?.disconnect();
    watcher.current = null;
    const site = document.getElementById('__docusaurus'); // not the body: its height is fixed, and the padding would do nothing
    if (site) site.style.paddingBottom = '';
    if (!bar || !site) return;
    const fit = () => { site.style.paddingBottom = `${bar.offsetHeight + 32}px`; };
    fit();
    if ('ResizeObserver' in window) {
      watcher.current = new ResizeObserver(fit);
      watcher.current.observe(bar);
    }
  }, []);

  // these pages already show the same; and only one bar at a time
  if (!state?.active || reviewing || ['/study-paths', '/my-study'].includes(normalizePermalink(pathname))) return null;
  const path = STUDY_PATHS.find((p) => p.id === state.active);
  const total = path.steps.length;
  const at = state.at[path.id];
  const step = path.steps[at];
  const url = stepUrl(step);
  const page = normalizePermalink(url.split('?')[0]);
  const here = normalizePermalink(pathname) === page;
  const title = typeof step === 'string' ? concepts.find((c) => normalizePermalink(c.url) === page)?.title || path.title : step.label;

  // Out of its step, the bar is only a small button, so that it does not cover the page.
  const small = opened !== pathname && (!here || state.small === true);
  const open = () => { setOpened(pathname); if (here) writePath({...state, small: false}); };
  const close = () => { setOpened(null); if (here) writePath({...state, small: true}); };

  const move = (n, done) => {
    // a whole lesson counts as completed; a section of it, or a tool, does not
    if (done && typeof step === 'string' && !readCompletedSet().has(page)) toggleCompleted(page);
    writePath(goToStep(state, path.id, n));
    history.push(n < total ? stepUrl(path.steps[n]) : `/study-paths#${path.id}`);
  };

  if (small) {
    return (
      <button key="small" ref={barRef} type="button" className={styles.small} onClick={open} aria-expanded="false" aria-label={`Study path: ${path.title}, step ${at + 1} of ${total}. Open the bar`}>
        <span aria-hidden="true">{path.icon}</span> Step {at + 1} of {total} <span aria-hidden="true">▴</span>
      </button>
    );
  }

  return (
    <div key="bar" ref={barRef} className={styles.bar} role="region" aria-label={`Study path: ${path.title}`}>
      <Link to={`/study-paths#${path.id}`} className={styles.name}><span aria-hidden="true">{path.icon}</span> {path.title}</Link>
      <span className={styles.count}>Step {at + 1} of {total}</span>
      {here ? null : <Link to={url} className={styles.back}>Go to: {title}</Link>}
      <span className={styles.actions}>
        {at > 0 ? <button type="button" className={styles.secondary} onClick={() => move(at - 1, false)} aria-label="Previous step">←</button> : null}
        {here ? <button type="button" className={styles.primary} onClick={() => move(at + 1, true)}>{at + 1 < total ? '✓ Done, next →' : '✓ Finish'}</button> : null}
        <button type="button" className={styles.exit} onClick={close} aria-label="Make the bar small" title="Make the bar small">▾</button>
        <button type="button" className={styles.exit} onClick={() => writePath({...state, active: null})} aria-label="Leave the study path" title="Leave the study path (your step is kept)">×</button>
      </span>
      <span className={styles.track} aria-hidden="true"><span style={{width: `${(100 * at) / total}%`}} /></span>
    </div>
  );
}
