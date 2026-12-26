/** The start of /visualizer: every algorithm, with a moment of its picture. */
import React, {useState} from 'react';
import clsx from 'clsx';
import {ALGORITHMS as SORTING} from '@site/src/practice/sorting';
import {GRAPHS} from '@site/src/visual/graphs';
import {START} from '@site/src/visual/data';
import {START_KEYS, bTree} from '@site/src/visual/btree';
import {queens} from '@site/src/visual/queens';
import {TABLE_ALGORITHMS} from '@site/src/visual/tables';
import {TEXT_ALGORITHMS} from '@site/src/visual/text';
import {identities} from '@site/src/visual/steps';
import {ALSO, GROUPS, TOTAL} from './groups';
import VizIcon from './icons';
import {SIMPLE, SimplePicture} from './simple';
import {Bars, BoardView, GraphView, TableView, TextView, TreeView} from './Views';
import styles from './styles.module.css';

const MOMENT = {merge: 0.93, shell: 0.42, heap: 0.62, naive: 0.4};
const SMALL = {lcs: {a: 'TREES', b: 'TIMES'}, edit: {a: 'HOUSE', b: 'MOUSE'}, change: {coins: [1, 4, 5], amount: 10}};
const some = (frames, k) => frames[Math.floor((frames.length - 1) * k)];

function Picture({id, a}) {
  if (SIMPLE[id]) return <SimplePicture id={id} />;
  if (SORTING[id]) { const frames = a.run(START); const i = Math.floor((frames.length - 1) * (MOMENT[id] || 0.55)); return <Bars frame={frames[i]} ids={identities(frames)[i]} max={18} mini />; }
  if (TABLE_ALGORITHMS[id]) { const d = SMALL[id] || a.data; return <TableView rows={a.rows(d).map((r) => String(r).replace('up to ', '').split(' ')[0])} columns={a.columns(d)} corner="" frame={some(a.run(d), 0.62)} mini />; }
  if (TEXT_ALGORITHMS[id]) return <TextView data={a.data} frame={some(a.run(a.data), MOMENT[id] || 0.6)} mini />;
  if (id === 'queens') return <BoardView n={6} frame={queens(6).find((f) => f.queens.length === 5 && f.placed)} />;
  if (id === 'btree') return <TreeView frame={bTree(START_KEYS).at(-1)} mini />;
  return <GraphView graph={GRAPHS[a.graph]} frame={some(a.run(GRAPHS[a.graph], 0), 0.6)} mini />;
}

const plain = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');

export default function Gallery({choose, href}) {
  const [query, setQuery] = useState('');
  const wanted = plain(query).split(' ').filter(Boolean);
  const fits = (g, id, a) => { const all = plain(`${g.label} ${a.name} ${a.name.replaceAll('-', '')} ${ALSO[id] || ''}`); return wanted.every((w) => all.includes(w)); };
  const shown = GROUPS.map((g) => ({...g, found: Object.entries(g.list).filter(([id, a]) => fits(g, id, a))})).filter((g) => g.found.length);
  return (
    <div className={styles.gallery}>
      <header>
        <h1>Visualizer</h1>
        <p>{TOTAL} algorithms of the course, step by step, next to their code in pseudocode, Java, Python or JavaScript. Use your own data, go backwards, or try to predict what happens next.</p>
      </header>
      <div className={styles.finder}>
        <label><VizIcon name="search" /><input type="search" placeholder="Find an algorithm" aria-label="Find an algorithm" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <nav aria-label="Categories">{GROUPS.map((g) => <a key={g.id} href={`#g-${g.id}`} className={styles[g.color]} onClick={() => setQuery('')}>{g.label}</a>)}</nav>
      </div>
      {shown.length ? null : <p role="status">There is no algorithm with that name. Try another word, or <button type="button" className={styles.textButton} onClick={() => setQuery('')}>see all of them</button>.</p>}
      {shown.map((g) => (
        <section key={g.id} aria-labelledby={`g-${g.id}`} className={styles[g.color]}>
          <h2 id={`g-${g.id}`}><span className={styles.badge}><VizIcon name={g.id} size={18} /></span>{g.label}</h2>
          <ul>
            {g.id === 'sorting' && !wanted.length ? (
              <li><a className={clsx(styles.card, styles.cardRace)} href={href('race')} onClick={choose('race')}><span className={styles.cardPicture} aria-hidden="true">{['bubble', 'heap', 'merge', 'quick'].map((id) => <Picture key={id} id={id} a={SORTING[id]} />)}</span><strong>Compare all</strong><span>Seven at the same time</span></a></li>
            ) : null}
            {g.found.map(([id, a]) => (
              <li key={id}><a className={styles.card} href={href(id)} onClick={choose(id)}><span className={styles.cardPicture} aria-hidden="true"><Picture id={id} a={a} /></span><strong>{a.name}</strong></a></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
