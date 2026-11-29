import React, {useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {askQuestion, rememberQuestion, MAX_QUESTION} from '@site/src/utils/questions';
import styles from './styles.module.css';

/**
 * Anonymous private question to the teacher. No name, email, account or IP is
 * stored; the student gets a one-time code, which is also kept in this browser
 * so that the site can show a notice when the answer arrives.
 */
export default function AskForm({page = null, pageTitle = null, autoFocus = false}) {
  const startedAt = useRef(Date.now());
  const [question, setQuestion] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState(null);
  const [copied, setCopied] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const text = question.trim();
    if (!text) return;
    setSending(true);
    setError('');
    try {
      const data = await askQuestion({
        question: text,
        page,
        elapsed: Date.now() - startedAt.current,
        website,
      });
      if (data.ticket) {
        rememberQuestion({
          ticket: data.ticket,
          page,
          pageTitle,
          question: text,
          askedAt: new Date().toISOString().slice(0, 10),
        });
        setTicket(data.ticket);
      } else {
        setTicket('');
      }
      setQuestion('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function copyTicket() {
    try {
      await navigator.clipboard.writeText(ticket);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the code is visible on screen anyway */
    }
  }

  if (ticket !== null) {
    return (
      <div className={styles.sent} role="status">
        <p className={styles.sentTitle}>✓ Question sent</p>
        {ticket && (
          <>
            <p>
              Your code: <code className={styles.ticket}>{ticket}</code>{' '}
              <button type="button" className={styles.linkButton} onClick={copyTicket}>
                {copied ? 'Copied' : 'Copy'}
              </button>
            </p>
            <p className={styles.hint}>
              This browser will show you a notice when the answer is ready, and you can always see it in{' '}
              <Link to="/ask">My questions</Link>. Write the code down if you want to read the answer on
              another device.
            </p>
          </>
        )}
        <button type="button" className={styles.secondaryButton} onClick={() => { setTicket(null); startedAt.current = Date.now(); }}>
          Ask another question
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label htmlFor={`ask-${page || 'general'}`} className={styles.srOnly}>Your question</label>
      <textarea
        id={`ask-${page || 'general'}`}
        className={styles.textarea}
        value={question}
        onChange={(e) => setQuestion(e.target.value.slice(0, MAX_QUESTION))}
        rows={4}
        maxLength={MAX_QUESTION}
        placeholder={pageTitle ? `Your question about "${pageTitle}"…` : 'Your question…'}
        autoFocus={autoFocus}
        required
      />
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className={styles.honeypot}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <div className={styles.formFooter}>
        <span className={styles.hint}>
          Anonymous: no name, email or IP is stored, so please do not write personal information. The teacher
          usually answers within 2 school days. Useful answers may be published, without any personal detail, in
          the <Link to="/questions">public questions</Link>.
        </span>
        <span className={styles.counter}>{question.length}/{MAX_QUESTION}</span>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" className={styles.primaryButton} disabled={sending || !question.trim()}>
        {sending ? 'Sending…' : 'Send question'}
      </button>
    </form>
  );
}
