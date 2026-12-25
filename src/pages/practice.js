/**
 * /practice — questions generated in the browser, corrected at once, and exams
 * that can be repeated or shared with a code. The questions are made by
 * src/practice/; nothing that the reader answers is sent anywhere.
 */
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {
  CORE_TOPICS, EXAM_SIZES, TOPICS, addResult, answerText, byTopic, isRight, makeExam, makeQuestion, newExamCode, nextType, readExamCode, readNumber,
} from '@site/src/practice/engine';
import {loadStats, saveStats} from '@site/src/utils/practiceStats';
import {Answers, Feedback, Statement} from '@site/src/components/Practice/Question';
import {inline} from '@site/src/components/Practice/RichText';
import styles from './practice.module.css';

const ALL = TOPICS.map((t) => t.id);

const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

function TopicPicker({selected, onChange}) {
  const core = same(selected, CORE_TOPICS); const all = same(selected, ALL);
  const toggle = (id) => {
    if (core || all) return onChange([id]); // from a whole group, the first click chooses only that one
    const next = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
    return onChange(next.length ? ALL.filter((x) => next.includes(x)) : CORE_TOPICS);
  };
  const pill = (key, label, on, click) => <button key={key} type="button" className={clsx(styles.pill, on && styles.pillOn)} aria-pressed={on} onClick={click}>{label}</button>;
  const topicPill = (t) => pill(t.id, t.label, !core && !all && selected.includes(t.id), () => toggle(t.id));
  return (
    <div role="group" aria-label="Topics">
      <div className={styles.pills}>
        {pill('core', 'The whole course', core, () => onChange(CORE_TOPICS))}
        {TOPICS.filter((t) => !t.further).map(topicPill)}
      </div>
      <p className={styles.further} id="going-further">Going further (chapters 14 to 17)</p>
      <div className={styles.pills}>
        {TOPICS.filter((t) => t.further).map(topicPill)}
        {pill('all', 'Everything', all, () => onChange(ALL))}
      </div>
    </div>
  );
}

const topicLabel = (id) => TOPICS.find((t) => t.id === id).label;
const freshSeed = () => Math.random().toString(36).slice(2, 10);

// -- Practice, one question at a time ----------------------------------------

function PracticeMode({topics, setTopics, stats, record}) {
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [checked, setChecked] = useState(false);
  const [session, setSession] = useState({right: 0, total: 0});
  const recent = useRef([]);
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const card = useRef(null);

  const next = useCallback((scroll) => {
    const type = nextType(topics, statsRef.current, recent.current);
    recent.current = [type, ...recent.current].slice(0, 6);
    setQuestion(makeQuestion(type, freshSeed()));
    setAnswer(null);
    setChecked(false);
    if (scroll && card.current && card.current.getBoundingClientRect().top < 0) card.current.scrollIntoView({block: 'start'});
  }, [topics]);

  useEffect(() => { next(false); }, [next]);

  const ready = question && (question.kind === 'number' ? readNumber(answer ?? '') !== null : answer !== null);
  const check = useCallback(() => {
    if (!ready || checked) return;
    const right = isRight(question, answer);
    setChecked(true);
    setSession((s) => ({right: s.right + (right ? 1 : 0), total: s.total + 1}));
    record([[question.type, right]]);
  }, [ready, checked, question, answer, record]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !question) return;
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && e.target.type !== 'radio';
      if (e.key === 'Enter' && !['BUTTON', 'A', 'SUMMARY'].includes(e.target.tagName)) {
        e.preventDefault();
        if (checked) next(true); else check();
      } else if (!typing && !checked && question.kind === 'choice' && /^[1-4]$/.test(e.key) && Number(e.key) <= question.options.length) {
        setAnswer(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, checked, check, next]);

  return (
    <>
      <TopicPicker selected={topics} onChange={setTopics} />
      <section ref={card} className={styles.card} aria-label="Question">
        {question ? (
          <>
            <div className={styles.cardHead}>
              <span className={styles.badge}>{topicLabel(question.topic)}</span>
              <span className={styles.muted}>{question.title}</span>
              {session.total ? <span className={styles.score}>{session.right} / {session.total}</span> : null}
            </div>
            <Statement question={question} />
            <Answers question={question} answer={answer} checked={checked} onAnswer={setAnswer} onSubmit={check} name="practice" />
            <div aria-live="polite">{checked ? <Feedback question={question} answer={answer} /> : null}</div>
            <div className={styles.actions}>
              {checked
                ? <button type="button" className="button button--primary" onClick={() => next(true)}>Next question →</button>
                : <button type="button" className="button button--primary" disabled={!ready} onClick={check}>Check</button>}
              {checked ? null : <button type="button" className="button button--secondary" onClick={() => next(true)}>Skip</button>}
            </div>
          </>
        ) : <p className={styles.muted}>Preparing a question…</p>}
      </section>
      <p className={styles.hint}>Shortcuts: <kbd>1</kbd>–<kbd>4</kbd> choose an answer, <kbd>Enter</kbd> checks it and goes on.</p>
    </>
  );
}

// -- Exams --------------------------------------------------------------------

function ExamSetup({topics, setTopics, open}) {
  const [size, setSize] = useState(10);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  return (
    <>
      <TopicPicker selected={topics} onChange={setTopics} />
      <section className={styles.card}>
        <h2>New exam</h2>
        <p>Choose the topics above and the number of questions. You will see the results at the end, with the explanation of each answer.</p>
        <fieldset className={styles.sizes}>
          <legend>Questions</legend>
          {EXAM_SIZES.map((n) => (
            <label key={n}><input type="radio" name="size" checked={size === n} onChange={() => setSize(n)} /> {n}</label>
          ))}
        </fieldset>
        <button type="button" className="button button--primary" onClick={() => open(newExamCode(topics, size))}>Create the exam</button>
      </section>
      <section className={styles.card}>
        <h2>I have a code</h2>
        <p>The same code always gives the same exam, so a class or a group of friends can do it at the same time and compare.</p>
        <form className={styles.codeForm} onSubmit={(e) => { e.preventDefault(); if (readExamCode(code)) open(readExamCode(code).code); else setError('That code is not valid. It looks like this: FFF-10-K3QX8.'); }}>
          <label><span>Exam code</span><input type="text" value={code} placeholder="FFF-10-K3QX8" autoComplete="off" onChange={(e) => { setCode(e.target.value); setError(''); }} /></label>
          <button type="submit" className="button button--secondary">Open it</button>
        </form>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
      </section>
      <section className={styles.card}>
        <h2>If you teach</h2>
        <p>Create an exam, and print it: the questions go first, and the answers, with their explanations, on separate pages. You can also give your students the code or the link. Remember that anybody with the code can see the answers, and that an update of the site may change the questions of an old code: print it, or save it as PDF, if you want to keep it.</p>
      </section>
    </>
  );
}

function ExamMode({code, close, record}) {
  const exam = useMemo(() => makeExam(code), [code]);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState('');
  const top = useRef(null);
  useEffect(() => { setAnswers({}); setDone(false); }, [code]);
  const {questions} = exam;
  const isAnswered = (q, i) => (q.kind === 'number' ? readNumber(answers[i] ?? '') !== null : answers[i] !== undefined);
  const answered = questions.filter(isAnswered).length;
  const right = questions.filter((q, i) => isAnswered(q, i) && isRight(q, answers[i])).length;

  const finish = () => {
    setDone(true);
    record(questions.map((q, i) => [q.type, isAnswered(q, i) && isRight(q, answers[i])]));
    top.current?.scrollIntoView({block: 'start'});
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/practice?exam=${code}`);
      setCopied('Link copied.');
    } catch {
      setCopied('Your browser did not allow copying it. Copy the address of this page.');
    }
  };

  return (
    <div ref={top} className={styles.exam}>
      <section className={clsx(styles.card, styles.examHead)}>
        <h2>Exam <code>{code}</code></h2>
        <p className={styles.muted}>{questions.length} questions · {same(exam.topics, CORE_TOPICS) ? 'the whole course' : exam.topics.length === ALL.length ? 'all the topics' : exam.topics.map(topicLabel).join(', ')}</p>
        {done ? <p className={styles.result} role="status">You got <strong>{right}</strong> of {questions.length} right.</p> : null}
        <div className={clsx(styles.actions, styles.noPrint)}>
          <button type="button" className="button button--sm button--secondary" onClick={copy}>Copy the link</button>
          <button type="button" className="button button--sm button--secondary" onClick={() => window.print()}>Print, with the answers apart</button>
          <button type="button" className="button button--sm button--secondary" onClick={close}>{done ? 'Another exam' : 'Leave'}</button>
        </div>
        {copied ? <p className={clsx(styles.muted, styles.noPrint)} role="status">{copied}</p> : null}
      </section>
      <ol className={styles.questions}>
        {questions.map((q, i) => (
          <li key={i} className={styles.card}>
            <div className={styles.cardHead}><span className={styles.number}>{i + 1}</span><span className={styles.badge}>{topicLabel(q.topic)}</span></div>
            <Statement question={q} />
            <Answers question={q} answer={answers[i] ?? null} checked={done} name={`q${i}`} onAnswer={(a) => setAnswers((s) => ({...s, [i]: a}))} />
            {done ? <div className={styles.noPrint}><Feedback question={q} answer={isAnswered(q, i) ? answers[i] : null} /></div> : null}
          </li>
        ))}
      </ol>
      {done ? null : (
        <div className={clsx(styles.finish, styles.noPrint)}>
          <span className={styles.muted}>{answered} of {questions.length} answered</span>
          <button type="button" className="button button--primary" onClick={finish}>Finish and see the results</button>
        </div>
      )}
      <section className={styles.key} aria-hidden="true">
        <h2>Answers · exam {code}</h2>
        <ol>
          {questions.map((q, i) => (
            <li key={i}><strong>{q.kind === 'choice' ? `${'ABCD'[q.correct]}. ` : ''}{inline(answerText(q))}</strong> {q.explanation.split('\n').map((l, j) => <span key={j}>{inline(l)} </span>)}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}

// -- Page -----------------------------------------------------------------------

function Results({stats, reset}) {
  const rows = byTopic(stats).filter((t) => t.total);
  if (!rows.length) return null;
  return (
    <details className={clsx(styles.card, styles.noPrint)}>
      <summary>Your results by topic</summary>
      <ul className={styles.results}>
        {rows.map((t) => {
          const pct = Math.round((t.right / t.total) * 100);
          return (
            <li key={t.id}>
              <span>{t.label}</span>
              <span className={styles.bar} aria-hidden="true"><span style={{width: `${pct}%`}} /></span>
              <span className={styles.muted}>{t.right}/{t.total} · {pct}%</span>
            </li>
          );
        })}
      </ul>
      <p className={styles.muted}>They are saved only in this browser. The types of question that you miss come up more often. See also <Link to="/my-study">My study</Link>.</p>
      <button type="button" className="button button--sm button--secondary" onClick={reset}>Reset the results</button>
    </details>
  );
}

export default function PracticePage() {
  const [topics, setTopics] = useState(CORE_TOPICS);
  const [mode, setMode] = useState(null); // 'practice' | 'exam', once the address has been read
  const [exam, setExam] = useState(null);
  const [stats, setStats] = useState({});

  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search);
      const code = readExamCode(params.get('exam'));
      const wanted = (params.get('topic') || '').split(',').filter((t) => ALL.includes(t));
      if (wanted.length) setTopics(ALL.filter((t) => wanted.includes(t)));
      setExam(code ? code.code : null);
      setMode(code || params.get('mode') === 'exam' ? 'exam' : 'practice');
    };
    read();
    setStats(loadStats());
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  const go = (nextMode, code = null) => {
    window.history.pushState(null, '', code ? `/practice?exam=${code}` : nextMode === 'exam' ? '/practice?mode=exam' : '/practice');
    setMode(nextMode);
    setExam(code);
    window.scrollTo(0, 0);
  };
  const record = useCallback((results) => {
    setStats((s) => {
      const next = results.reduce((acc, [type, right]) => addResult(acc, type, right), s);
      saveStats(next);
      return next;
    });
  }, []);

  return (
    <Layout title="Practice" description="Practice algorithms with questions that are new every time and corrected at once: complexity, recurrences, traces, tables and design techniques. Create exams and share them with a code.">
      <main className={styles.main}>
        <header className={clsx(styles.header, exam && styles.noPrint)}>
          <h1>Practice</h1>
          <p>New questions every time, corrected at once, with an explanation of each mistake. Nothing you answer leaves your browser.</p>
          <div className={styles.modes} role="group" aria-label="Mode">
            <button type="button" className={clsx(mode !== 'exam' && styles.modeOn)} aria-pressed={mode !== 'exam'} onClick={() => go('practice')}>One by one</button>
            <button type="button" className={clsx(mode === 'exam' && styles.modeOn)} aria-pressed={mode === 'exam'} onClick={() => go('exam')}>Exam</button>
          </div>
        </header>
        {mode === 'practice' ? <PracticeMode topics={topics} setTopics={setTopics} stats={stats} record={record} /> : null}
        {mode === 'exam' && !exam ? <ExamSetup topics={topics} setTopics={setTopics} open={(code) => go('exam', code)} /> : null}
        {mode === 'exam' && exam ? <ExamMode code={exam} close={() => go('exam')} record={record} /> : null}
        <Results stats={stats} reset={() => { setStats({}); saveStats({}); }} />
      </main>
    </Layout>
  );
}
