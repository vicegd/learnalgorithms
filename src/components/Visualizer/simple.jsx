/**
 * The algorithms whose data fit in one or two boxes: arrays, data structures,
 * recursion, greedy algorithms and searches in a tree of decisions. One entry in
 * SHOW for each one says how it is drawn, and one panel serves all of them.
 */
import React, {useMemo, useState} from 'react';
import {ARRAY_ALGORITHMS, COUNTING} from '@site/src/visual/arrays';
import {STRUCTURES} from '@site/src/visual/structures';
import {RECURSION} from '@site/src/visual/recursion';
import {DECISIONS, GREEDY, readCosts, readLeaves, readRequests, readSubset, readWord} from '@site/src/visual/techniques';
import {random} from '@site/src/visual/data';
import Workspace from './Workspace';
import {Form, Kinds} from './Form';
import {Lists} from './Views';
import {CellsView, ChainsView, GridView, IntervalsView, NodeTree, RodsView} from './MoreViews';
import styles from './styles.module.css';

const cells = (f, {mini}) => <CellsView rows={f.rows} at={f.at} band={f.band} mini={mini} />;
const growing = (f, {last, mini}) => <NodeTree tree={f.tree} whole={last.tree} mini={mini} />;
const withCells = (f, o) => <>{o.mini ? null : <CellsView rows={f.rows} at={f.at} />}{growing(f, o)}</>;
const binary = (f, {last, mini}) => <NodeTree tree={f.tree} binary room={last.tree.length} mini={mini} />;
const forest = (f, {last, mini}) => <NodeTree tree={f.tree} room={mini ? 0 : last.tree.length > 8 ? 0 : 5} mini={mini} />;
const lists = (f) => <Lists lists={f.lists.filter((l) => l.items.length)} />;

const words = (l) => l.join(' ');
const pick = (n, max) => Array.from({length: n}, () => 1 + Math.floor(Math.random() * max));
const up = (l) => [...l].sort((a, b) => a - b);
const listValue = (d) => [words(d.list), d.value ?? ''];
const SEARCHED = [['key', 'now'], ['out', 'discarded'], ['sorted', 'found']];
const UP_TO = 'Write up to 15 whole numbers from 0 to 99';

/** view, legend, tips, topic; and if needed: below, counters, jump, examples [[label, () => data, random?]], fields [[label, size]], show(data) → [text], read, error. */
export const SHOW = {
  sequential: {view: cells, topic: 'analysis', legend: [['compare', 'being compared'], ['out', 'not this one'], ['sorted', 'found']], counters: [['Comparisons', 'comparisons']], fields: [['Array', 22], ['Look for', 4]], show: listValue,
    examples: [['It is the first one', () => ({list: [31, 3, 44, 15, 60, 7, 27, 18], value: 31})], ['It is not there', () => ({list: [27, 3, 44, 15, 60, 7, 31, 18], value: 50})]],
    tips: [<>Look for a value that is not there. How many comparisons does it take?</>, <>Do the same with <strong>binary search</strong>, with the array sorted.</>]},
  binary: {view: cells, topic: 'analysis', legend: SEARCHED, counters: [['Elements looked at', 'comparisons']], fields: [['Sorted array', 24], ['Look for', 4]], show: listValue,
    examples: [['It is not there', () => ({list: [3, 7, 11, 15, 18, 22, 27, 31, 36, 40, 44, 51, 56, 60, 68, 75], value: 20})], ['Another one', () => { const list = up(random(16)).map((x) => 3 * x); return {list, value: list[Math.floor(Math.random() * 16)]}; }, true]],
    tips: [<>Turn on <strong>Predict</strong>, and calculate each center yourself.</>, <>With 16 elements, five looks are enough for any value. Look for one that needs all five.</>, <>Look for a value that is not there: where do left and right finish?</>]},
  pairs: {view: cells, topic: 'brute', legend: [['compare', 'the two that we add up'], ['out', 'discarded'], ['sorted', 'found']], counters: [['Sums', 'comparisons']], fields: [['Sorted array', 22], ['Sum', 4]], show: listValue,
    examples: [['No solution', () => ({list: [1, 3, 4, 6, 8, 11], value: 13})], ['Another one', () => { const list = up(random(12)); return {list, value: list[3] + list[8]}; }, true]],
    tips: [<>Before each step, say which element is discarded, and <strong>why it is not needed any more</strong>.</>, <>With 6 elements there are 15 pairs. How many sums has it done?</>]},
  window: {view: cells, topic: 'brute', legend: [['key', 'in the window'], ['sorted', 'enters, or the best one'], ['wrong', 'leaves']], fields: [['Array', 20], ['Size of the window', 4]], show: listValue,
    examples: [['Another one', () => ({list: pick(12, 20), value: 4}), true]],
    tips: [<>Turn on <strong>Predict</strong>: you only need one addition and one subtraction.</>, <>Make the window larger. Does each step cost more?</>]},
  subarray: {view: cells, topic: 'dc', legend: [['key', 'the one that ends here'], ['sorted', 'the best so far']], fields: [['Array', 26]], show: (d) => [words(d.list)],
    examples: [['All negative', () => ({list: [-4, -2, -7, -1, -5]})], ['Another one', () => ({list: Array.from({length: 12}, () => Math.floor(Math.random() * 19) - 9)}), true]],
    tips: [<>Look at when it starts again: the previous sum is always 0 or less.</>, <>With all the elements negative, what is the answer?</>]},
  counting: {view: cells, topic: 'sorting', legend: [['key', 'current element'], ['swap', 'its counter, and what is written'], ['sorted', 'written']], fields: [['Array', 22]], show: (d) => [words(d.list)],
    examples: [['Many repetitions', () => ({list: [2, 1, 2, 2, 0, 1, 2, 2, 1, 2, 0, 2]})], ['Another one', () => ({list: Array.from({length: 12}, () => Math.floor(Math.random() * 8))}), true]],
    tips: [<>Look for a comparison between two elements. There is none.</>, <>Write 0 and 11 only: how many counters does it need for two elements?</>]},

  hash: {view: (f, {mini}) => <ChainsView table={f.table} mini={mini} />, topic: 'basics', legend: [['key', 'the position'], ['sorted', 'new, or found'], ['compare', 'compared']], jump: {label: 'Next element', find: (f) => f.line === 'place' || f.line === 'look'}, fields: [['Add', 24], ['Look for', 4]], show: listValue, error: `${UP_TO}, and one to look for, or none.`,
    examples: [['Until it grows', () => ({list: [15, 24, 10, 5, 40, 27, 8, 31, 12], value: 31})], ['The worst case', () => ({list: [7, 14, 21, 28, 35, 42], value: 42})], ['At random', () => ({list: random(12).map((x) => 4 * x), value: null}), true]],
    tips: [<>Turn on <strong>Predict</strong>, and calculate the position of each one.</>, <>In the worst case, all of them are in the same list. How many does it look at to find 42?</>, <>When the table grows, some elements that were together are not any more.</>]},
  bst: {view: binary, topic: 'basics', legend: [['key', 'being compared'], ['compare', 'the path'], ['sorted', 'new, or found']], counters: [['Comparisons', 'comparisons']], jump: {label: 'Next element', find: (f) => f.added}, fields: [['Add', 24], ['Look for', 4]], show: listValue, error: `${UP_TO}, and one to look for, or none.`,
    examples: [['Already sorted', () => ({list: [10, 20, 30, 40, 50, 60, 70], value: 70})], ['At random', () => { const list = random(12); return {list, value: list[9]}; }, true]],
    tips: [<>Add the same elements <strong>already sorted</strong>: the tree is a list, and searching costs the same as in an array.</>, <>Do the same with an <strong>AVL tree</strong>, and compare the heights.</>]},
  avl: {view: binary, topic: 'advanced', legend: [['key', 'being checked'], ['compare', 'the path'], ['wrong', 'too tall on one side'], ['swap', 'goes down'], ['sorted', 'new, or goes up']], counters: [['Rotations', 'rotations']], jump: {label: 'Next rotation', find: (f) => f.rotated}, fields: [['Add', 24]], show: (d) => [words(d.list)], error: `${UP_TO}.`,
    examples: [['A double rotation', () => ({list: [50, 20, 70, 10, 30, 25]})], ['1 to 15', () => ({list: Array.from({length: 15}, (_, i) => i + 1)})], ['At random', () => ({list: random(14)}), true]],
    tips: [<>Turn on <strong>Predict</strong>: the heights of the two sides are enough to answer.</>, <>In a rotation, say which subtree changes its parent.</>, <>Add from 1 to 15 in order: the tree ends up perfect.</>]},
  sets: {view: (f, o) => <>{forest(f, o)}{o.mini ? null : <CellsView rows={f.rows} />}</>, topic: 'basics', legend: [['key', 'going up'], ['compare', 'its parent'], ['sorted', 'the root of the new group'], ['swap', 'hangs from it']], counters: [['Steps up', 'steps']], jump: {label: 'Next union', find: (f) => f.union}, fields: [['Join', 24]], show: (d) => [d.pairs.map((p) => p.join('-')).join(' ')], error: 'Write up to 14 pairs of different digits, such as 0-1 2-3.',
    examples: [['The tallest tree', () => ({n: 8, pairs: [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [4, 6], [0, 4], [7, 0]]})], ['At random', () => ({n: 10, pairs: Array.from({length: 11}, () => { const a = Math.floor(Math.random() * 10); return [a, (a + 1 + Math.floor(Math.random() * 9)) % 10]; })}), true]],
    tips: [<>Before each union, say which root will hang from the other.</>, <>When a search goes up two levels, look at how the node moves closer to the root.</>, <>Kruskal uses it to know if an edge closes a cycle.</>]},

  calls: {view: growing, topic: 'basics', legend: [['key', 'current call'], ['swap', 'waiting'], ['sorted', 'has returned']], counters: [['Calls', 'calls']], jump: {label: 'Next repeated question', find: (f) => f.repeated},
    tips: [<>Count how many times ways(2) appears.</>, <>Go from 6 to 7 steps: how much does the number of calls grow?</>, <>Now see the same calls <strong>with memory</strong>, in the dynamic programming.</>]},
  memo: {view: withCells, topic: 'dp', legend: [['key', 'current call'], ['swap', 'waiting'], ['sorted', 'has returned, or is known']], counters: [['Calls', 'calls']], jump: {label: 'Next answer from the memory', find: (f) => f.line === 'known'},
    tips: [<>Compare the number of calls with <strong>the tree of calls</strong> without memory, for the same number.</>, <>The memory is filled from the small answers to the large ones. Could we fill it with a loop, without any call?</>]},
  hanoi: {view: (f, {mini}) => <RodsView rods={f.rods} disc={f.disc} mini={mini} />, below: lists, topic: 'dc', legend: [['key', 'the disc that has just moved']], counters: [['Moves', 'moves']], jump: {label: 'Next time the largest one of a tower moves', find: (f) => f.line === 'big'},
    tips: [<>Turn on <strong>Predict</strong>. With 3 discs, where does the first one go? And with 4?</>, <>The largest disc moves only once, exactly in the middle.</>, <>With one disc more there are twice as many moves, plus one.</>]},

  activities: {view: (f, {mini}) => <IntervalsView bars={f.bars} free={f.free} mini={mini} />, topic: 'greedy', legend: [['sorted', 'accepted'], ['out', 'rejected'], ['key', 'the room is busy until here']], fields: [['Requests', 34]], show: (d) => [d.requests.map((x) => x.join('-')).join(' ')], read: readRequests, error: 'Write up to 10 requests such as 8-11 9-10, from 0 to 24.',
    examples: [['A very long one', () => ({requests: [[0, 10], [1, 2], [3, 4], [5, 7], [8, 9]]})], ['The shortest is not the best', () => ({requests: [[0, 5], [4, 7], [6, 11]]})], ['At random', () => ({requests: Array.from({length: 9}, () => { const a = Math.floor(Math.random() * 18); return [a, a + 1 + Math.floor(Math.random() * 5)]; })}), true]],
    tips: [<>Turn on <strong>Predict</strong>: you only need to compare the start with the time when the room is free.</>, <>Try to accept more activities with another choice. It is not possible.</>]},
  huffman: {view: forest, below: lists, topic: 'greedy', legend: [['key', 'the two smallest ones'], ['sorted', 'the new tree, or a letter with its code']], jump: {label: 'Next join', find: (f) => f.joined}, fields: [['Text', 18]], show: (d) => [d.text], read: readWord, error: 'Write one word of up to 16 letters, with between 2 and 8 different ones.',
    examples: [['MISSISSIPPI', () => ({text: 'MISSISSIPPI'})], ['ABRACADABRA', () => ({text: 'ABRACADABRA'})], ['All different', () => ({text: 'ABCDEFGH'})]],
    tips: [<>Write the code of each letter before the end, following the branches.</>, <>With all the letters different, how many bits does each one have?</>, <>No code is the beginning of another one. Why?</>]},

  subsets: {view: withCells, topic: 'backtracking', legend: [['key', 'where we are'], ['swap', 'waiting'], ['sorted', 'taken, or a solution']], counters: [['Calls', 'calls']], jump: {label: 'Next solution', find: (f) => f.found}, fields: [['Different numbers', 14], ['Target', 4]], show: (d) => [words(d.list), d.target], read: readSubset, error: 'Write up to 6 different whole numbers, and a target, from 1 to 99.',
    examples: [['No solution', () => ({list: [5, 10, 15, 20], target: 12})], ['The largest first', () => ({list: [5, 4, 3, 2, 1], target: 10})]],
    tips: [<>Turn on <strong>Predict</strong>, and decide which branches are cut.</>, <>Put the largest numbers first. Does it need fewer calls?</>]},
  alphabeta: {view: (f, {mini}) => <NodeTree tree={f.tree} mini={mini} />, topic: 'backtracking', legend: [['key', 'being explored'], ['compare', 'final position'], ['wrong', 'cut'], ['out', 'not looked at'], ['sorted', 'my best move']], counters: [['Final positions', 'looked']], jump: {label: 'Next move', find: (f) => f.line === 'rival'}, fields: [['The nine final positions', 26]], show: (d) => [words(d.leaves)], read: readLeaves, error: 'Write nine whole numbers from 0 to 99.',
    examples: [['The best order', () => ({leaves: [3, 5, 8, 2, 7, 9, 1, 4, 6]})], ['The worst order', () => ({leaves: [6, 4, 1, 9, 7, 2, 8, 5, 3]})], ['At random', () => ({leaves: random(9)}), true]],
    tips: [<>Before each cut, say why the other answers cannot change the result.</>, <>Compare the best order with the worst one: the same moves, and a different number of positions.</>]},
  assignment: {view: (f, o) => <>{growing(f, o)}{o.mini ? null : <GridView grid={f.grid} rows={['a', 'b', 'c', 'd']} columns={[1, 2, 3, 4]} corner="Agent \ task" />}</>, below: lists, topic: 'bnb', legend: [['key', 'being expanded'], ['wrong', 'pruned'], ['sorted', 'best solution, or assigned'], ['compare', 'cheapest agent for each free task']], counters: [['Nodes expanded', 'expanded']], jump: {label: 'Next node expanded', find: (f) => f.line === 'expand'}, fields: [['Costs, row by row', 40]], show: (d) => [words(d.cost.flat())], read: readCosts, error: 'Write 16 costs from 1 to 99: the four of the first agent, then those of the second one…',
    examples: [['Another matrix', () => ({cost: Array.from({length: 4}, () => pick(4, 40))}), true]],
    tips: [<>Turn on <strong>Predict</strong>, and choose the next node: always the one with the best bound.</>, <>There are 24 complete assignments. How many has it calculated?</>]},
};
export const SIMPLE = {...ARRAY_ALGORITHMS, ...COUNTING, ...STRUCTURES, ...RECURSION, ...GREEDY, ...DECISIONS};

// address: ?data=40.20.60_50 (a box after another)
const pack = (texts) => texts.map((t) => String(t).trim().replace(/\s+/g, '.')).join('_');
const MOMENT = {sequential: 0.7, binary: 0.4, pairs: 0.55, window: 0.6, subarray: 0.7, counting: 0.75, hash: 1, bst: 1, avl: 0.8, sets: 0.72, calls: 0.72, memo: 0.75, hanoi: 0.62, activities: 1, huffman: 1, subsets: 0.6, alphabeta: 1, assignment: 0.8};

export function SimplePicture({id}) {
  const frames = useMemo(() => SIMPLE[id].run(SIMPLE[id].data), [id]);
  return SHOW[id].view(frames[Math.floor((frames.length - 1) * MOMENT[id])], {last: frames.at(-1), mini: true});
}

export function SimplePanel({name, initial, initialStep}) {
  const algorithm = SIMPLE[name]; const how = SHOW[name];
  const read = algorithm.read || how.read; const toText = how.show || ((d) => [d.n]);
  const [data, setData] = useState(() => (initial && read(...initial.split('_').map((t) => t.replaceAll('.', ' ')))) || algorithm.data);
  const [kind, setKind] = useState(null);
  const frames = useMemo(() => algorithm.run(data), [algorithm, data]);
  const last = frames.at(-1); const same = pack(toText(data)) === pack(toText(algorithm.data));
  return (
    <Workspace id={name} algorithm={algorithm} frames={frames} initialStep={initialStep} topic={how.topic} tips={how.tips} legend={how.legend} counters={how.counters} jump={how.jump}
      share={() => ({data: pack(toText(data))})} view={(frame, {ask}) => how.view(frame, {last, ask})} below={how.below}
      data={(
        <>
          {algorithm.sizes ? <Kinds label={name === 'hanoi' ? 'Discs' : 'Steps'} items={algorithm.sizes.map((n) => [name === 'hanoi' ? `${n} ${n === 1 ? 'disc' : 'discs'}` : `${n} steps`, () => setData({n}), {on: data.n === n}])} /> : (
            <Kinds label="Example" items={[
              ['From the lesson', () => { setKind(null); setData(algorithm.data); }, {on: same}],
              ...how.examples.map(([label, make, dice]) => [label, () => { setKind(label); setData(make()); }, {on: !same && kind === label, icon: dice ? 'dice' : undefined}]),
            ]} />
          )}
          {how.fields ? <Form key={pack(toText(data))} fields={how.fields.map(([label, size]) => [label, '', size])} start={toText(data).map(String)} read={(v) => read(...v)} use={(d) => { setKind(null); setData(d); }} error={how.error || algorithm.error} /> : null}
          {name === 'hanoi' ? <span className={styles.muted}>Disc 1 is the smallest one.</span> : null}
        </>
      )} />
  );
}
