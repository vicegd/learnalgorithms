import React, {useEffect, useState} from 'react';
import {LATER_EVENT, getReview, hrefOf, normalizePage, removeLater, setReview} from '@site/src/utils/later';
import styles from './styles.module.css';

/** Bar shown while the student reviews the "later" sections one by one. */
export default function ReviewBar() {
  const [review, setState] = useState(null);

  useEffect(() => {
    const sync = () => setState(getReview());
    sync();
    window.addEventListener(LATER_EVENT, sync);
    return () => window.removeEventListener(LATER_EVENT, sync);
  }, []);

  if (!review) return null;
  const current = review.queue[review.index];
  if (!current) return null;
  const here = normalizePage(window.location.pathname) === current.page;

  function go(nextIndex) {
    if (nextIndex >= review.queue.length) {
      setReview(null);
      window.location.assign('/my-study?finished=1#later');
      return;
    }
    setReview({...review, index: nextIndex});
    window.location.assign(hrefOf(review.queue[nextIndex]));
  }

  return (
    <div className={styles.reviewBar} role="region" aria-label="Review of sections marked for later">
      <span className={styles.reviewCount}>🔖 {review.index + 1} / {review.queue.length}</span>
      <span className={styles.reviewTitle}>
        {current.lesson && <span className={styles.reviewLesson}>{current.lesson} › </span>}
        {here ? current.title : <a href={hrefOf(current)}>Go to: {current.title}</a>}
      </span>
      <div className={styles.reviewActions}>
        <button
          type="button"
          className={styles.reviewPrimary}
          onClick={() => {
            removeLater(current.page, current.anchor, 'done');
            go(review.index + 1);
          }}>
          ✓ Understood
        </button>
        <button type="button" className={styles.reviewSecondary} onClick={() => go(review.index + 1)}>
          Skip →
        </button>
        <button type="button" className={styles.reviewExit} onClick={() => setReview(null)} aria-label="Stop reviewing">
          ×
        </button>
      </div>
    </div>
  );
}
