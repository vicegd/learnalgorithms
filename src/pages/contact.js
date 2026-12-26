/** /contact — three cards, one for each way of writing to the author. */
import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import styles from './contact.module.css';

const QuestionDrawing = () => (
  <svg viewBox="0 0 160 110" className={styles.drawing} aria-hidden="true">
    <path className={styles.soft} d="M22 14h82a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12H56L38 86V70H22a12 12 0 0 1-12-12V26a12 12 0 0 1 12-12Z" />
    <path className={styles.line} d="M53 34a10 10 0 1 1 14 9c-3 1.5-4 3.5-4 7" />
    <circle className={styles.fill} cx="63" cy="58" r="2.6" />
    <path className={styles.solid} d="M92 52h46a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-6v12l-14-12H92a10 10 0 0 1-10-10V62a10 10 0 0 1 10-10Z" />
    <path className={styles.onSolid} d="M97 66h36M97 77h24" />
  </svg>
);

const IssueDrawing = () => (
  <svg viewBox="0 0 160 110" className={styles.drawing} aria-hidden="true">
    <rect className={styles.soft} x="18" y="10" width="92" height="90" rx="10" />
    <path className={styles.line} d="M34 32h42M34 48h60M34 64h28M34 80h20" />
    <circle className={styles.solid} cx="106" cy="66" r="25" />
    <path className={styles.line} d="m125 85 17 17" strokeWidth="8" />
    <path className={styles.onSolid} d="M106 53v15" />
    <circle className={styles.onSolidFill} cx="106" cy="78" r="2.8" />
  </svg>
);

const MailDrawing = () => (
  <svg viewBox="0 0 160 110" className={styles.drawing} aria-hidden="true">
    <path className={styles.line} d="M4 46h16M10 62h12M4 78h16" />
    <rect className={styles.solid} x="34" y="22" width="112" height="74" rx="10" />
    <path className={styles.onSolid} d="m42 32 41 33a11 11 0 0 0 14 0l41-33M42 87l30-28M138 87l-30-28" />
  </svg>
);

const WAYS = [
  {
    to: '/ask', cls: 'question', Drawing: QuestionDrawing, title: 'Ask a question',
    text: 'About a lesson, an exercise or anything you do not understand.',
    note: 'Private and anonymous', action: 'Ask →',
  },
  {
    href: 'https://github.com/vicegd/learnalgorithms/issues/new/choose', cls: 'issue', Drawing: IssueDrawing,
    title: 'Report or suggest',
    text: 'You have found an error, or something could be better.',
    note: 'Public, with a GitHub account', action: 'Open GitHub ↗',
  },
  {
    href: 'mailto:hello@learnalgorithms.dev', cls: 'mail', Drawing: MailDrawing, title: 'Anything else',
    text: 'Write an email, in English or Spanish.',
    note: 'hello@learnalgorithms.dev', action: 'Write →',
  },
];

export default function Contact() {
  return (
    <Layout title="Contact" description="How to ask a question, report an error or write to the author of learnalgorithms.dev.">
      <main className={`container margin-vert--lg ${styles.page}`}>
        <h1>Contact</h1>
        <p className={styles.lead}>What would you like to do?</p>
        <ul className={styles.cards}>
          {WAYS.map(({to, href, cls, Drawing, title, text, note, action}) => (
            <li key={title}>
              <Link to={to} href={href} target={cls === 'mail' ? '_self' : undefined} className={`${styles.card} ${styles[cls]}`}>
                <Drawing />
                <h2 className={styles.title}>{title}</h2>
                <span className={styles.text}>{text}</span>
                <span className={styles.note}>{note}</span>
                <span className={styles.action}>{action}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </Layout>
  );
}
