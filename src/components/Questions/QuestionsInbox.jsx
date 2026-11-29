import React, {useCallback, useEffect, useState} from 'react';
import styles from './styles.module.css';

/** Admin inbox for anonymous questions (used in /admin). */
function InboxItem({q, title, token, apiBase, onChange}) {
  const [answer, setAnswer] = useState(q.answer || '');
  const [open, setOpen] = useState(q.status === 'pending');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`${apiBase}/admin/questions/${q.id}/answer`, {
        method: 'POST',
        mode: 'cors',
        headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
        body: JSON.stringify({answer: answer.trim()}),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      onChange();
    } catch (err) {
      setError(`Could not save the answer (${err.message}).`);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm('Delete this question? The student will no longer see it.')) return;
    setBusy(true);
    try {
      const res = await fetch(`${apiBase}/admin/questions/${q.id}`, {
        method: 'DELETE',
        mode: 'cors',
        headers: {Authorization: `Bearer ${token}`},
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      onChange();
    } catch (err) {
      setError(`Could not delete (${err.message}).`);
      setBusy(false);
    }
  }

  return (
    <li className={styles.myItem}>
      <div className={styles.myHeader}>
        <span className={q.status === 'answered' ? styles.badgeAnswered : styles.badgePending}>
          {q.status === 'answered' ? 'Answered' : 'Pending'}
        </span>
        {q.page ? <a href={q.page} target="_blank" rel="noreferrer">{title || q.page}</a> : <span>General</span>}
        <span className={styles.meta}>#{q.id} · {q.day}</span>
        <button type="button" className={styles.linkButton} onClick={() => setOpen(!open)}>
          {open ? 'Hide' : 'Edit'}
        </button>
      </div>
      <p className={styles.myQuestion}>{q.question}</p>
      {open && (
        <div className={styles.form}>
          <label className={styles.inboxLabel}>
            Answer
            <textarea className={styles.textarea} rows={5} value={answer} onChange={(e) => setAnswer(e.target.value)} />
          </label>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <div className={styles.inboxActions}>
            <button type="button" className={styles.primaryButton} disabled={busy || !answer.trim()} onClick={send}>
              {q.status === 'answered' ? 'Update answer' : 'Send answer'}
            </button>
            <button type="button" className={styles.dangerButton} disabled={busy} onClick={remove}>Delete</button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function QuestionsInbox({token, apiBase, titles = {}}) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await fetch(`${apiBase}/admin/questions?status=all`, {
        mode: 'cors',
        headers: {Authorization: `Bearer ${token}`},
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list = data.questions || [];
      list.sort((a, b) => (a.status === b.status ? b.id - a.id : a.status === 'pending' ? -1 : 1));
      setItems(list);
    } catch (err) {
      setError(`Could not load the questions (${err.message}). Is the API updated?`);
      setItems([]);
    }
  }, [token, apiBase]);

  useEffect(() => {
    if (token) load();
  }, [token, load]);

  const pending = (items || []).filter((q) => q.status === 'pending').length;
  return (
    <>
      <p className={styles.hint}>
        Anonymous questions sent from the lessons and from <a href="/ask">/ask</a>. Only the student who holds the
        code sees the answer. If a question reveals a gap, improve the lesson. Questions are never sent to the
        external LLM. {items && `${pending} pending of ${items.length}.`}
      </p>
      {error && <p className={styles.error}>{error}</p>}
      {items && items.length === 0 && !error && <p className={styles.hint}>No questions yet.</p>}
      {items && items.length > 0 && (
        <ul className={styles.myList}>
          {items.map((q) => (
            <InboxItem key={`${q.id}-${q.status}-${q.answer}`} q={q} title={titles[q.page]} token={token} apiBase={apiBase} onChange={load} />
          ))}
        </ul>
      )}
    </>
  );
}
