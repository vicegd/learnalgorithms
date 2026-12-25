/** One question on the page that has just been read. The generators are downloaded only if the reader asks for it. */
import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {CHAPTER_CARDS} from '@site/src/data/chapterCards';
import {LESSON_PRACTICE} from '@site/src/data/lessonPractice';
import {normalizePermalink} from '@site/src/utils/studyProgress';
import styles from './styles.module.css';

export default function LessonPractice({permalink}) {
  const types = LESSON_PRACTICE[normalizePermalink(permalink)];
  const [Quiz, setQuiz] = useState(null);
  const [state, setState] = useState('');
  const cards = CHAPTER_CARDS[/^\/concepts\/([^/]+)\/summary$/.exec(normalizePermalink(permalink))?.[1]];
  if (!types && !cards) return null;
  const open = () => {
    setState('loading');
    import('./LessonQuiz').then((m) => setQuiz(() => m.default)).catch(() => setState('error'));
  };
  return (
    <section className={styles.lesson} aria-label="Check yourself">
      {!types ? null : Quiz ? <Quiz types={types} /> : (
        <div className={styles.lessonIntro}>
          <span><strong>Check yourself</strong> with a question on this {/summary$/.test(normalizePermalink(permalink)) ? 'chapter' : 'lesson'}. There is a new one every time.</span>
          <button type="button" className="button button--primary button--sm" onClick={open} disabled={state === 'loading'}>Show me a question</button>
          {state === 'error' ? <span role="alert">It could not be loaded. Try the <Link to="/practice">Practice</Link> page.</span> : null}
        </div>
      )}
      {cards && (
        <p className={styles.lessonMore}>
          Keep reviewing: the <Link to={`/flashcards?topic=${encodeURIComponent(cards)}`}>flashcards on {cards}</Link>, or
          compare the complexities in the <Link to="/cheat-sheet">Big-O cheat sheet</Link>.
        </p>
      )}
    </section>
  );
}
