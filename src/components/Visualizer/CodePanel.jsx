/** The code next to the picture, in Llano or in the language of the reader, with the line of this step. */
import React, {useEffect, useMemo, useRef, useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {namesOf} from '@site/src/visual/pseudocode';
import {Llano} from '@site/src/components/Pseudocode';
import colors from '@site/src/components/Pseudocode/styles.module.css';
import styles from './styles.module.css';

const LANGUAGES = [['llano', 'Llano'], ['java', 'Java'], ['python', 'Python'], ['javascript', 'JavaScript']];
const KEY = 'visualizer-language';
const CONTROL = new Set('for while do if else elif return break continue in of and or not'.split(' '));
// strings | comments | comparisons and arrows | what changes a value | words
const TOKENS = /("[^"]*"|'[^']*'|`[^`]*`)|(\/\/ .*$|# .*$)|([=!]==?|[<>]=|[=-]>)|(\+\+|--|[+\-*/%]?\/?=)|([A-Za-z_]\w*)/g;

/** The same colors as Llano: the control, the functions, what changes, and the comments. */
function Line({text}) {
  const out = []; let from = 0;
  for (const m of text.matchAll(TOKENS)) {
    const role = m[2] ? 'comment' : m[4] ? 'change' : !m[5] ? null : CONTROL.has(m[5]) ? 'control' : text[m.index + m[0].length] === '(' ? 'call' : null;
    if (!role) continue;
    out.push(text.slice(from, m.index), <span key={m.index} className={colors[role]}>{m[0]}</span>);
    from = m.index + m[0].length;
  }
  return <>{out}{text.slice(from)}</>;
}

/** The panel is narrow: levels of two spaces, and the comments next to the code. */
const compact = (text, language) => { const [, space, rest] = text.match(/^( *)(.*)$/); return (language === 'javascript' ? space : ' '.repeat(space.length / 2)) + rest.replace(/ {2,}(\/\/|#) /, '  $1 '); };

/** `line`: the name of the step (see src/visual/code.js); `variant`, if left and right are in different lines. */
export default function CodePanel({id, lines, line, variant}) {
  const [language, setLanguage] = useState('llano');
  const [listings, setListings] = useState(null); // only for who asks for them: they are the largest part
  useEffect(() => { try { const saved = window.localStorage.getItem(KEY); if (LANGUAGES.some(([l]) => l === saved)) setLanguage(saved); } catch { /* without storage, Llano */ } }, []);
  useEffect(() => { if (language !== 'llano' && !listings) import('@site/src/data/listings.json').then((m) => setListings(m.default), () => setLanguage('llano')); }, [language, listings]);
  const choose = (l) => { setLanguage(l); try { window.localStorage.setItem(KEY, l); } catch { /* it is only a convenience */ } };

  const names = useMemo(() => namesOf(lines.map((l) => l.text).join('\n')), [lines]);
  const listing = language === 'llano' ? null : listings?.[id][language];
  const shown = listing ? listing.code.split('\n').map((text) => ({text: compact(text, language)})) : lines;
  const active = listing ? listing.at[variant] ?? listing.at[line] : lines.findIndex((l) => l.tag !== undefined && l.tag === line);

  const box = useRef(null);
  useEffect(() => { // only inside its box: the page does not move
    const el = box.current; const on = el?.querySelector('[data-on]');
    if (on && el.scrollHeight > el.clientHeight && (on.offsetTop < el.scrollTop + 20 || on.offsetTop > el.scrollTop + el.clientHeight - 50)) el.scrollTop = on.offsetTop - el.clientHeight / 2;
  }, [active, id, language, listing]);

  return (
    <div className={styles.codeBox}>
      <div className={styles.languages} role="group" aria-label="Language of the code">
        {LANGUAGES.map(([l, name]) => <button key={l} type="button" aria-pressed={l === language} className={clsx(l === language && styles.languageOn)} onClick={() => choose(l)}>{name}</button>)}
      </div>
      <pre ref={box} className={clsx(styles.code, listing && styles.codeReal)} tabIndex={0} aria-label={`Code in ${LANGUAGES.find(([l]) => l === language)[1]}`}>
        {shown.map((l, i) => (
          <code key={i} className={clsx(i === active && styles.codeOn)} {...(i === active ? {'data-on': '', 'aria-current': 'step'} : {})}>
            <span className={styles.codeNumber}>{l.text ? i + 1 : ''}</span>
            {listing ? <Line text={l.text} /> : <Llano text={l.text} names={names} />}{'\n'}
          </code>
        ))}
      </pre>
      {listing ? null : <p className={styles.codeNote}><Link to="/pseudocode">Llano</Link> is our pseudocode.</p>}
    </div>
  );
}
