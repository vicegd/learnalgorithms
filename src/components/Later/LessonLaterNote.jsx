import React, {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import {LATER_EVENT, loadLater} from '@site/src/utils/later';
import styles from './styles.module.css';

/** Reminder in the lesson footer of the sections of this lesson marked for later. */
export default function LessonLaterNote({page}) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const sync = () => setCount(loadLater().filter((x) => x.page === page).length);
    sync();
    window.addEventListener(LATER_EVENT, sync);
    return () => window.removeEventListener(LATER_EVENT, sync);
  }, [page]);
  if (count === 0) return null;
  return (
    <span className={styles.footerLater}>
      🔖 {count === 1 ? '1 section' : `${count} sections`} of this lesson marked for later ·{' '}
      <Link to="/my-study#later">review</Link>
    </span>
  );
}
