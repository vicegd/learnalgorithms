/**
 * "How to cite", in the usual styles for a website, with the date of today as
 * the date of access. Keep it equal to CITATION.cff (same author, title and year).
 */
import React, {useEffect, useRef, useState} from 'react';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import CodeBlock from '@theme/CodeBlock';
import styles from './styles.module.css';

const SITE = 'https://learnalgorithms.dev';
const TITLE = 'learnalgorithms.dev: The design and analysis of algorithms, from intuition to proof';
const TITLE_CAPS = 'learnalgorithms.dev: The Design and Analysis of Algorithms, from Intuition to Proof';
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];

function Entry({children}) {
  const text = useRef(null);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const plain = text.current.textContent;
    try {
      // with its italics where the browser and the editor accept them
      await navigator.clipboard.write([new ClipboardItem({
        'text/plain': new Blob([plain], {type: 'text/plain'}),
        'text/html': new Blob([text.current.innerHTML], {type: 'text/html'}),
      })]);
    } catch {
      try { await navigator.clipboard.writeText(plain); } catch { return; }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className={styles.entry}>
      <p ref={text}>{children}</p>
      <button type="button" className="button button--sm button--secondary" onClick={copy} aria-live="polite">{copied ? 'Copied ✓' : 'Copy'}</button>
    </div>
  );
}

/** Without props, the site. For a page of it: `page`, its path, and `title`, in the capitals of a sentence and of a title. */
export default function CiteBox({page = '', title = TITLE, titleCaps = page ? title : TITLE_CAPS, id = 'learnalgorithms'}) {
  const URL = SITE + page; const site = page ? 'learnalgorithms.dev. ' : '';
  const [now, setNow] = useState(null); // only in the browser: the page is built on another day
  useEffect(() => setNow(new Date()), []);
  const d = now ? now.getDate() : '[day]';
  const y = now ? now.getFullYear() : '[year]';
  const long = now ? LONG[now.getMonth()] : '[month]';
  const short = now ? SHORT[now.getMonth()] : '[month]';
  return (
    <Tabs groupId="cite">
      <TabItem value="apa" label="APA" default>
        <Entry>García-Díaz, V. (2026). <em>{title}</em>. {site}Retrieved {long} {d}, {y}, from {URL}</Entry>
      </TabItem>
      <TabItem value="ieee" label="IEEE">
        <Entry>V. García-Díaz. “{title}.” learnalgorithms.dev. Accessed: {short} {d}, {y}. [Online]. Available: {URL}</Entry>
      </TabItem>
      <TabItem value="mla" label="MLA">
        <Entry>García-Díaz, Vicente. {page ? <>“{titleCaps}.” <em>learnalgorithms.dev</em></> : <em>{titleCaps}</em>}{page ? ', ' : '. '}2026, {URL}. Accessed {d} {short} {y}.</Entry>
      </TabItem>
      <TabItem value="chicago" label="Chicago">
        <Entry>García-Díaz, Vicente. 2026. “{titleCaps}.” {site}Accessed {long} {d}, {y}. {URL}.</Entry>
      </TabItem>
      <TabItem value="bibtex" label="BibTeX">
        <CodeBlock language="bibtex">{`@misc{garciadiaz2026${id},
  author       = {García-Díaz, Vicente},
  title        = {{${title}}},
  year         = {2026},
  howpublished = {\\url{${URL}}},
  note         = {Accessed: ${now ? `${y}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}` : '[date]'}}
}`}</CodeBlock>
      </TabItem>
    </Tabs>
  );
}
