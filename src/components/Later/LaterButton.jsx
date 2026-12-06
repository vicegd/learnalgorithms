import React, {useEffect, useState} from 'react';
import {LATER_EVENT, addLater, isLater, normalizePage, removeLater} from '@site/src/utils/later';
import styles from './styles.module.css';

function lessonTitle() {
  return (document.title || '').replace(/\s*\|\s*(learnalgorithms\.dev|Learn Algorithms)\s*$/, '');
}

function headingPosition(id) {
  const headings = [...document.querySelectorAll('article h2[id], article h3[id]')];
  return Math.max(0, headings.findIndex((h) => h.id === id));
}

/** Small "Later" toggle shown next to section and subsection titles of lessons. */
export default function LaterButton({id, level}) {
  const [page, setPage] = useState(null);
  const [marked, setMarked] = useState(false);

  useEffect(() => {
    const p = normalizePage(window.location.pathname);
    setPage(p);
    const sync = () => setMarked(isLater(p, id));
    sync();
    window.addEventListener(LATER_EVENT, sync);
    return () => window.removeEventListener(LATER_EVENT, sync);
  }, [id]);

  if (!page) return null;

  function toggle(e) {
    e.preventDefault();
    e.stopPropagation();
    if (marked) {
      removeLater(page, id, 'remove');
    } else {
      const el = document.getElementById(id);
      let title = id;
      if (el) {
        const clone = el.cloneNode(true);
        clone.querySelectorAll('button, .hash-link').forEach((n) => n.remove());
        title = clone.textContent.replace(/\u200b/g, '').trim() || id;
      }
      addLater({page, anchor: id, title, lesson: lessonTitle(), level, position: headingPosition(id)});
    }
  }

  return (
    <button
      type="button"
      className={`${styles.laterBtn} ${marked ? styles.laterOn : ''}`}
      onClick={toggle}
      aria-pressed={marked}
      title={marked ? 'Marked to review later (click to unmark)' : 'Mark this section to review later'}>
      <span aria-hidden="true">🔖</span>
      <span className={styles.laterLabel}>{marked ? 'Later' : 'Later?'}</span>
    </button>
  );
}
