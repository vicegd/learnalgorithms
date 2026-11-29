import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BOX_INTERVALS, MAX_BOX, addDays, daysBetween, demote, forget, isDue, isMastered, migrate, promote, sanitize,
} from '../src/utils/leitner.js';

const TODAY = '2026-11-29';

test('a known card climbs one box at a time with growing intervals, up to the last box', () => {
  let s = {};
  const seen = [];
  for (let k = 0; k < MAX_BOX + 2; k += 1) {
    s = promote(s, 'c', TODAY);
    seen.push([s.c.box, daysBetween(TODAY, s.c.due)]);
  }
  assert.deepEqual(seen, [[1, 1], [2, 2], [3, 4], [4, 8], [5, 16], [5, 16], [5, 16]]);
  assert.equal(isMastered(s, 'c'), true);
});

test('a missed card goes back to box 1 and is due tomorrow', () => {
  let s = promote(promote(promote({}, 'c', TODAY), 'c', TODAY), 'c', TODAY);
  s = demote(s, 'c', TODAY);
  assert.deepEqual(s.c, {box: 1, due: '2026-11-30'});
  assert.equal(isDue(s, 'c', TODAY), false);
  assert.equal(isDue(s, 'c', '2026-11-30'), true);
});

test('forget removes the card and dates cross months and years', () => {
  assert.deepEqual(forget({c: {box: 2, due: TODAY}}, 'c'), {});
  assert.equal(addDays('2026-12-25', 16), '2027-01-10');
  assert.equal(daysBetween('2027-02-27', '2027-03-01'), 2);
  assert.deepEqual(Object.values(BOX_INTERVALS), [1, 2, 4, 8, 16]);
});

test('old progress is migrated and invalid stored data is ignored', () => {
  const s = migrate(['m'], ['r'], TODAY);
  assert.deepEqual(s, {r: {box: 1, due: TODAY}, m: {box: 5, due: '2026-12-15'}});
  assert.deepEqual(sanitize({a: {box: 3, due: TODAY}, b: {box: 9, due: TODAY}, c: {box: 2, due: 'x'}, d: null}),
    {a: {box: 3, due: TODAY}});
  assert.deepEqual(sanitize('garbage'), {});
});
