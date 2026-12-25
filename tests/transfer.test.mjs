import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

import {HEAD_SCRIPT, INCOMING_KEY, linkFor, pack, unpack} from '../src/utils/transfer.js';

const DATA = {format: 'learnalgorithms.dev/my-study', data: {completedLessons: ['/concepts/sorting/quicksort'], flashcards: {a: {box: 2, due: '2027-01-08'}}, later: [{title: 'A ~c tilde, an ñ and a 🔖'}]}};

test('what goes in the link comes out the same', async () => {
  const packed = await pack(DATA);
  assert.match(packed, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(JSON.parse(await unpack(packed)), DATA);
});

test('a link that is cut, changed or huge gives a readable error', async () => {
  const packed = await pack(DATA);
  for (const bad of ['', 'x', packed.slice(0, 20), `${packed}%`, await pack({a: 'x'.repeat(2_000_000)})]) {
    await assert.rejects(unpack(bad), /not complete or not valid/);
  }
});

test('the inline script takes the data out of the address', async () => {
  const url = new URL(linkFor('AbC-_1', 'https://learnalgorithms.dev'));
  const kept = {}; const history = [];
  const run = (hash) => vm.runInNewContext(HEAD_SCRIPT, {
    location: {hash, pathname: url.pathname, search: ''}, sessionStorage: {setItem: (k, v) => { kept[k] = v; }}, history: {replaceState: (a, b, to) => history.push(to)},
  });
  run('#your-data');
  assert.deepEqual([kept, history], [{}, []]);
  run(url.hash);
  assert.deepEqual([kept, history], [{[INCOMING_KEY]: 'AbC-_1'}, ['/my-study']]);
});
