import React from 'react';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

/**
 * From a lesson to its algorithm in the visualizer. scripts/check-consistency.mjs
 * checks that every algorithm has one in its lesson.
 *
 *   <VisualizerLink algorithm="bfs" name="Breadth-first search">What you will see</VisualizerLink>
 */
export default function VisualizerLink({algorithm, name, children}) {
  return (
    <Link to={`/visualizer?algorithm=${algorithm}`} className={styles.box}>
      <span className={styles.mark} aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
      <span className={styles.text}>
        <span className={styles.name}>See it step by step: {name}</span>
        <span className={styles.what}>{children}</span>
      </span>
      <span className={styles.arrow} aria-hidden="true">→</span>
    </Link>
  );
}
