import React, {useEffect, useState} from 'react';
import {CHANGED_EVENT, markAnswersSeen, refreshQuestions, unseenAnswers} from '@site/src/utils/questions';
import styles from './styles.module.css';

/**
 * Site-wide notice: when a question asked from this browser has been answered,
 * show a small message on any page. Checks at most every 15 minutes, and only
 * while some question is still pending.
 */
export default function AnswerNotice() {
  const [unseen, setUnseen] = useState([]);

  useEffect(() => {
    if (window.location.pathname.startsWith('/ask')) return undefined;
    const sync = () => setUnseen(unseenAnswers());
    sync();
    window.addEventListener(CHANGED_EVENT, sync);
    const timer = setTimeout(() => {
      refreshQuestions().catch(() => null);
    }, 2000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(CHANGED_EVENT, sync);
    };
  }, []);

  if (unseen.length === 0) return null;
  const first = unseen[0];
  const label =
    unseen.length > 1
      ? `${unseen.length} of your questions have an answer`
      : first.pageTitle
        ? `Your question about "${first.pageTitle}" has an answer`
        : 'Your question has an answer';

  return (
    <div className={styles.notice} role="status">
      <span aria-hidden="true">💬</span>
      <a href="/ask" className={styles.noticeLink}>{label}</a>
      <button type="button" className={styles.noticeClose} aria-label="Dismiss" onClick={markAnswersSeen}>×</button>
    </div>
  );
}
