/** Blocks in Llano, the pseudocode of the site, and a box that checks the one of the reader. The rules are in src/visual/pseudocode.js. */
import React, {useState} from 'react';
import {check, parts, tidy} from '@site/src/visual/pseudocode';
import {EXAMPLES} from './examples';
import styles from './styles.module.css';

/** One of the examples: <Pseudo of="sort" /> */
export function Pseudo({of: name, label = 'Pseudocode'}) {
  const lines = EXAMPLES[name].split('\n');
  return (
    <pre className={styles.code} tabIndex={0} aria-label={label}>
      {lines.map((l, i) => {
        const {list, comment} = parts(l);
        return <code key={i}>{list.map((p, k) => (k % 2 ? <b key={k}>{p}</b> : p))}{comment ? <i>{comment}</i> : null}{'\n'}</code>;
      })}
    </pre>
  );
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
      <textarea id="pseudocode-box" value={text} rows={Math.max(8, text.split('\n').length + 1)} spellCheck={false} autoCapitalize="none" autoComplete="off" onChange={(e) => setText(e.target.value)} />
      <div className={styles.result} role="status">
        {!text.trim() ? <p>Write or paste an algorithm.</p> : found.length ? (
          <ul>{found.map((f, i) => <li key={i}><strong>Line {f.line}.</strong> {f.text}.</li>)}</ul>
        ) : <p className={styles.good}>✓ This is good Llano.</p>}
        <div className={styles.buttons}>
          <button type="button" className="button button--primary button--sm" onClick={() => setText(tidy(text))} disabled={tidy(text) === text}>Correct the symbols</button>
          <button type="button" className="button button--secondary button--sm" onClick={() => setText('')}>Empty</button>
        </div>
      </div>
    </div>
  );
}
