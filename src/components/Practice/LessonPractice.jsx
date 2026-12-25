/** One question on the page that has just been read. The generators are downloaded only if the reader asks for it. */
import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {LESSON_PRACTICE} from '@site/src/data/lessonPractice';
import {normalizePermalink} from '@site/src/utils/studyProgress';
import styles from './styles.module.css';

export default function LessonPractice({permalink}) {
  const types = LESSON_PRACTICE[normalizePermalink(permalink)];
  const [Quiz, setQuiz] = useState(null);
  const [state, setState] = useState('');
  if (!types) return null;
  const open = () => {
    setState('loading');
    import('./LessonQuiz').then((m) => setQuiz(() => m.default)).catch(() => setState('error'));
  };
  return (
    <section className={styles.lesson} aria-label="Check yourself">
      {Quiz ? <Quiz types={types} /> : (
        <div className={styles.lessonIntro}>
          <span><strong>Check yourself</strong> with a question on this {/summary$/.test(normalizePermalink(permalink)) ? 'chapter' : 'lesson'}. There is a new one every time.</span>
          <button type="button" className="button button--primary button--sm" onClick={open} disabled={state === 'loading'}>Show me a question</button>
          {state === 'error' ? <span role="alert">It could not be loaded. Try the <Link to="/practice">Practice</Link> page.</span> : null}
        </div>
      )}
    </section>
  );
}
