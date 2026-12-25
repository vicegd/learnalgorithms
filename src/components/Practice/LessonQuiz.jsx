import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {addResult, isRight, makeQuestion, readNumber} from '@site/src/practice/engine';
import {loadStats, saveStats} from '@site/src/utils/practiceStats';
import {Answers, Feedback, Statement} from './Question';
import styles from './styles.module.css';

const seed = () => Math.random().toString(36).slice(2, 10);

export default function LessonQuiz({types}) {
  const [turn, setTurn] = useState(() => ({i: Math.floor(Math.random() * types.length)}));
  const [question, setQuestion] = useState(() => makeQuestion(types[turn.i], seed()));
  const [answer, setAnswer] = useState(null);
  const [checked, setChecked] = useState(false);
  const title = useRef(null);
  useEffect(() => { title.current?.focus({preventScroll: true}); }, [question]);

  const ready = question.kind === 'number' ? readNumber(answer ?? '') !== null : answer !== null;
  const check = () => {
    if (!ready || checked) return;
    setChecked(true);
    saveStats(addResult(loadStats(), question.type, isRight(question, answer)));
  };
  const next = () => {
    const i = (turn.i + 1) % types.length;
    setTurn({i});
    setQuestion(makeQuestion(types[i], seed()));
    setAnswer(null);
    setChecked(false);
  };
  return (
    <>
      <p ref={title} tabIndex={-1} className={styles.lessonTitle}><strong>Check yourself</strong> · {question.title}</p>
      <Statement question={question} />
      <Answers question={question} answer={answer} checked={checked} onAnswer={setAnswer} onSubmit={check} name="lesson-practice" />
      <div aria-live="polite">{checked ? <Feedback question={question} answer={answer} lessonLink={false} /> : null}</div>
      <div className={styles.lessonIntro}>
        {checked
          ? <button type="button" className="button button--primary button--sm" onClick={next}>Another one</button>
          : <button type="button" className="button button--primary button--sm" onClick={check} disabled={!ready}>Check</button>}
        <Link to={`/practice?topic=${question.topic}`}>More on this topic →</Link>
      </div>
    </>
  );
}
