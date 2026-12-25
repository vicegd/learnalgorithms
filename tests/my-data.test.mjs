import test from 'node:test';
import assert from 'node:assert/strict';

import {buildExport, checkExportSignature, digestData, mergeData, parseExport, sanitizeData, summarize} from '../src/utils/myData.js';

const A = {
  completedLessons: ['/concepts/sorting/quicksort', '/concepts/sorting/mergesort'],
  studyDays: ['2026-12-01', '2026-12-02'],
  later: [{page: '/concepts/sorting/quicksort', anchor: 'pivot', title: 'Pivot'}],
  flashcards: {a: {box: 2, due: '2026-12-08'}, b: {box: 5, due: '2026-12-20'}},
  questions: [{ticket: 'ABCD-EFGH-JKMN', question: 'Q1', status: 'pending', askedAt: '2026-12-01'}],
};

const B = {
  completedLessons: ['/concepts/sorting/quicksort', '/concepts/greedy-algorithms/introduction'],
  studyDays: ['2026-12-02', '2026-12-05'],
  later: [
    {page: '/concepts/sorting/quicksort', anchor: 'pivot', title: 'Pivot'},
    {page: '/concepts/backtracking/n-queens', anchor: 'pruning', title: 'Pruning'},
  ],
  flashcards: {a: {box: 4, due: '2026-12-10'}, b: {box: 1, due: '2026-12-07'}, c: {box: 1, due: '2026-12-07'}},
  questions: [
    {ticket: 'ABCD-EFGH-JKMN', question: 'Q1', status: 'answered', answer: 'A1', askedAt: '2026-12-01'},
    {ticket: 'PQRS-TUVW-XYZ2', question: 'Q2', status: 'pending', askedAt: '2026-12-04'},
  ],
};

test('export and import give back the same data', () => {
  const file = JSON.stringify(buildExport(A));
  assert.deepEqual(parseExport(file), sanitizeData(A));
});

test('a file that is not an export is rejected with a readable message', () => {
  assert.throws(() => parseExport('not json'), /not a valid export/);
  assert.throws(() => parseExport(JSON.stringify({format: 'other', data: {}})), /not a valid export/);
  assert.throws(() => parseExport(JSON.stringify({format: 'learnalgorithms.dev/my-study', version: 99, data: {}})), /newer version/);
});

test('merging keeps everything from both sides without duplicates', () => {
  const m = mergeData(A, B);
  assert.deepEqual(m.completedLessons.sort(), [
    '/concepts/greedy-algorithms/introduction', '/concepts/sorting/mergesort', '/concepts/sorting/quicksort',
  ]);
  assert.deepEqual(m.studyDays, ['2026-12-01', '2026-12-02', '2026-12-05']);
  assert.equal(m.later.length, 2);
});

test('merging flashcards keeps the more advanced box of each card', () => {
  const m = mergeData(A, B);
  assert.deepEqual(m.flashcards.a, {box: 4, due: '2026-12-10'});
  assert.deepEqual(m.flashcards.b, {box: 5, due: '2026-12-20'});
  assert.deepEqual(m.flashcards.c, {box: 1, due: '2026-12-07'});
});

test('merging questions keeps one entry per ticket, preferring the answered one', () => {
  const m = mergeData(A, B);
  assert.equal(m.questions.length, 2);
  assert.equal(m.questions.find((q) => q.ticket === 'ABCD-EFGH-JKMN').status, 'answered');
});

test('damaged entries are dropped instead of breaking the site', () => {
  const d = sanitizeData({
    completedLessons: ['/ok', 42, null],
    studyDays: ['2026-12-01', 'yesterday'],
    later: [{page: '/x'}, {page: '/x', anchor: 'y'}],
    flashcards: {a: {box: 9, due: '2026-12-01'}, b: {box: 1, due: '2026-12-01'}},
    questions: [{ticket: 'bad'}],
  });
  assert.deepEqual(summarize(d), {lessons: 1, days: 1, later: 1, flashcards: 1, questions: 0, practice: 0, paths: 0});
});

test('an export can be imported only if its data match the signed digest', async () => {
  const signed = async (data) => JSON.stringify({
    ...buildExport(data),
    progress: {payload: {dataDigest: await digestData(data)}, proof: {algorithm: 'HMAC-SHA256', signature: 'x'}},
  });
  const apiSays = (ok) => async () => ok;

  const file = await signed(A);
  assert.deepEqual(await checkExportSignature(file, apiSays(true)), sanitizeData(A));

  // Edited by hand after the export: the digest no longer matches.
  const edited = JSON.parse(file);
  edited.data.completedLessons.push('/concepts/backtracking/n-queens');
  await assert.rejects(checkExportSignature(JSON.stringify(edited), apiSays(true)), /modified or is not signed/);

  // Without a signature, or with one the API rejects.
  await assert.rejects(checkExportSignature(JSON.stringify(buildExport(A)), apiSays(true)), /modified or is not signed/);
  await assert.rejects(checkExportSignature(file, apiSays(false)), /modified or is not signed/);

  // API unreachable: a clear message instead of a false "modified".
  await assert.rejects(checkExportSignature(file, async () => { throw new Error('offline'); }), /try again later/);
});

test('lessons that moved to another chapter keep the progress', async () => {
  const {MOVED_PAGES, currentPage} = await import('../src/data/movedPages.js');
  const {default: fs} = await import('node:fs');
  assert.equal(currentPage('/concepts/before-you-start/trees'), '/concepts/trees-and-graphs/trees');
  assert.equal(currentPage('/concepts/sorting/quicksort'), '/concepts/sorting/quicksort');
  const dirs = fs.readdirSync('concepts').filter((d) => /^\d+-(?!index)/.test(d));
  const lessons = new Set(dirs.flatMap((d) => [
    `/concepts/${d.replace(/^\d+-/, '')}`,
    ...fs.readdirSync(`concepts/${d}`).filter((f) => f.endsWith('.mdx'))
      .map((f) => `/concepts/${d.replace(/^\d+-/, '')}/${f.replace(/^\d+-|\.mdx$/g, '')}`),
  ]));
  for (const [from, to] of Object.entries(MOVED_PAGES)) {
    assert.ok(lessons.has(to), `${to} does not exist`);
    assert.ok(!lessons.has(from), `${from} still exists`);
  }
});

test('sections that moved to another lesson are found there', async () => {
  const {MOVED_SECTIONS, currentSectionPage} = await import('../src/data/movedPages.js');
  const {default: fs} = await import('node:fs');
  const slug = (h) => h.replace(/[$*`]/g, '').toLowerCase().trim().replace(/[^\w\- ]/g, '').replace(/ /g, '-');
  const headings = (page) => {
    const [, , chapter, lesson] = page.split('/');
    const dir = fs.readdirSync('concepts').find((d) => d.replace(/^\d+-/, '') === chapter);
    const file = fs.readdirSync(`concepts/${dir}`).find((f) => f.replace(/^\d+-|\.mdx$/g, '') === lesson);
    const text = fs.readFileSync(`concepts/${dir}/${file}`, 'utf8').replace(/```[\s\S]*?```/g, '');
    return new Set([...text.matchAll(/^#{2,4} (.+)$/gm)].map((m) => slug(m[1])));
  };
  for (const [from, {to, sections}] of Object.entries(MOVED_SECTIONS)) {
    const now = headings(to);
    const before = headings(from);
    for (const x of sections) {
      assert.ok(now.has(x), `${to}#${x} does not exist`);
      assert.ok(!before.has(x), `${from}#${x} still exists`);
    }
  }
  assert.equal(currentSectionPage('/concepts/backtracking/classic-problems', 'sudoku'), '/concepts/backtracking/tours-assignments-and-sudoku');
  assert.equal(currentSectionPage('/concepts/backtracking/classic-problems', 'n-queens'), '/concepts/backtracking/classic-problems');
});

test('practice results travel with the rest, and merging does not count them twice', () => {
  const s = (right, total) => ({right, total, last: [1, 0]});
  const a = {...A, practice: {loops: s(5, 8), queens: s(1, 2)}};
  const b = {...B, practice: {loops: s(9, 12), 'lcs-cell': s(2, 2)}};
  assert.deepEqual(parseExport(JSON.stringify(buildExport(a))).practice, a.practice);
  assert.deepEqual(mergeData(a, b).practice, {loops: s(9, 12), queens: s(1, 2), 'lcs-cell': s(2, 2)});
  assert.deepEqual(mergeData(a, a).practice, a.practice);
  assert.equal(summarize(a).practice, 10);
});

test('data without practice keep the same digest as before it existed', async () => {
  assert.equal('practice' in sanitizeData(A), false);
  assert.equal(await digestData(A), await digestData({...A, practice: {}}));
  assert.deepEqual(Object.keys(sanitizeData(A)), ['completedLessons', 'studyDays', 'later', 'flashcards', 'questions']);
});

test('the study path travels too: the most advanced step wins', async () => {
  const a = {...A, studyPath: {active: 'graphs', at: {graphs: 4, exam: 1}}};
  const b = {...B, studyPath: {active: 'exam', at: {exam: 6, 'from-scratch': 2}}};
  assert.deepEqual(parseExport(JSON.stringify(buildExport(a))).studyPath, {active: 'graphs', at: {exam: 1, graphs: 4}});
  assert.deepEqual(mergeData(a, b).studyPath, {active: 'graphs', at: {exam: 6, 'from-scratch': 2, graphs: 4}});
  assert.equal(mergeData(A, b).studyPath.active, 'exam');
  assert.deepEqual(sanitizeData({studyPath: {active: 'x', at: {graphs: -1, 'B!': 2}}}).studyPath, undefined);
  assert.equal(await digestData(A), await digestData({...A, studyPath: {active: null, at: {}}}));
});
