/** Llano next to the pseudocodes of books and exams, for /pseudocode. Only what their own documents say. */
import React from 'react';
import Llano from './Line';
import styles from './styles.module.css';

const FEATURES = ['Assign', 'Compare', 'Exchange', 'Count', 'Each element', 'With a condition', 'If not', 'Give a result', 'Divide and round down', 'Remainder', 'End of a block', 'First position', 'Comments', 'Types', 'Keywords'];
const c = (t) => <code>{t}</code>;
const two = (a, b) => <>{c(a)}<br />{c(b)}</>;
const mine = (t) => <code className={styles.mine}><Llano text={t} /></code>;
const NO = <span className={styles.none}>not stated</span>;
const ROWS = [
  ['Llano', null, mine('x ← 5'), <>{mine('x = y')}<br />{mine('x ≠ y')}</>, mine('a ↔ b'), <>{mine('repeat with i from 1 to n:')}<br />{mine('repeat n times:')}</>, mine('repeat with each x in a:'), mine('repeat while x > 0:'), mine('otherwise:'), mine('return x'), mine('a / b, rounded down'), mine('remainder of a / b'), 'indentation', '0', mine('// …'), 'no', 'small letters, bold'],
  ['Cormen et al., 3rd and 4th ed.', 12, c('x = 5'), two('x == y', 'x ≠ y'), c('exchange a with b'), c('for i = 1 to n'), c('for each x ∈ a'), two('while x > 0', 'repeat … until x ≤ 0'), c('else'), c('return x'), c('⌊a / b⌋'), c('a mod b'), 'indentation', '1, usually', c('// …'), 'no', 'small letters, bold'],
  ['Knuth', 2, c('x ← 5'), two('x = y', 'x ≠ y'), c('a ↔ b'), 'numbered steps', 'numbered steps', 'numbered steps', 'in a sentence', 'in a sentence', c('⌊a / b⌋'), c('a mod b'), 'numbered steps', '1, usually', c('[…]'), 'no', 'none'],
  ['Erickson', 3, c('x ← 5'), two('x = y', 'x ≠ y'), c('swap a ↔ b'), c('for i ← 1 to n'), c('for all x in a'), c('while x > 0'), c('else'), c('return x'), c('⌊a / b⌋'), c('a mod b'), 'indentation', '1 or 0, stated', c('⟨⟨…⟩⟩'), 'no', 'small letters'],
  ['Cambridge International', 4, c('X ← 5'), two('X = Y', 'X <> Y'), 'three assignments', c('FOR I ← 1 TO N'), NO, two('WHILE X > 0', 'REPEAT … UNTIL X <= 0'), c('ELSE'), c('RETURN X'), c('A DIV B'), c('A MOD B'), <>{c('ENDIF')}, {c('NEXT I')}…</>, 'stated, usually 1', c('// …'), <>yes, {c('DECLARE')}</>, 'capitals'],
  ['AQA', 5, c('x ← 5'), two('x = y', 'x ≠ y'), NO, c('FOR i ← 1 TO n'), c('FOR x IN a'), two('WHILE x > 0', 'REPEAT … UNTIL x ≤ 0'), c('ELSE'), c('RETURN x'), c('a DIV b'), c('a MOD b'), <>{c('ENDIF')}, {c('ENDFOR')}…</>, '0', c('# …'), 'only in records', 'capitals, bold'],
  ['AP Computer Science Principles', 6, c('x ← 5'), two('x = y', 'x ≠ y'), NO, c('REPEAT n TIMES'), c('FOR EACH x IN a'), c('REPEAT UNTIL(x ≤ 0)'), c('ELSE'), c('RETURN(x)'), NO, c('a MOD b'), 'braces', '1', NO, 'no', 'capitals'],
  ['International Baccalaureate, 2012', 13, c('X = 5'), two('X = Y', 'X ≠ Y'), NO, c('loop I from 1 to N'), NO, two('loop while X > 0', 'loop until X <= 0'), c('else'), NO, c('A div B'), c('A mod B'), <>{c('end if')}, {c('end loop')}</>, '0', c('// …'), 'no', 'small letters, with the variables in capitals'],
];

export default function Comparison() {
  return (
    <div className={styles.wide} tabIndex={0} role="group" aria-label="Comparison of pseudocodes: it can be moved to the sides">
      <table>
        <thead><tr><th scope="col">Pseudocode</th>{FEATURES.map((f) => <th key={f} scope="col">{f}</th>)}</tr></thead>
        <tbody>{ROWS.map(([name, ref, ...cells]) => <tr key={name}><th scope="row">{name}{ref ? <> <a href="#references">[{ref}]</a></> : null}</th>{cells.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
