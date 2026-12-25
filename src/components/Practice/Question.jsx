import React from 'react';
import clsx from 'clsx';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Link from '@docusaurus/Link';
import {answerText, isRight} from '@site/src/practice/engine';
import RichText, {inline} from './RichText';
import styles from './styles.module.css';

const LANGUAGES = [['java', 'Java'], ['python', 'Python'], ['javascript', 'JavaScript']];

/** The three versions of the code, with the language that the reader chose anywhere on the site. */
function Code({code}) {
  return (
    <div className={styles.code}>
      <Tabs groupId="code-language" defaultValue="java">
        {LANGUAGES.map(([value, label]) => (
          <TabItem key={value} value={value} label={label}><CodeBlock language={value}>{code[value]}</CodeBlock></TabItem>
        ))}
      </Tabs>
    </div>
  );
}

function Table({table}) {
  const {head, rows, mark} = table;
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead><tr>{head.map((h, i) => (h === '' ? <td key={i} /> : <th key={i} scope="col">{h}</th>))}</tr></thead>
        <tbody>
          {rows.map((r, y) => (
            <tr key={y}>
              {r.map((x, z) => (z === 0
                ? <th key={z} scope="row">{x}</th>
                : <td key={z} className={clsx(mark && mark[0] === y && mark[1] === z && styles.marked)}>{x}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Board({board}) {
  const {size, queens} = board;
  const label = `Board with queens at ${queens.map((c, r) => `row ${r + 1}, column ${c + 1}`).join('; ')}`;
  return (
    <svg className={styles.board} viewBox={`0 0 ${size * 30 + 24} ${size * 30 + 24}`} role="img" aria-label={label}>
      {Array.from({length: size}, (_, r) => Array.from({length: size}, (__, c) => (
        <rect key={`${r}-${c}`} x={22 + c * 30} y={22 + r * 30} width="30" height="30" className={(r + c) % 2 ? styles.dark : styles.light} />
      )))}
      {Array.from({length: size}, (_, i) => (
        <g key={i} className={styles.coords}>
          <text x={37 + i * 30} y="12" textAnchor="middle" dominantBaseline="central">{i + 1}</text>
          <text x="11" y={37 + i * 30} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
        </g>
      ))}
      {queens.map((c, r) => <text key={r} x={37 + c * 30} y={38 + r * 30} textAnchor="middle" dominantBaseline="central" className={styles.queen}>♛</text>)}
    </svg>
  );
}

export function Statement({question}) {
  return (
    <>
      <div className={styles.text}><RichText text={question.text} /></div>
      {question.code ? <Code code={question.code} /> : null}
      {question.table ? <Table table={question.table} /> : null}
      {question.board ? <Board board={question.board} /> : null}
    </>
  );
}

/**
 * The answers. `answer` is the position of the chosen option, or the text typed;
 * with `checked`, the right one and the mistakes are shown.
 */
export function Answers({question, answer, checked, onAnswer, onSubmit, name}) {
  if (question.kind === 'number') {
    const right = checked && isRight(question, answer);
    return (
      <form className={styles.numberForm} onSubmit={(e) => { e.preventDefault(); if (onSubmit) onSubmit(); }}>
        <label>
          <span>Your answer</span>
          <input
            type="text" inputMode={question.correct < 0 ? 'text' : 'decimal'} autoComplete="off" value={answer ?? ''} readOnly={checked}
            className={clsx(checked && (right ? styles.inputRight : styles.inputWrong))}
            onChange={(e) => onAnswer(e.target.value)} />
        </label>
      </form>
    );
  }
  return (
    <div className={clsx(styles.options, question.mono && styles.mono)} role="radiogroup" aria-label="Answers">
      {question.options.map((o, i) => {
        const chosen = answer === i;
        const good = checked && i === question.correct;
        const bad = checked && chosen && !good;
        return (
          <label key={i} className={clsx(styles.option, chosen && styles.chosen, good && styles.right, bad && styles.wrong, checked && styles.locked)}>
            <input type="radio" name={name} checked={chosen} disabled={checked} onChange={() => onAnswer(i)} />
            <span className={styles.letter} aria-hidden="true">{good ? '✓' : bad ? '✗' : 'ABCD'[i]}</span>
            <span>{inline(o.text)}{good ? <span className={styles.srOnly}> (right answer)</span> : null}</span>
          </label>
        );
      })}
    </div>
  );
}

export function Feedback({question, answer, lessonLink = true}) {
  const empty = answer === null || answer === undefined || answer === '';
  const right = !empty && isRight(question, answer);
  const why = !right && !empty && question.kind === 'choice' ? question.options[answer].why : '';
  return (
    <div className={clsx(styles.feedback, right ? styles.feedbackRight : styles.feedbackWrong)}>
      <p className={styles.verdict}>
        {right ? '✓ Right.' : <>✗ {empty ? 'Not answered.' : 'Not quite.'} The answer is <strong>{inline(answerText(question))}</strong>.</>}
      </p>
      {why ? <RichText text={why} /> : null}
      <RichText text={question.explanation} />
      {question.visual || lessonLink ? <p className={styles.links}>
        {question.visual ? <Link to={`/visualizer?algorithm=${question.visual.algorithm}&data=${question.visual.data.join('-')}`}>See it step by step →</Link> : null}
        {lessonLink ? <Link to={question.lesson}>Review the lesson →</Link> : null}
      </p> : null}
    </div>
  );
}
