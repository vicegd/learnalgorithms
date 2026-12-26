/**
 * The algorithms whose data fit in one or two boxes: arrays, data structures,
 * recursion, greedy algorithms and searches in a tree of decisions. One entry in
 * SHOW for each one says how it is drawn, and one panel serves all of them.
 */
import React, {useMemo, useState} from 'react';
import {ARRAY_ALGORITHMS, COUNTING} from '@site/src/visual/arrays';
import {GEOMETRY, somePoints} from '@site/src/visual/geometry';
import {BRACKETS, MEMORY} from '@site/src/visual/memory';
import {PREFIX, RANGE_TREES} from '@site/src/visual/ranges';
import {STRUCTURES} from '@site/src/visual/structures';
import {RECURSION} from '@site/src/visual/recursion';
import {CHAIN, DECISIONS, GREEDY, readCosts, readFraction, readLeaves, readRequests, readSizes, readSubset, readSudoku, readWord} from '@site/src/visual/techniques';
import {random} from '@site/src/visual/data';
import Workspace from './Workspace';
import {Form, Kinds} from './Form';
import {Lists} from './Views';
import {CellsView, ChainsView, GridView, IntervalsView, NodeTree, PointsView, RodsView, SudokuView} from './MoreViews';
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

  prefix: {view: cells, topic: 'brute', legend: [['key', 'the part that we want, or the new sum'], ['compare', 'what is added up'], ['sorted', 'up to the end'], ['wrong', 'before the beginning']], fields: [['Array', 18], ['From', 3], ['To', 3]], show: (d) => [words(d.list), d.from, d.to], error: 'Write up to 14 whole numbers from 0 to 99, and two positions of the array, in order.',
    examples: [['From the beginning', () => ({list: [4, 2, 7, 1, 3, 5, 6], from: 0, to: 3})], ['Another one', () => ({list: pick(12, 20), from: 3, to: 9}), true]],
    tips: [<>Turn on <strong>Predict</strong>: each sum needs only one addition.</>, <>Ask about a longer part. Does the answer cost more?</>, <>If one value changes, how many sums have to be written again? The <strong>Fenwick tree</strong> solves it.</>]},
  letters: {view: cells, topic: 'brute', legend: [['key', 'in the window'], ['wrong', 'the same letter, twice'], ['sorted', 'the longest run']], fields: [['Text', 18]], show: (d) => [d.text],
    examples: [['All different', () => ({text: 'algorithm'})], ['The worst letters', () => ({text: 'aaaaaaaa'})], ['mississippi', () => ({text: 'mississippi'})]],
    tips: [<>When a letter is repeated, say where the window will start.</>, <>Count how many times each end moves: never more than the letters of the text.</>]},
  quickselect: {view: cells, topic: 'dc', legend: [['key', 'the pivot'], ['compare', 'left part'], ['swap', 'moved to the left part'], ['wrong', 'larger than the pivot'], ['out', 'discarded'], ['sorted', 'in its final place']], counters: [['Comparisons', 'comparisons']], jump: {label: 'Next pivot', find: (f) => f.pivot}, fields: [['Array', 22]], show: (d) => [words(d.list)],
    examples: [['Already sorted', () => ({list: [1, 2, 3, 4, 5, 6, 7, 8, 9]})], ['At random', () => ({list: random(13)}), true]],
    tips: [<>Before each decision, compare the position of the pivot with k.</>, <>Look at how much is discarded each time. That is why it is linear on average, and Quicksort is not.</>]},
  radix: {view: (f, {mini}) => (mini ? <ChainsView table={f.table} mini /> : <><CellsView rows={f.rows} at={f.at} /><ChainsView table={f.table} /></>), topic: 'sorting', legend: [['key', 'current number, and its queue'], ['swap', 'just placed, or collected'], ['sorted', 'sorted']], jump: {label: 'Next pass', find: (f) => f.collected}, fields: [['Numbers from 0 to 999', 26]], show: (d) => [words(d.list)],
    examples: [['Two digits', () => ({list: [52, 17, 58, 12, 91, 57, 11, 98]})], ['At random', () => ({list: Array.from({length: 10}, () => Math.floor(Math.random() * 1000))}), true]],
    tips: [<>In the last pass, look at the numbers of queue 0: they are already in order. Why?</>, <>What would happen if it began with the first digit?</>]},

  brackets: {view: cells, topic: 'basics', legend: [['key', 'opens, and goes to the stack'], ['sorted', 'closes the last one'], ['wrong', 'does not match']], fields: [['Brackets', 18]], show: (d) => [d.text], error: 'Write up to 16 brackets: ( ) [ ] { }',
    examples: [['Crossed', () => ({text: '([)]'})], ['One is missing', () => ({text: '{[()]'})], ['One too many', () => ({text: '()]'})], ['Longer', () => ({text: '{()[()()]}[]'})]],
    tips: [<>Before each step, look only at the <strong>top</strong> of the stack: it is enough to decide.</>, <>In the crossed one there are as many opening brackets as closing ones. Counting them is not enough.</>]},
  priority: {view: (f, o) => <>{binary(f, {...o, last: {tree: Array(f.tree.length)}})}{o.mini ? null : <CellsView rows={f.rows} />}</>, topic: 'basics', legend: [['swap', 'moves'], ['compare', 'the one it is compared with'], ['sorted', 'new, or in its place'], ['wrong', 'leaves']], counters: [['Exchanges', 'exchanges']], jump: {label: 'Next operation', find: (f) => f.op}, fields: [['Elements of the heap', 20], ['Add', 4]], show: listValue, error: 'Write up to 14 whole numbers from 0 to 99 for the heap, and another one to add.',
    examples: [['The largest one', () => ({list: [2, 5, 3, 9, 6, 8], value: 20})], ['At random', () => { const l = random(13); return {list: l.slice(1), value: l[0]}; }, true]],
    tips: [<>In the array, the children of position i are in 2i + 1 and 2i + 2. Check it.</>, <>Add a very large number: it does not move. And a very small one?</>, <>Dijkstra and Huffman use one all the time.</>]},
  trie: {view: (f, {last, mini}) => <NodeTree tree={f.tree} room={last.tree.length > 8 ? 0 : 5} mini={mini} />, topic: 'advanced', legend: [['key', 'already there'], ['compare', 'the path'], ['sorted', 'new, or found']], counters: [['Letters stored', 'nodes']], jump: {label: 'Next word', find: (f) => f.start || f.line === 'follow'}, fields: [['Words', 26], ['Beginning', 7]], show: (d) => [d.words.join(' '), d.prefix], error: 'Write up to 8 words of up to 7 letters, and a beginning, or none.',
    examples: [['Many in common', () => ({words: ['sun', 'sunny', 'sunday', 'sung', 'sum'], prefix: 'sun'})], ['Nothing in common', () => ({words: ['tree', 'graph', 'heap', 'list'], prefix: 'h'})]],
    tips: [<>Turn on <strong>Predict</strong>, and say when a new node is needed.</>, <>Count the letters of all the words, and compare them with the letters stored.</>]},
  fenwick: {view: cells, topic: 'advanced', legend: [['key', 'the group that is added now'], ['sorted', 'already added'], ['swap', 'changes'], ['compare', 'its group']], jump: {label: 'The change', find: (f) => f.line === 'change'}, fields: [['Values', 18], ['Add up the first', 3], ['Then change', 3]], show: (d) => [words(d.list), d.first, d.change], error: 'Write from 2 to 16 whole numbers from 0 to 99, how many to add up, and which one changes, counting from 1.',
    examples: [['16 values', () => ({list: pick(16, 9), first: 15, change: 1})], ['A power of two', () => ({list: [3, 1, 4, 1, 5, 9, 2, 6], first: 8, change: 8})]],
    tips: [<>Write the position in binary, and remove its last 1: that is the next group.</>, <>Which sums need only one look? And which one needs the most?</>]},
  segment: {view: binary, topic: 'advanced', legend: [['key', 'the two ends, or the new node'], ['compare', 'its children'], ['sorted', 'taken: it covers its whole group']], counters: [['Nodes taken', 'looked']], jump: {label: 'The question', find: (f) => f.line === 'ask'}, fields: [['Eight values', 18], ['From', 3], ['To', 3]], show: (d) => [words(d.list), d.from, d.to], error: 'Write 8 whole numbers from 0 to 99, and two positions from 0 to 7, in order.',
    examples: [['All of them', () => ({list: [3, 1, 4, 1, 5, 9, 2, 6], from: 0, to: 7})], ['All but the ends', () => ({list: [3, 1, 4, 1, 5, 9, 2, 6], from: 1, to: 6})], ['At random', () => ({list: random(8), from: 1, to: 5}), true]],
    tips: [<>Before the answer, choose the nodes that cover the range exactly.</>, <>Which range needs the most nodes?</>]},
  bloom: {view: cells, topic: 'large', legend: [['swap', 'set to 1'], ['sorted', 'it is a 1'], ['wrong', 'it is a 0: never added']], fields: [['Add', 14], ['Ask about', 18]], show: (d) => [d.words.join(' '), d.questions.join(' ')], error: 'Write up to 8 words to add, and up to 8 to ask about.',
    examples: [['Too full', () => ({words: ['cat', 'dog', 'cow', 'hen', 'pig', 'owl', 'fox'], questions: ['bee', 'ant', 'rat', 'duck']})]],
    tips: [<>“bat” was never added. Which words set its bits?</>, <>Fill it with more words: the false positives grow. With 10 bits for each word, they would be fewer than 1%.</>]},
  lru: {view: cells, topic: 'large', legend: [['key', 'asked for'], ['sorted', 'it was there'], ['swap', 'has just come'], ['wrong', 'leaves']], counters: [['It was there', 'hits'], ['It was not', 'misses']], fields: [['Uses', 18], ['Places', 3]], show: (d) => [d.uses.join(' '), d.places], error: 'Write up to 16 letters, and from 1 to 6 places.',
    examples: [['The worst case', () => ({uses: [...'ABCDABCDABCD'], places: 3})], ['One more place', () => ({uses: [...'ABCDABCDABCD'], places: 4})]],
    tips: [<>Before each step, say who leaves.</>, <>In the worst case, it always throws out the one that will be asked for next. With one more place, it does not.</>]},

  fraction: {view: (f, {mini}) => <>{mini ? null : <GridView grid={f.grid} rows={f.names} columns={f.columns} corner="Object" />}<IntervalsView bars={f.bars} mini={mini} /></>, topic: 'greedy', legend: [['key', 'now'], ['sorted', 'taken'], ['out', 'left, or full']], fields: [['Weights', 14], ['Values', 14], ['Capacity', 4]], show: (d) => [words(d.weights), words(d.values), d.capacity], read: readFraction, error: 'Write up to 7 weights and as many values, from 1 to 99, and a capacity from 1 to 300.',
    examples: [['Everything fits', () => ({weights: [10, 20, 30], values: [20, 30, 66], capacity: 80})], ['A small one', () => ({weights: [5, 3, 3], values: [11, 6, 6], capacity: 6})]],
    tips: [<>Only one object is broken, at most. Why?</>, <>In the small one, imagine that objects cannot be broken: taking the best one first is not the best any more. Compare it with the <strong>0/1 knapsack</strong>.</>]},
  chain: {view: (f) => <GridView grid={f.grid} rows={f.names} columns={f.names} />, below: lists, topic: 'dp', legend: [['compare', 'the two groups'], ['sorted', 'the best so far'], ['wrong', 'not better']], jump: {label: 'Next length', find: (f) => f.length}, fields: [['Sizes', 18]], show: (d) => [words(d.sizes)], read: readSizes, error: 'Write from 3 to 7 sizes, from 1 to 999: matrix A has as many rows as the first one, and as many columns as the second.',
    examples: [['Only three', () => ({sizes: [10, 100, 5, 50]})], ['At random', () => ({sizes: pick(6, 60)}), true]],
    tips: [<>Each cell needs those on its left and those below it. That is why it goes by lengths.</>, <>Look for the size that is worth getting rid of first: the largest one.</>]},
  permutations: {view: withCells, topic: 'backtracking', legend: [['key', 'where we are'], ['swap', 'chosen'], ['sorted', 'complete']], counters: [['Permutations', 'found'], ['Calls', 'calls']], jump: {label: 'Next permutation', find: (f) => f.complete},
    tips: [<>They come out in alphabetical order. Why?</>, <>Go from 3 to 4 elements: how many times larger is the tree?</>]},
  sudoku: {view: (f) => <SudokuView cells={f.sudoku} />, topic: 'backtracking', legend: [['key', 'the cell to fill'], ['sorted', 'written'], ['wrong', 'does not allow it, or erased']], counters: [['Digits written', 'writes'], ['Steps back', 'backs']], jump: {label: 'Next step back', find: (f) => f.back}, fields: [['Digits, with 0 in the empty cells', 18]], show: (d) => [d.given.join('')], read: readSudoku, error: 'Write 16 digits from 0 to 4, row by row, with 0 in the empty cells.',
    examples: [['Another one', () => ({given: [...'0401000001300004'].map(Number)})], ['Empty', () => ({given: Array(16).fill(0)})], ['Impossible', () => ({given: [...'1203000400000000'].map(Number)})]],
    tips: [<>It always takes the <strong>first</strong> empty cell. Would another one be easier?</>, <>When it erases a digit, look for the cell that had no options left.</>]},

  hull: {view: (f, {mini}) => <PointsView frame={f} mini={mini} />, below: lists, topic: 'further', legend: [['key', 'now'], ['compare', 'candidates'], ['wrong', 'not a corner'], ['sorted', 'corner']], counters: [['Turns calculated', 'turns']], jump: {label: 'Next half', find: (f) => f.half}, fields: [['Points', 34]], show: (d) => [d.points.map((p) => p.join(',')).join(' ')], error: 'Write from 3 to 16 different points, such as 2,5 4,2 5,8, with x up to 20 and y up to 12, and not all of them in a line.',
    examples: [['A square', () => ({points: [[4, 2], [4, 6], [4, 10], [10, 2], [10, 6], [10, 10], [16, 2], [16, 6], [16, 10]]})], ['At random', () => ({points: somePoints(13)}), true]],
    tips: [<>Turn on <strong>Predict</strong>: imagine that you are walking, and say to which side you turn.</>, <>In the square, the points in the middle of a side are not corners. What do they do to the turn?</>]},
};
export const SIMPLE = {...ARRAY_ALGORITHMS, ...COUNTING, ...PREFIX, ...BRACKETS, ...STRUCTURES, ...RANGE_TREES, ...MEMORY, ...RECURSION, ...GREEDY, ...CHAIN, ...DECISIONS, ...GEOMETRY};

// address: ?data=40.20.60_50 (a box after another)
const pack = (texts) => texts.map((t) => String(t).trim().replace(/\s+/g, '.')).join('_');
const MOMENT = {sequential: 0.7, binary: 0.4, pairs: 0.55, window: 0.6, subarray: 0.7, counting: 0.75, hash: 1, bst: 1, avl: 0.8, sets: 0.72, calls: 0.72, memo: 0.75, hanoi: 0.62, activities: 1, huffman: 1, subsets: 0.6, alphabeta: 1, assignment: 0.8, prefix: 1, letters: 0.5, quickselect: 0.85, radix: 0.28, brackets: 0.45, priority: 0.3, trie: 1, fenwick: 0.25, segment: 1, bloom: 0.4, lru: 0.45, fraction: 0.8, chain: 0.85, permutations: 0.7, sudoku: 0.6, hull: 1};

const SIZE = {hanoi: ['Discs', 'disc'], calls: ['Steps', 'step'], memo: ['Steps', 'step'], permutations: ['Elements', 'element']};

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
          {algorithm.sizes ? <Kinds label={SIZE[name][0]} items={algorithm.sizes.map((n) => [`${n} ${n === 1 ? SIZE[name][1] : `${SIZE[name][1]}s`}`, () => setData({n}), {on: data.n === n}])} /> : (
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
