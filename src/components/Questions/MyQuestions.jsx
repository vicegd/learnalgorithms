import React, {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import {
  CHANGED_EVENT, addTicket, forgetQuestion, loadQuestions, markAnswersSeen, refreshQuestions,
} from '@site/src/utils/questions';
import styles from './styles.module.css';

function Answer({text}) {
  return (
    <div className={styles.answer}>
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i}>{para}</p>
      ))}
    </div>
  );
}

/** The questions asked from this browser, with their status and answers. */
export default function MyQuestions({titles = {}}) {
  const [list, setList] = useState([]);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const sync = () => setList(loadQuestions());
    sync();
    window.addEventListener(CHANGED_EVENT, sync);
    setChecking(true);
    refreshQuestions({force: true})
      .catch(() => null)
      .finally(() => {
        setChecking(false);
        markAnswersSeen();
      });
    return () => window.removeEventListener(CHANGED_EVENT, sync);
  }, []);

  async function onAddCode(e) {
    e.preventDefault();
    setCodeError('');
    try {
      await addTicket(code);
      setCode('');
      markAnswersSeen();
    } catch (err) {
      setCodeError(err.message);
    }
  }

  return (
    <section aria-labelledby="my-questions">
      <h2 id="my-questions">My questions</h2>
      {list.length === 0 ? (
        <p className={styles.hint}>You have not asked any question from this browser yet.</p>
      ) : (
        <ul className={styles.myList}>
          {list.map((q) => {
            const title = q.pageTitle || (q.page && titles[q.page]) || null;
            return (
              <li key={q.ticket} className={styles.myItem}>
                <div className={styles.myHeader}>
                  <span className={q.status === 'answered' ? styles.badgeAnswered : styles.badgePending}>
                    {q.status === 'answered' ? 'Answered' : q.status === 'unknown' ? 'Not found' : 'Pending'}
                  </span>
                  {title && q.page && <Link to={q.page}>{title}</Link>}
                  <span className={styles.meta}>{q.askedAt} · code <code>{q.ticket}</code></span>
                </div>
                <p className={styles.myQuestion}>{q.question}</p>
                {q.status === 'answered' && q.answer && <Answer text={q.answer} />}
                {q.status === 'unknown' && (
                  <p className={styles.hint}>The teacher has removed this question.</p>
                )}
                <button type="button" className={styles.linkButton} onClick={() => forgetQuestion(q.ticket)}>
                  Remove from this browser
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {checking && <p className={styles.hint}>Checking for new answers…</p>}
      <form className={styles.codeForm} onSubmit={onAddCode}>
        <label htmlFor="ticket-code">Asked from another device? Add its code:</label>
        <input
          id="ticket-code"
          className={styles.codeInput}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="XXXX-XXXX-XXXX"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className={styles.secondaryButton} disabled={!code.trim()}>Add</button>
      </form>
      {codeError && <p className={styles.error} role="alert">{codeError}</p>}
    </section>
  );
}
