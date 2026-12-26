/** The data, the questions and the picture of each group of algorithms. */
import React, {useMemo, useState} from 'react';
import {ALGORITHMS as SORTING} from '@site/src/practice/sorting';
import {GRAPHS, GRAPH_ALGORITHMS, randomGraph} from '@site/src/visual/graphs';
import {MAX_WORD, TABLE_ALGORITHMS, readCoins, readKnapsack, readWords} from '@site/src/visual/tables';
import {SIZES, queens} from '@site/src/visual/queens';
import {MAX_PATTERN, MAX_TEXT, TEXT_ALGORITHMS, readText} from '@site/src/visual/text';
import {MAX_KEYS, START_KEYS, bTree, readKeys} from '@site/src/visual/btree';
import {KINDS, MAX, MAX_NODES, MIN, START, nextLabel, packGraph, random, readData} from '@site/src/visual/data';
import Workspace from './Workspace';
import {Form, Kinds} from './Form';
import {GridView} from './MoreViews';
import {useIdentities} from './usePlayer';
import {Bars, BoardView, GraphView, HeapTree, Lists, TableView, TextView, TreeView} from './Views';
import styles from './styles.module.css';

export const QUEENS = {queens: {name: 'N-queens', idea: 'Places a queen in each column. If there is no safe row, goes back and moves the previous one.', lesson: '/concepts/backtracking/classic-problems#n-queens'}};
export const TREES = {btree: {name: 'B-tree', idea: `Each node has up to ${MAX_KEYS} keys. When there is one too many, it splits, and the key in the middle goes up.`, lesson: '/concepts/advanced-data-structures/b-trees-and-indexes#growing-from-the-root'}};

// -- Sorting --------------------------------------------------------------------

const SORT_TIPS = {
  bubble: [<>With the array <strong>sorted</strong>, a single pass is enough. Why?</>, <>With the array <strong>in reverse</strong>, look at the counter of writes.</>],
  insertion: [<>With the array <strong>almost sorted</strong>, look at how few comparisons it needs.</>, <>Put the smallest element at the end: how many elements move?</>],
  selection: [<>Change the kind of data: does the number of comparisons change?</>, <>Compare its writes with those of Bubble Sort, with the same data.</>],
  shell: [<>Look at how far the elements travel with the first gap.</>, <>When the gap is 1, count how many elements still move.</>],
  heap: [<>Follow the tree and the array at the same time: the children of position i are in 2i + 1 and 2i + 2.</>, <>Where is the second largest element when the heap is built?</>],
  merge: [<>Before each merge, say how many comparisons it will need, at least and at most.</>, <>Look at the bars after each merge: the sorted pieces double.</>],
  quick: [<>With the array <strong>sorted</strong>, the median of three chooses the best pivot. Where does it cut?</>, <>Look at where i and j stop, and at what happens when they cross.</>],
};

export function SortingPanel({name, initial, initialStep}) {
  const [data, setData] = useState(readData(initial) || START);
  const [kind, setKind] = useState(null);
  const algorithm = SORTING[name];
  const frames = useMemo(() => algorithm.run(data), [algorithm, data]);
  const ids = useIdentities(frames);
  const max = Math.max(1, ...data);
  const make = (k, n = data.length) => { setKind(k); setData(KINDS[k][1](n)); };
  return (
    <Workspace key={name} id={name} algorithm={algorithm} frames={frames} initialStep={initialStep} topic="sorting" tips={SORT_TIPS[name]}
      share={() => ({data: data.join('-')})}
      jump={name === 'quick' ? {label: 'Next part', find: (f) => f.line === 'call'} : {label: {merge: 'Next merge', shell: 'Next gap'}[name] || 'Next pass', find: (f) => f.pass !== undefined || f.merged}}
      counters={[['Comparisons', 'comparisons'], ['Writes in the array', 'writes']]}
      view={(frame, {index}) => <>{name === 'heap' ? <HeapTree frame={frame} ids={ids[index]} /> : null}<Bars frame={frame} ids={ids[index]} max={max} pointed={name !== 'merge'} /></>}
      legend={[['compare', 'compared'], ['swap', 'exchanged'], ['key', {quick: 'pivot', selection: 'smallest so far', heap: 'parent', merge: 'just placed'}[name] || 'key'], ['sorted', 'in its final place']]}
      data={(
        <>
          <Kinds label="Kind of data" items={Object.entries(KINDS).map(([k, [label]]) => [label, () => make(k), {on: k === kind}])} />
          <label className={styles.size}><span>Elements <b>{data.length}</b></span><input type="range" min="4" max={MAX} value={Math.max(4, data.length)} onChange={(e) => make(kind || 'random', Number(e.target.value))} /></label>
          <Form fields={[['Your numbers', '4 7 1 3 9', 15]]} start={['']} read={([t]) => readData(t)} use={(d) => { setKind(null); setData(d); }} error={`Write between ${MIN} and ${MAX} whole numbers from 0 to 99.`} />
        </>
      )} />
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
  coloring: [['key', 'being painted']],
  flow: [['key', 'on the path'], ['sorted', 'the two ends, or their side']],
  bellman: [['key', 'has just improved'], ['swap', 'provisional distance'], ['sorted', 'final distance']],
  floyd: [['key', 'allowed in the middle'], ['compare', 'the two cells that it adds up'], ['sorted', 'improves'], ['wrong', 'does not improve']],
};
const GRAPH_TIPS = {
  bfs: [<>Turn on <strong>Predict</strong>, and choose the node that leaves the queue.</>, <>Do the same graph with <strong>depth-first search</strong>: which one reaches the farthest node first?</>],
  dfs: [<>Start at another node: the order changes, and so does the longest chain of calls.</>, <>Do the same graph with <strong>breadth-first search</strong>, and compare the marked edges.</>],
  topological: [<>Look for the moments with several tasks in the queue: they could be done at the same time, or in another order.</>, <>Edit the graph and make a cycle. What happens?</>],
  scc: [<>In the first search, say which node will finish next.</>, <>In the second one, look at the arrows that enter each node: the search goes through them backwards.</>],
  dijkstra: [<>Turn on <strong>Predict</strong>: the next one is always the smallest number that is not final.</>, <>Look for a node whose distance goes down twice.</>],
  prim: [<>Start at another node: the edges are chosen in another order, but the cost is the same.</>, <>Do the same graph with <strong>Kruskal</strong>, and compare the order.</>],
  kruskal: [<>Before each step, say if the edge will be accepted or rejected.</>, <>Do the same graph with <strong>Prim</strong>: the total is the same.</>],
  coloring: [<>With 5 nodes in a ring, two colors are not enough. And with 6? Edit the graph.</>, <>Join all the nodes with each other, with 4 nodes: what does it say?</>],
  flow: [<>Turn on <strong>Predict</strong>: each path sends what fits through its narrowest edge.</>, <>At the end, add up what fits in the marked edges: it is the <strong>minimum cut</strong>.</>],
  bellman: [<>The edges are in a bad order on purpose. In which round does each node get its final distance?</>, <>Edit the graph, and make a negative cycle: join E with A, with weight −20.</>, <>Why is Dijkstra wrong with this graph?</>],
  floyd: [<>Turn on <strong>Predict</strong>: each cell needs only one addition and one comparison.</>, <>When a node is allowed, its own row and column do not change. Why?</>],
};
export const kindOf = (a) => `${a.directed ? 'd' : 'u'}${a.weighted ? 'w' : ''}${a.cycles ? 'c' : ''}${a.negative ? 'n' : ''}${a.own ? a.graph : ''}`;

/** Draw a graph: add nodes, move them, join them, and change or delete what is selected. */
function GraphEditor({graph, algorithm, change, close}) {
  const [selected, setSelected] = useState(null); // {node} or {edge}
  const {nodes, edges} = graph;
  const blank = {nodes: nodes.map(() => ''), edges: edges.map(() => ''), notes: nodes.map(() => '')};
  const node = (i) => {
    const from = selected?.node;
    if (from === undefined) { setSelected({node: i}); return; }
    if (from === i) { setSelected(null); return; }
    const there = edges.findIndex(([u, v]) => (u === from && v === i) || (u === i && v === from));
    if (there !== -1) { setSelected({edge: there}); return; }
    change({...graph, edges: [...edges, algorithm.weighted ? [from, i, 1 + Math.floor(Math.random() * 9)] : [from, i]]});
    setSelected(algorithm.weighted ? {edge: edges.length} : null);
  };
  const add = (x, y) => {
    if (selected) { setSelected(null); return; }
    if (nodes.length < MAX_NODES) change({...graph, nodes: [...nodes, {label: nextLabel(nodes), x, y}]});
  };
  const remove = () => {
    if (selected.edge !== undefined) change({...graph, edges: edges.filter((_, i) => i !== selected.edge)});
    else {
      const gone = selected.node;
      change({...graph, nodes: nodes.filter((_, i) => i !== gone), edges: edges.filter(([u, v]) => u !== gone && v !== gone).map(([u, v, ...w]) => [u - (u > gone), v - (v > gone), ...w])});
    }
    setSelected(null);
  };
  const setEdge = (e) => change({...graph, edges: edges.map((x, i) => (i === selected.edge ? e : x))});
  const edge = selected?.edge === undefined ? null : edges[selected.edge];
  return (
    <>
      <GraphView graph={graph} frame={blank} onMove={(i, x, y) => change({...graph, nodes: nodes.map((n, k) => (k === i ? {...n, x, y} : n))})} edit={{add, node, edge: (i) => setSelected({edge: i}), selected}} />
      <div className={styles.editor}>
        {edge ? (
          <>
            <strong>{nodes[edge[0]].label} {algorithm.directed ? '→' : '–'} {nodes[edge[1]].label}</strong>
            {algorithm.weighted ? <label>{algorithm.own ? 'Capacity' : 'Weight'} <input key={selected.edge} type="number" min={algorithm.negative ? -99 : 1} max="99" defaultValue={edge[2]} onChange={(e) => { const w = Math.round(Number(e.target.value)); if (e.target.value !== '' && w >= (algorithm.negative ? -99 : 1) && w <= 99) setEdge([edge[0], edge[1], w]); }} /></label> : null}
            {algorithm.directed ? <button type="button" onClick={() => setEdge([edge[1], edge[0], ...edge.slice(2)])}>Turn round</button> : null}
            <button type="button" onClick={remove}>Delete the edge</button>
          </>
        ) : selected ? (
          <><strong>Node {nodes[selected.node].label}</strong> <span>Choose another node to join them.</span> <button type="button" onClick={remove} disabled={nodes.length <= 2}>Delete the node</button></>
        ) : (
          <span>Press an empty place to add a node{nodes.length >= MAX_NODES ? ` (${MAX_NODES} at most)` : ''}, two nodes to join them, or an edge to change it. Drag the nodes to move them.</span>
        )}
        <button type="button" className={styles.apply} onClick={close}>Done</button>
      </div>
    </>
  );
}

export function GraphPanel({name, custom, setCustom, initialStart, initialStep}) {
  const algorithm = GRAPH_ALGORITHMS[name];
  const kind = kindOf(algorithm);
  const graph = custom[kind] || GRAPHS[algorithm.graph];
  const [start, setStart] = useState(initialStart || 0);
  const [editing, setEditing] = useState(false);
  const from = Math.min(start, graph.nodes.length - 1);
  // moving a node does not change the steps
  const shape = JSON.stringify([graph.nodes.map((n) => n.label), graph.edges]);
  const frames = useMemo(() => algorithm.run(graph, algorithm.start ? from : 0), [algorithm, shape, from]); // eslint-disable-line react-hooks/exhaustive-deps
  const change = (g) => setCustom({...custom, [kind]: g});
  const move = (i, x, y) => change({...graph, nodes: graph.nodes.map((n, k) => (k === i ? {...n, x, y} : n))});
  return (
    <Workspace key={name} id={name} algorithm={algorithm} frames={frames} initialStep={initialStep} tips={GRAPH_TIPS[name]} legend={GRAPH_LEGEND[name]}
      topic={['scc', 'flow'].includes(name) ? 'further' : name === 'coloring' ? 'backtracking' : ['bellman', 'floyd'].includes(name) ? 'dp' : ['bfs', 'dfs', 'topological'].includes(name) ? 'basics' : 'greedy'}
      share={() => ({...(custom[kind] ? {graph: packGraph(graph)} : {}), ...(algorithm.start && from ? {start: from} : {})})}
      view={(frame, {ask, onNode}) => {
        const picture = <GraphView graph={graph} frame={frame} ask={ask} onNode={onNode} onMove={move} />;
        const names = graph.nodes.map((n) => n.label);
        return frame.grid ? <div className={styles.sideBySide}>{picture}<GridView grid={frame.grid} rows={names} columns={names} corner="From \ to" /></div> : picture;
      }}
      jump={{bellman: {label: 'Next round', find: (f) => f.round}, floyd: {label: 'Next node allowed', find: (f) => f.round}, flow: {label: 'Next path', find: (f) => f.path}, coloring: {label: 'Next step back', find: (f) => f.back}}[name]}
      counters={{flow: [['Flow', 'total']], coloring: [['Colors tried', 'tried'], ['Steps back', 'backs']]}[name]}
      below={['floyd', 'flow', 'coloring'].includes(name) ? undefined : (frame) => <Lists lists={frame.lists} />}
      editor={editing ? <GraphEditor graph={graph} algorithm={algorithm} change={change} close={() => setEditing(false)} /> : null}
      data={(
        <>
          <Kinds label="Graph" items={[
            ['From the lesson', () => { change(null); setStart(0); setEditing(false); }, {on: !custom[kind]}],
            ['Another graph', () => { change(randomGraph(algorithm)); setStart(0); setEditing(false); }, {icon: 'dice'}],
            [editing ? 'Editing' : 'Edit it', () => setEditing(!editing), {icon: 'edit', on: editing}],
          ]} />
          {algorithm.start ? <label className={styles.pick}><span>Start at</span><select value={from} onChange={(e) => setStart(Number(e.target.value))}>{graph.nodes.map((n, i) => <option key={i} value={i}>{n.label}</option>)}</select></label> : null}
          {name === 'flow' ? <span className={styles.muted}>From the first node to the last one.</span> : ['bellman', 'floyd', 'coloring'].includes(name) ? null : <span className={styles.muted}>With several options, it takes the first node in order.</span>}
        </>
      )} />
  );
}

// -- Dynamic programming --------------------------------------------------------------

const words = {fields: [['First word', '', 10], ['Second word', '', 10]], show: (d) => [d.a, d.b], read: readWords, error: `Write two words of up to ${MAX_WORD} letters.`, pack: (d) => `${d.a}-${d.b}`};
const FIELDS = {
  knapsack: {fields: [['Weights', '', 10], ['Values', '', 10], ['Capacity', '', 4]], show: (d) => [d.weights.join(' '), d.values.join(' '), d.capacity], read: readKnapsack, error: 'Write up to 5 weights, a value for each one, and a capacity from 1 to 15.', pack: (d) => `${d.weights.join('.')}-${d.values.join('.')}-${d.capacity}`},
  change: {fields: [['Coins', '', 10], ['Amount', '', 4]], show: (d) => [d.coins.join(' '), d.amount], read: readCoins, error: 'Write up to 5 coins, and an amount from 1 to 15. The coin of 1 is always included, so that every amount can be paid.', pack: (d) => `${d.coins.join('.')}-${d.amount}`},
  lcs: words,
  edit: words,
};
const TABLE_TIPS = {
  knapsack: [<>Turn on <strong>Predict</strong>, and fill the cells yourself: the two blue cells are enough.</>, <>In the walk back, an object is taken when its value is <strong>different</strong> from the one above.</>],
  change: [<>Try the coins 1 3 4 and the amount 6: always taking the largest coin gives 3 coins. How many does the table need?</>, <>Compare it with the knapsack: here, one of the two cells is in the <strong>same row</strong>.</>],
  lcs: [<>The number grows only in the diagonals of equal letters.</>, <>Try two words with the same letters in the opposite order, such as STOP and POTS.</>],
  edit: [<>Try your name and a friend’s.</>, <>Along a diagonal, a number that does not change is a letter that is kept.</>],
};

/** Address: ?data=SUN-SNOW, or 3.4.5-5.6.7-8 (weights, values and capacity). */
const readFields = (f, text) => (text ? f.read(...text.split('-').map((x) => x.replaceAll('.', ' '))) : null);

export function TablePanel({name, initial, initialStep}) {
  const algorithm = TABLE_ALGORITHMS[name];
  const f = FIELDS[name];
  const [data, setData] = useState(() => readFields(f, initial) || algorithm.data);
  const frames = useMemo(() => algorithm.run(data), [algorithm, data]);
  return (
    <Workspace id={name} algorithm={algorithm} frames={frames} initialStep={initialStep} topic="dp" tips={TABLE_TIPS[name]} share={() => ({data: f.pack(data)})}
      jump={{label: 'Next row', find: (x) => x.line === 'back' || (x.at && x.at[1] === (algorithm.words ? 1 : 0))}}
      view={(frame, {ask}) => <TableView rows={algorithm.rows(data)} columns={algorithm.columns(data)} corner={algorithm.corner} frame={frame} ask={ask} />}
      legend={[['key', 'current cell'], ['compare', 'cells it looks at'], ['sorted', 'the one it keeps, or the way back']]}
      data={<Form key={f.pack(data)} fields={f.fields} start={f.show(data).map(String)} read={(v) => f.read(...v)} use={setData} error={f.error} />} />
  );
}

// -- Backtracking -----------------------------------------------------------------------

export function QueensPanel({initial, initialStep}) {
  const [n, setN] = useState(SIZES.includes(Number(initial)) ? Number(initial) : 4);
  const frames = useMemo(() => queens(n), [n]);
  return (
    <Workspace id="queens" algorithm={QUEENS.queens} frames={frames} initialStep={initialStep} topic="backtracking" share={() => ({data: n})}
      jump={{label: 'Next step back', find: (f) => f.back}} counters={[['Squares checked', 'checks'], ['Nodes of the tree', 'nodes'], ['Steps back', 'backs']]}
      view={(frame, {ask}) => <BoardView n={n} frame={frame} ask={ask} />}
      legend={[['wrong', 'squares of the next column that are attacked'], ['sorted', 'queen just placed']]}
      tips={[<>With 4 queens, find the two moments when a whole column is attacked.</>, <>With 3 there is no solution. How many nodes does it take to be sure?</>, <>6 queens need more steps back than 7. A larger board is not always harder.</>]}
      data={<><Kinds label="Size of the board" items={SIZES.map((s) => [`${s} × ${s}`, () => setN(s), {on: s === n}])} /><span className={styles.muted}>It stops at the first solution.</span></>} />
  );
}

// -- Text -------------------------------------------------------------------------------------

export function TextPanel({name, data, setData, initialStep}) {
  const algorithm = TEXT_ALGORITHMS[name];
  const frames = useMemo(() => algorithm.run(data), [algorithm, data]);
  return (
    <Workspace key={name} id={name} algorithm={algorithm} frames={frames} initialStep={initialStep} topic={name === 'kmp' ? 'further' : 'brute'} share={() => ({data: `${data.text}-${data.pattern}`})}
      jump={{label: 'Next move', find: (f) => f.line === 'move'}} counters={[['Comparisons', 'comparisons']]}
      view={(frame) => <TextView data={data} frame={frame} />}
      legend={[['sorted', 'matches'], ['wrong', 'does not match'], ...(name === 'kmp' ? [['compare', 'known: not compared again']] : [])]}
      tips={[<>Compare the comparisons of the two algorithms with the <strong>worst case</strong>, and then with normal text.</>, <>In Knuth–Morris–Pratt, look at the position of the text: it never goes back.</>]}
      data={(
        <>
          <Kinds label="Example" items={[
            ['From the lesson', () => setData(algorithm.data), {on: data.text === algorithm.data.text && data.pattern === algorithm.data.pattern}],
            ['Worst case', () => setData({text: 'aaaaaaaaaaaaaaab', pattern: 'aaaaaab'}), {on: data.pattern === 'aaaaaab'}],
            ['Normal text', () => setData({text: 'thequickbrownfox', pattern: 'fox'}), {on: data.pattern === 'fox'}],
          ]} />
          <Form key={`${data.text}-${data.pattern}`} fields={[['Text', '', 17], ['Pattern', '', 9]]} start={[data.text, data.pattern]} read={(v) => readText(...v)} use={setData} error={`Write a text of up to ${MAX_TEXT} letters or digits, and a pattern of up to ${MAX_PATTERN}, not longer than the text.`} />
        </>
      )} />
  );
}

// -- B-trees ------------------------------------------------------------------------------------

export function TreePanel({initial, initialStep}) {
  const [data, setData] = useState(readKeys(initial) || START_KEYS);
  const frames = useMemo(() => bTree(data), [data]);
  return (
    <Workspace id="btree" algorithm={TREES.btree} frames={frames} initialStep={initialStep} topic="advanced" share={() => ({data: data.join('-')})}
      jump={{label: 'Next split', find: (f) => f.split}} view={(frame) => <TreeView frame={frame} />}
      legend={[['key', 'where we are'], ['sorted', 'new key'], ['wrong', 'one key too many'], ['compare', 'the two halves']]}
      tips={[<>Before each split, say which key will go up.</>, <>Look for the moment when the tree becomes one level taller: it is always at the root.</>, <>With the keys <strong>in order</strong>, look at how full the leaves on the left are.</>]}
      data={(
        <>
          <Kinds label="Keys" items={[
            ['The first ones', () => setData(START_KEYS), {on: data === START_KEYS}],
            ['1 to 20, in order', () => setData(Array.from({length: 20}, (_, i) => i + 1))],
            ['1 to 20, at random', () => setData(random(20)), {icon: 'dice'}],
          ]} />
          <Form fields={[['Your keys', '40 7 12 55 31', 17]]} start={['']} read={([t]) => readKeys(t)} use={setData} error="Write up to 24 whole numbers from 0 to 99." />
        </>
      )} />
  );
}
