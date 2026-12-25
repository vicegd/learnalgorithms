/**
 * /visualizer — algorithms of the course, step by step. The steps are recorded
 * by src/practice/sorting.js (also used by /practice) and src/visual/, and drawn
 * by src/components/Visualizer. Address: /visualizer?algorithm=insertion&data=5-2-9
 */
import React, {useEffect, useMemo, useState} from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {ALGORITHMS as SORTING} from '@site/src/practice/sorting';
import {GRAPHS, GRAPH_ALGORITHMS, randomGraph} from '@site/src/visual/graphs';
import {MAX_WORD, TABLE_ALGORITHMS, readCoins, readKnapsack, readWords} from '@site/src/visual/tables';
import {SIZES, queens} from '@site/src/visual/queens';
import {MAX_PATTERN, MAX_TEXT, TEXT_ALGORITHMS, readText} from '@site/src/visual/text';
import {MAX_KEYS, START_KEYS, bTree, readKeys} from '@site/src/visual/btree';
import Player from '@site/src/components/Visualizer/Player';
import {Bars, BoardView, GraphView, Legend, TableView, TextView, TreeView} from '@site/src/components/Visualizer/Views';
import styles from '@site/src/components/Visualizer/styles.module.css';

const QUEENS = {queens: {name: 'N-queens', idea: 'Places a queen in each column. If there is no safe row, goes back and moves the previous one.', lesson: '/concepts/backtracking/classic-problems#n-queens'}};
const TREES = {btree: {name: 'B-tree', idea: `Each node has up to ${MAX_KEYS} keys. When there is one too many, it splits, and the key in the middle goes up.`, lesson: '/concepts/advanced-data-structures/b-trees-and-indexes#growing-from-the-root'}};
const GROUPS = [
  {id: 'sorting', label: 'Sorting', list: SORTING},
  {id: 'graphs', label: 'Graphs', list: GRAPH_ALGORITHMS},
  {id: 'tables', label: 'Dynamic programming', list: TABLE_ALGORITHMS},
  {id: 'board', label: 'Backtracking', list: QUEENS},
  {id: 'text', label: 'Text', list: TEXT_ALGORITHMS},
  {id: 'trees', label: 'B-trees', list: TREES},
];
const groupOf = (name) => GROUPS.find((g) => Object.hasOwn(g.list, name));

function Tips({children, topic}) {
  return (
    <section className={styles.card}>
      <h2>Try this</h2>
      <ul>{children}<li>Then check yourself with the <Link to={`/practice?topic=${topic}`}>questions of this topic</Link>.</li></ul>
      <p className={styles.muted}>Shortcuts: <kbd>←</kbd> and <kbd>→</kbd> move one step, and <kbd>Space</kbd> plays and pauses.</p>
    </section>
  );
}

const Heading = ({algorithm}) => <p className={styles.idea}>{algorithm.idea} <Link to={algorithm.lesson}>Read the lesson →</Link></p>;

// -- Sorting --------------------------------------------------------------------

const MIN = 2;
const MAX = 20;
const START = [14, 5, 11, 3, 18, 9, 7, 16, 2, 12];
const random = (n) => {
  const pool = Array.from({length: 20}, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
};
const KINDS = {
  random: ['Random', random],
  sorted: ['Already sorted', (n) => random(n).sort((a, b) => a - b)],
  reversed: ['In reverse', (n) => random(n).sort((a, b) => b - a)],
  almost: ['Almost sorted', (n) => { const a = random(n).sort((x, y) => x - y); if (n > 3) { const i = Math.floor(Math.random() * (n - 2)); [a[i], a[i + 2]] = [a[i + 2], a[i]]; } return a; }],
  repeated: ['With repetitions', (n) => Array.from({length: n}, () => 1 + Math.floor(Math.random() * 5) * 3)],
};

/** Numbers separated by spaces, commas or hyphens → the array, or null if it is not valid. */
function readData(text) {
  const parts = String(text || '').trim().split(/[\s,;-]+/).filter(Boolean);
  if (parts.length < MIN || parts.length > MAX || !parts.every((p) => /^\d{1,2}$/.test(p))) return null;
  return parts.map(Number);
}

function SortingPanel({name, initial}) {
  const [data, setData] = useState(readData(initial) || START);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const algorithm = SORTING[name];
  const frames = useMemo(() => algorithm.run(data), [algorithm, data]);
  const max = Math.max(1, ...data);
  const start = (next) => { setData(next); setError(''); };
  const jump = name === 'quick' ? null : {label: {merge: 'Next merge', shell: 'Next gap'}[name] || 'Next pass', find: (f) => f.pass !== undefined || f.merged};
  return (
    <>
      <section className={styles.card} aria-label={algorithm.name}>
        <Heading algorithm={algorithm} />
        <Player frames={frames} jump={jump} counters={[['Comparisons', 'comparisons'], ['Writes in the array', 'writes']]}>{(frame) => <Bars frame={frame} max={max} />}</Player>
        <Legend items={[['compare', 'being compared'], ['swap', 'just exchanged'], ['key', {quick: 'pivot', selection: 'smallest so far', heap: 'parent'}[name] || 'current element'], ['sorted', 'in its final place']]} />
      </section>
      <section className={styles.card} aria-label="Data">
        <h2>The data</h2>
        <div className={styles.kinds}>
          {Object.entries(KINDS).map(([id, [label, make]]) => <button key={id} type="button" className="button button--secondary button--sm" onClick={() => start(make(data.length))}>{label}</button>)}
        </div>
        <label className={styles.size}>Elements: <strong>{data.length}</strong>
          <input type="range" min="4" max={MAX} value={Math.max(4, data.length)} onChange={(e) => start(random(Number(e.target.value)))} />
        </label>
        <form className={styles.own} onSubmit={(e) => { e.preventDefault(); const d = readData(text); if (d) start(d); else setError(`Write between ${MIN} and ${MAX} whole numbers from 0 to 99.`); }}>
          <label><span>Your own numbers</span><input type="text" value={text} placeholder="4 7 1 3 9" onChange={(e) => { setText(e.target.value); setError(''); }} /></label>
          <button type="submit" className="button button--secondary">Use them</button>
        </form>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
      </section>
      <Tips topic="sorting">
        <li>With the array <strong>already sorted</strong>, compare the comparisons of Insertion Sort and of Selection Sort.</li>
        <li>With the array <strong>in reverse</strong>, compare the writes of Selection Sort and of Bubble Sort. An exchange counts as two writes.</li>
        <li>In Shellsort, look at how far the elements travel with the first gap.</li>
      </Tips>
    </>
  );
}

// -- Graphs -----------------------------------------------------------------------

const GRAPH_LEGEND = {
  bfs: [['key', 'being attended to'], ['swap', 'in the queue'], ['sorted', 'finished']],
  dfs: [['key', 'current call'], ['swap', 'call waiting'], ['sorted', 'finished']],
  topological: [['key', 'being done'], ['swap', 'ready'], ['sorted', 'done']],
  scc: [['key', 'being visited'], ['swap', 'call waiting'], ['sorted', 'finished']],
  dijkstra: [['key', 'chosen now'], ['swap', 'provisional distance'], ['sorted', 'final distance']],
  prim: [['key', 'just added'], ['sorted', 'in the tree']],
  kruskal: [['key', 'ends of the edge'], ['sorted', 'in some tree']],
};
const GRAPH_TIPS = {
  bfs: [<>Before each step, say which node will leave the queue.</>, <>Do the same graph with <strong>depth-first search</strong>: which one reaches the farthest node first?</>],
  dfs: [<>Start at another node: the order changes, and so does the longest chain of calls.</>, <>Do the same graph with <strong>breadth-first search</strong>, and compare the marked edges.</>],
  topological: [<>Look for the moments with several tasks in the queue: they could be done at the same time, or in another order.</>],
  scc: [<>In the first search, say which node will finish next.</>, <>In the second one, look at the arrows that enter each node: the search goes through them backwards.</>],
  dijkstra: [<>Before each step, say which node will be chosen: the smallest number that is not final yet.</>, <>Look for a node whose distance goes down twice.</>],
  prim: [<>Start at another node: the edges are chosen in another order, but the cost is the same.</>, <>Do the same graph with <strong>Kruskal</strong>, and compare the order.</>],
  kruskal: [<>Before each step, say if the edge will be accepted or rejected.</>, <>Do the same graph with <strong>Prim</strong>: the total is the same.</>],
};

function GraphPanel({name, custom, setCustom}) {
  const algorithm = GRAPH_ALGORITHMS[name];
  const kind = `${algorithm.directed ? 'd' : 'u'}${algorithm.weighted ? 'w' : ''}${algorithm.cycles ? 'c' : ''}`;
  const graph = custom[kind] || GRAPHS[algorithm.graph];
  const [start, setStart] = useState(0);
  const from = Math.min(start, graph.nodes.length - 1);
  const frames = useMemo(() => algorithm.run(graph, algorithm.start ? from : 0), [algorithm, graph, from]);
  return (
    <>
      <section className={styles.card} aria-label={algorithm.name}>
        <Heading algorithm={algorithm} />
        <Player frames={frames}>{(frame) => <GraphView graph={graph} frame={frame} />}</Player>
        <Legend items={GRAPH_LEGEND[name]} />
      </section>
      <section className={styles.card} aria-label="Data">
        <h2>The graph</h2>
        <div className={styles.kinds}>
          <button type="button" className="button button--secondary button--sm" onClick={() => { setCustom({...custom, [kind]: randomGraph(algorithm)}); setStart(0); }}>Another graph</button>
          <button type="button" className="button button--secondary button--sm" disabled={!custom[kind]} onClick={() => { setCustom({...custom, [kind]: null}); setStart(0); }}>The one of the lesson</button>
          {algorithm.start ? (
            <label>Start at{' '}
              <select className={styles.select} value={from} onChange={(e) => setStart(Number(e.target.value))}>{graph.nodes.map((n, i) => <option key={i} value={i}>{n.label}</option>)}</select>
            </label>
          ) : null}
        </div>
        <p className={styles.muted}>When there are several options, the algorithm takes the first node in order.</p>
      </section>
      <Tips topic={name === 'scc' ? 'further' : ['bfs', 'dfs', 'topological'].includes(name) ? 'basics' : 'greedy'}>{GRAPH_TIPS[name].map((t, i) => <li key={i}>{t}</li>)}</Tips>
    </>
  );
}

// -- Dynamic programming --------------------------------------------------------------

const FIELDS = {
  knapsack: {names: ['Weights', 'Values', 'Capacity'], show: (d) => [d.weights.join(' '), d.values.join(' '), d.capacity], read: readKnapsack, error: 'Write up to 5 weights, a value for each one, and a capacity from 1 to 15.'},
  change: {names: ['Coins', 'Amount'], show: (d) => [d.coins.join(' '), d.amount], read: readCoins, error: 'Write up to 5 coins, and an amount from 1 to 15. The coin of 1 is always included, so that every amount can be paid.'},
  lcs: {names: ['First word', 'Second word'], show: (d) => [d.a, d.b], read: readWords, error: `Write two words of up to ${MAX_WORD} letters.`},
  edit: {names: ['First word', 'Second word'], show: (d) => [d.a, d.b], read: readWords, error: `Write two words of up to ${MAX_WORD} letters.`},
};
const TABLE_TIPS = {
  knapsack: [<>Before each step, look at the two blue cells and say the result.</>, <>In the walk back, an object is taken when its value is <strong>different</strong> from the one above.</>],
  change: [<>Try the coins 1 3 4 and the amount 6: always taking the largest coin gives 3 coins. How many does the table need?</>, <>Compare it with the knapsack: here, one of the two cells is in the <strong>same row</strong>.</>],
  lcs: [<>The number grows only in the diagonals of equal letters.</>, <>Try two words with the same letters in the opposite order, such as STOP and POTS.</>],
  edit: [<>Try your name and a friend’s.</>, <>Along a diagonal, a number that does not change is a letter that is kept.</>],
};

/** Address: ?data=SUN-SNOW, or 3.4.5-5.6.7-8 (weights, values and capacity). */
const readFields = (fields, text) => (text ? fields.read(...text.split('-').map((x) => x.replaceAll('.', ' '))) : null);

function TablePanel({name, initial}) {
  const algorithm = TABLE_ALGORITHMS[name];
  const fields = FIELDS[name];
  const [data, setData] = useState(() => readFields(fields, initial) || algorithm.data);
  const [values, setValues] = useState(() => fields.show(data).map(String));
  const [error, setError] = useState('');
  const frames = useMemo(() => algorithm.run(data), [algorithm, data]);
  const submit = (e) => {
    e.preventDefault();
    const d = fields.read(...values);
    if (d) { setData(d); setValues(fields.show(d).map(String)); setError(''); } else setError(fields.error);
  };
  return (
    <>
      <section className={styles.card} aria-label={algorithm.name}>
        <Heading algorithm={algorithm} />
        <Player frames={frames} jump={{label: 'Walk back', find: (f) => f.path.length > 0}}>
          {(frame) => <TableView rows={algorithm.rows(data)} columns={algorithm.columns(data)} corner={algorithm.corner} frame={frame} />}
        </Player>
        <Legend items={[['key', 'current cell'], ['compare', 'cells it looks at'], ['sorted', 'the one it keeps, or the way back']]} />
      </section>
      <section className={styles.card} aria-label="Data">
        <h2>The data</h2>
        <form className={styles.fields} onSubmit={submit}>
          {fields.names.map((label, i) => (
            <label key={label}><span>{label}</span><input type="text" autoComplete="off" value={values[i]} onChange={(e) => { setValues(values.map((v, k) => (k === i ? e.target.value : v))); setError(''); }} /></label>
          ))}
          <button type="submit" className="button button--secondary">Use them</button>
        </form>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
      </section>
      <Tips topic="dp">{TABLE_TIPS[name].map((t, i) => <li key={i}>{t}</li>)}</Tips>
    </>
  );
}

// -- Backtracking -----------------------------------------------------------------------

function QueensPanel() {
  const [n, setN] = useState(4);
  const frames = useMemo(() => queens(n), [n]);
  return (
    <>
      <section className={styles.card} aria-label="N-queens">
        <Heading algorithm={QUEENS.queens} />
        <Player frames={frames} jump={{label: 'Next step back', find: (f) => f.back}} counters={[['Squares checked', 'checks'], ['Nodes of the tree', 'nodes'], ['Steps back', 'backs']]}>{(frame) => <BoardView n={n} frame={frame} />}</Player>
        <p className={styles.muted}>In red, the squares of the next column that are attacked.</p>
      </section>
      <section className={styles.card} aria-label="Data">
        <h2>The board</h2>
        <div className={styles.kinds}>{SIZES.map((s) => <button key={s} type="button" className={clsx('button button--sm', s === n ? 'button--primary' : 'button--secondary')} aria-pressed={s === n} onClick={() => setN(s)}>{s} × {s}</button>)}</div>
        <p className={styles.muted}>Columns and rows are numbered from 0, as in the lesson, and it stops at the first solution.</p>
      </section>
      <Tips topic="backtracking">
        <li>With 4 queens, find the two moments when a whole column is attacked.</li>
        <li>With 3 there is no solution. How many nodes does it take to be sure?</li>
        <li>6 queens need more steps back than 7. A larger board is not always harder.</li>
      </Tips>
    </>
  );
}

// -- Text -------------------------------------------------------------------------------------

function TextPanel({name, data, setData}) {
  const algorithm = TEXT_ALGORITHMS[name];
  const [values, setValues] = useState([data.text, data.pattern]);
  const [error, setError] = useState('');
  const frames = useMemo(() => algorithm.run(data), [algorithm, data]);
  const use = (d) => { setData(d); setValues([d.text, d.pattern]); setError(''); };
  const submit = (e) => {
    e.preventDefault();
    const d = readText(...values);
    if (d) use(d); else setError(`Write a text of up to ${MAX_TEXT} letters or digits, and a pattern of up to ${MAX_PATTERN}, not longer than the text.`);
  };
  return (
    <>
      <section className={styles.card} aria-label={algorithm.name}>
        <Heading algorithm={algorithm} />
        <Player frames={frames} jump={{label: 'Next move', find: (f) => f.at === undefined}} counters={[['Comparisons', 'comparisons']]}>{(frame) => <TextView data={data} frame={frame} />}</Player>
        <Legend items={[['sorted', 'matches'], ['wrong', 'does not match'], ...(name === 'kmp' ? [['compare', 'known: not compared again']] : [])]} />
      </section>
      <section className={styles.card} aria-label="Data">
        <h2>The data</h2>
        <form className={styles.fields} onSubmit={submit}>
          {['Text', 'Pattern'].map((label, i) => (
            <label key={label}><span>{label}</span><input type="text" autoComplete="off" autoCapitalize="none" value={values[i]} onChange={(e) => { setValues(values.map((v, k) => (k === i ? e.target.value : v))); setError(''); }} /></label>
          ))}
          <button type="submit" className="button button--secondary">Use them</button>
        </form>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.kinds} style={{marginTop: '0.8rem'}}>
          <button type="button" className="button button--secondary button--sm" onClick={() => use({text: 'aaaaaaaaaaaaaaab', pattern: 'aaaaaab'})}>The worst case</button>
          <button type="button" className="button button--secondary button--sm" onClick={() => use({text: 'thequickbrownfox', pattern: 'fox'})}>Normal text</button>
          <button type="button" className="button button--secondary button--sm" onClick={() => use(algorithm.data)}>The example of the lesson</button>
        </div>
      </section>
      <Tips topic={name === 'kmp' ? 'further' : 'brute'}>
        <li>Compare the total of comparisons of the two algorithms with the <strong>worst case</strong>, and then with the normal text.</li>
        <li>In Knuth–Morris–Pratt, look at the position of the text: it never goes back.</li>
      </Tips>
    </>
  );
}

// -- B-trees ------------------------------------------------------------------------------------

function TreePanel({initial}) {
  const [data, setData] = useState(readKeys(initial) || START_KEYS);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const frames = useMemo(() => bTree(data), [data]);
  const use = (d) => { setData(d); setError(''); };
  return (
    <>
      <section className={styles.card} aria-label="B-tree">
        <Heading algorithm={TREES.btree} />
        <Player frames={frames} jump={{label: 'Next split', find: (f) => f.split}}>{(frame) => <TreeView frame={frame} />}</Player>
        <Legend items={[['key', 'where we are'], ['sorted', 'new key'], ['wrong', 'one key too many'], ['compare', 'the two halves']]} />
      </section>
      <section className={styles.card} aria-label="Data">
        <h2>The keys</h2>
        <div className={styles.kinds}>
          <button type="button" className="button button--secondary button--sm" onClick={() => use(Array.from({length: 20}, (_, i) => i + 1))}>From 1 to 20, in order</button>
          <button type="button" className="button button--secondary button--sm" onClick={() => use(random(20))}>From 1 to 20, at random</button>
          <button type="button" className="button button--secondary button--sm" onClick={() => use(START_KEYS)}>The first ones</button>
        </div>
        <form className={styles.own} onSubmit={(e) => { e.preventDefault(); const d = readKeys(text); if (d) use(d); else setError('Write up to 24 whole numbers from 0 to 99.'); }}>
          <label><span>Your own keys</span><input type="text" value={text} placeholder="40 7 12 55 31" onChange={(e) => { setText(e.target.value); setError(''); }} /></label>
          <button type="submit" className="button button--secondary">Use them</button>
        </form>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
      </section>
      <Tips topic="advanced">
        <li>Before each split, say which key will go up.</li>
        <li>Look for the moment when the tree becomes one level taller: it is always at the root.</li>
        <li>With the keys <strong>in order</strong>, look at how full the leaves on the left are.</li>
      </Tips>
    </>
  );
}

// -- Page ------------------------------------------------------------------------------------

export default function VisualizerPage() {
  const [name, setName] = useState('insertion');
  const [initial, setInitial] = useState(null);
  const [custom, setCustom] = useState({}); // random graphs, shared by the algorithms of the same kind
  const [search, setSearch] = useState(TEXT_ALGORITHMS.kmp.data); // the same text for both algorithms
  const group = groupOf(name);

  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search);
      if (groupOf(params.get('algorithm'))) setName(params.get('algorithm'));
      setInitial(params.get('data'));
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  const choose = (id) => {
    setName(id);
    if (groupOf(id) !== group || group.id !== 'sorting') setInitial(null);
    window.history.replaceState(null, '', `/visualizer?algorithm=${id}`);
  };

  return (
    <Layout title="Visualizer" description="See the algorithms of the course step by step, forwards and backwards, with your own data: sorting, breadth-first and depth-first search, Dijkstra, Prim, Kruskal, dynamic programming tables, n-queens, searching in text and B-trees.">
      <main className={styles.main}>
        <h1>Visualizer</h1>
        <p className={styles.intro}>The algorithms of the course, step by step, with the example of the lesson or with your own data. Before each step, try to say what will happen.</p>
        <div className={styles.groups} role="group" aria-label="Kind of algorithm">
          {GROUPS.map((g) => <button key={g.id} type="button" className={clsx(g === group && styles.groupOn)} aria-pressed={g === group} onClick={() => { if (g !== group) choose(Object.keys(g.list)[0]); }}>{g.label}</button>)}
        </div>
        {Object.keys(group.list).length > 1 ? (
          <div className={styles.pills} role="group" aria-label="Algorithm">
            {Object.entries(group.list).map(([id, a]) => <button key={id} type="button" className={clsx(styles.pill, id === name && styles.pillOn)} aria-pressed={id === name} onClick={() => choose(id)}>{a.name}</button>)}
          </div>
        ) : null}
        {group.id === 'sorting' ? <SortingPanel key={initial || ''} name={name} initial={initial} /> : null}
        {group.id === 'graphs' ? <GraphPanel key={GRAPH_ALGORITHMS[name].graph} name={name} custom={custom} setCustom={setCustom} /> : null}
        {group.id === 'tables' ? <TablePanel key={`${name} ${initial || ''}`} name={name} initial={initial} /> : null}
        {group.id === 'board' ? <QueensPanel /> : null}
        {group.id === 'text' ? <TextPanel name={name} data={search} setData={setSearch} /> : null}
        {group.id === 'trees' ? <TreePanel key={initial || ''} initial={initial} /> : null}
      </main>
    </Layout>
  );
}
