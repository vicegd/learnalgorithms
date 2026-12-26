/** The start of /visualizer: every algorithm, with a moment of its picture. */
import React from 'react';
import {ALGORITHMS as SORTING} from '@site/src/practice/sorting';
import {GRAPHS} from '@site/src/visual/graphs';
import {START} from '@site/src/visual/data';
import {START_KEYS, bTree} from '@site/src/visual/btree';
import {queens} from '@site/src/visual/queens';
import {identities} from '@site/src/visual/steps';
import {Bars, BoardView, GraphView, TableView, TextView, TreeView} from './Views';
import styles from './styles.module.css';

const MOMENT = {merge: 0.93, shell: 0.42, heap: 0.62, naive: 0.4};
const SMALL = {lcs: {a: 'TREES', b: 'TIMES'}, edit: {a: 'HOUSE', b: 'MOUSE'}, change: {coins: [1, 4, 5], amount: 10}};
const some = (frames, k) => frames[Math.floor((frames.length - 1) * k)];

function Picture({group, id, a}) {
  if (group === 'sorting') { const frames = a.run(START); const i = Math.floor((frames.length - 1) * (MOMENT[id] || 0.55)); return <Bars frame={frames[i]} ids={identities(frames)[i]} max={18} mini />; }
  if (group === 'graphs') return <GraphView graph={GRAPHS[a.graph]} frame={some(a.run(GRAPHS[a.graph], 0), 0.6)} mini />;
  if (group === 'tables') { const d = SMALL[id] || a.data; return <TableView rows={a.rows(d).map((r) => String(r).replace('up to ', '').split(' ')[0])} columns={a.columns(d)} corner="" frame={some(a.run(d), 0.62)} mini />; }
  if (group === 'board') return <BoardView n={6} frame={queens(6).find((f) => f.queens.length === 5 && f.placed)} />;
  if (group === 'text') return <TextView data={a.data} frame={some(a.run(a.data), MOMENT[id] || 0.6)} mini />;
  return <TreeView frame={bTree(START_KEYS).at(-1)} mini />;
}

export default function Gallery({groups, choose, href}) {
  const size = (g) => Object.keys(g.list).length;
  const section = (g) => (
    <section key={g.id} aria-labelledby={`g-${g.id}`} style={{'--n': size(g)}}>
      <h2 id={`g-${g.id}`}>{g.label}</h2>
      <ul>
        {g.id === 'sorting' ? (
          <li><a className={`${styles.card} ${styles.cardRace}`} href={href('race')} onClick={choose('race')}><span className={styles.cardPicture} aria-hidden="true">{['bubble', 'heap', 'merge', 'quick'].map((id) => <Picture key={id} group="sorting" id={id} a={SORTING[id]} />)}</span><strong>Compare all</strong><span>The seven at the same time</span></a></li>
        ) : null}
        {Object.entries(g.list).map(([id, a]) => (
          <li key={id}><a className={styles.card} href={href(id)} onClick={choose(id)}><span className={styles.cardPicture} aria-hidden="true"><Picture group={g.id} id={id} a={a} /></span><strong>{a.name}</strong></a></li>
        ))}
      </ul>
    </section>
  );
  return (
    <div className={styles.gallery}>
      <header>
        <h1>Visualizer</h1>
        <p>The algorithms of the course, step by step, next to their code. With your own data, forwards and backwards.</p>
      </header>
      {groups.filter((g) => size(g) > 3).map(section)}
      <div className={styles.row}>{groups.filter((g) => size(g) <= 3).map(section)}</div>
    </div>
  );
}
