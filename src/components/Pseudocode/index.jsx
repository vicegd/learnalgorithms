/** Blocks in Llano, the pseudocode of the site, and a box that checks the one of the reader. The rules are in src/visual/pseudocode.js. */
import React, {useState} from 'react';
import {check, namesOf, tidy} from '@site/src/visual/pseudocode';
import {EXAMPLES} from './examples';
import Llano from './Line';
import styles from './styles.module.css';

export {Llano};
export {default as Comparison} from './Comparison';

const Lines = ({text}) => { const names = namesOf(text); return text.split('\n').map((l, i) => <code key={i}><Llano text={l} names={names} />{'\n'}</code>); };

/** One of the examples: <Pseudo of="sort" /> */
export function Pseudo({of: name, label = 'Pseudocode'}) {
  return <pre className={styles.code} tabIndex={0} aria-label={label}><Lines text={EXAMPLES[name]} /></pre>;
}

const START = `isPrime(x):
  IF x < 2 THEN
    return false
  i := 2
  while i * i <= x && x % i != 0 do
    i++
  return i * i > x`;

export function Checker() {
  const [text, setText] = useState(START);
  const found = text.trim() ? check(text) : [];
  return (
    <div className={styles.checker}>
      <label htmlFor="pseudocode-box">Your pseudocode</label>
      {/* the text with its colors is behind, and the box, on top, has only the cursor */}
      <div className={styles.editor}>
        <pre className={styles.code} aria-hidden="true"><Lines text={text} /></pre>
        <textarea id="pseudocode-box" value={text} spellCheck={false} autoCapitalize="none" autoComplete="off" autoCorrect="off" onChange={(e) => setText(e.target.value)} />
      </div>
      <div className={styles.result} role="status">
        {!text.trim() ? <p>Write or paste an algorithm.</p> : found.length ? (
          <ul>{found.map((f, i) => <li key={i}><strong>Line {f.line}.</strong> {f.text}.</li>)}</ul>
        ) : <p className={styles.good}>✓ This is good Llano.</p>}
        <div className={styles.buttons}>
          <button type="button" className="button button--primary button--sm" onClick={() => setText(tidy(text))} disabled={tidy(text) === text}>Translate to Llano</button>
          <button type="button" className="button button--secondary button--sm" onClick={() => setText('')}>Empty</button>
        </div>
      </div>
    </div>
  );
}
