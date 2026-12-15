import React from 'react';
import styles from './styles.module.css';

/**
 * Anchors use a stable id taken from the exercise title (e.g. `activity-selection`),
 * never the displayed number, so links survive any renumbering of chapters or exercises.
 */

/** Link from the end of an exercise statement to its solution. */
export function ToSolution({ n, id }) {
  return (
    <p className={styles.row}>
      <a className={styles.pill} href={`#sol-${id}`}>
        Solution to {n} <span aria-hidden="true">↓</span>
      </a>
    </p>
  );
}

/** Link from the end of a solution back to its statement. */
export function ToStatement({ n, id }) {
  return (
    <p className={styles.row}>
      <a className={`${styles.pill} ${styles.back}`} href={`#ex-${id}`}>
        <span aria-hidden="true">↑</span> Back to exercise {n}
      </a>
    </p>
  );
}
