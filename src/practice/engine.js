/**
 * Practice: questions generated in the browser, each with its answer and its
 * explanation. A question is given by its type and a seed, so the same seed
 * always gives the same question (that is what an exam code uses).
 *
 * To add a type of question: write its generator ({id, topic, title, lesson,
 * make(rng)}) in one of the files of this folder and add it to GENERATORS. The
 * tests (tests/practice.test.mjs) check all the types with many seeds.
 */
import * as analysis from './analysis.js';
import * as structures from './structures.js';
import * as sorting from './sorting.js';
import * as techniques from './techniques.js';
import * as maths from './maths.js';
import * as further from './further.js';
import {TRAP_GENERATORS, hardProblems, technique} from './bank.js';
import {makeRandom} from './random.js';

/** Topics, in the order of the course. The codes of the exams depend on their positions: add new ones at the end. */
export const TOPICS = [
  {id: 'basics', label: 'Recursion and data structures'},
  {id: 'analysis', label: 'Analysis and complexity'},
  {id: 'sorting', label: 'Sorting'},
  {id: 'brute', label: 'Brute force'},
  {id: 'dc', label: 'Divide and conquer'},
  {id: 'greedy', label: 'Greedy algorithms'},
  {id: 'dp', label: 'Dynamic programming'},
  {id: 'backtracking', label: 'Backtracking'},
  {id: 'bnb', label: 'Branch and bound'},
  {id: 'choosing', label: 'Choosing a technique'},
  {id: 'parallel', label: 'Parallel algorithms'},
  {id: 'maths', label: 'Mathematics'},
  // chapters 14 to 17: they have to be asked for
  {id: 'large', label: 'Large data and online decisions', further: true},
  {id: 'advanced', label: 'Advanced data structures', further: true},
  {id: 'further', label: 'Graphs, text and geometry', further: true},
  {id: 'random', label: 'Randomness and approximation', further: true},
];
/** The topics of a course on algorithms: the ones chosen at the beginning. */
export const CORE_TOPICS = TOPICS.filter((t) => !t.further).map((t) => t.id);

const isGenerator = (x) => x && typeof x === 'object' && typeof x.make === 'function';
const order = Object.fromEntries(TOPICS.map((t, i) => [t.id, i]));
export const GENERATORS = [
  ...[analysis, structures, sorting, techniques, maths, further].flatMap((m) => Object.values(m).filter(isGenerator)),
  technique, hardProblems, ...TRAP_GENERATORS,
].sort((a, b) => order[a.topic] - order[b.topic]);

const BY_ID = new Map(GENERATORS.map((g) => [g.id, g]));

export function makeQuestion(type, seed) {
  const g = BY_ID.get(type);
  if (!g) throw new Error(`Unknown type of question: ${type}`);
  return {type, topic: g.topic, title: g.title, lesson: g.lesson, seed, ...g.make(makeRandom(`${type}:${seed}`))};
}

/** What the reader typed, as a number (accepts −5, 1,024 and spaces), or null. */
export function readNumber(text) {
  const t = String(text).trim().replace(/[−–]/g, '-').replace(/[\s,]/g, '');
  return /^-?\d+$/.test(t) ? Number(t) : null;
}

export function isRight(question, answer) {
  return question.kind === 'number' ? readNumber(answer) === question.correct : answer === question.correct;
}

/** The right answer, as text. */
export const answerText = (q) => (q.kind === 'number' ? String(q.correct) : q.options[q.correct].text);

// -- Practice ----------------------------------------------------------------

/**
 * Chooses the next type: any of the topics, but those that the reader misses
 * more often come up more, and the last ones do not repeat.
 */
export function nextType(topics, stats, recent, random = Math.random) {
  const pool = GENERATORS.filter((g) => topics.includes(g.topic));
  const fresh = pool.filter((g) => !recent.slice(0, Math.min(4, pool.length - 1)).includes(g.id));
  // a topic does not get more questions for having more types
  const perTopic = {};
  for (const g of fresh) perTopic[g.topic] = (perTopic[g.topic] || 0) + 1;
  const weight = (g) => {
    const s = stats[g.id];
    const need = !s || !s.total ? 1.5 : 1 + 2 * (1 - s.last.reduce((a, b) => a + b, 0) / s.last.length);
    return need / perTopic[g.topic];
  };
  const list = fresh.map((g) => [g, weight(g)]);
  let x = random() * list.reduce((s, [, w]) => s + w, 0);
  for (const [g, w] of list) { x -= w; if (x <= 0) return g.id; }
  return list.at(-1)[0].id;
}

// -- Exams -------------------------------------------------------------------

export const EXAM_SIZES = [5, 10, 15, 20];

/** The code of an exam carries its topics, its size and its seed: "FFF-10-K3QX8". */
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export function newExamCode(topics, size, random = Math.random) {
  const mask = TOPICS.reduce((m, t, i) => (topics.includes(t.id) ? m | (1 << i) : m), 0);
  const seed = Array.from({length: 5}, () => ABC[Math.floor(random() * ABC.length)]).join('');
  return `${mask.toString(16).toUpperCase()}-${size}-${seed}`;
}

export function readExamCode(code) {
  const m = /^([0-9A-F]{1,4})-(\d{1,2})-([2-9A-HJKMNP-Z]{5})$/.exec(String(code || '').trim().toUpperCase());
  if (!m) return null;
  const mask = parseInt(m[1], 16);
  const topics = TOPICS.filter((_, i) => mask & (1 << i)).map((t) => t.id);
  const size = Number(m[2]);
  if (!topics.length || mask >= 1 << TOPICS.length || !EXAM_SIZES.includes(size)) return null;
  return {code: `${mask.toString(16).toUpperCase()}-${size}-${m[3]}`, topics, size, seed: m[3]};
}

/** The questions of an exam: the topics in turn, without repeating a question. */
export function makeExam(code) {
  const exam = readExamCode(code);
  if (!exam) return null;
  const rng = makeRandom(exam.code);
  const queues = exam.topics.map((t) => rng.shuffle(GENERATORS.filter((g) => g.topic === t)));
  const turn = rng.shuffle(queues.map((_, i) => i));
  const used = new Set(); const texts = new Set(); const picked = [];
  for (let i = 0; picked.length < exam.size && i < 500; i += 1) {
    const q = queues[turn[i % turn.length]];
    const g = q[Math.floor(i / turn.length) % q.length];
    const question = makeQuestion(g.id, `${exam.seed}${i}`);
    const key = question.text + JSON.stringify(question.code || question.table || '');
    if (used.has(key) || texts.has(key)) continue;
    used.add(key); picked.push(question);
  }
  // in the order of the course
  picked.sort((a, b) => order[a.topic] - order[b.topic]);
  return {...exam, questions: picked};
}

// -- Results kept in the browser ----------------------------------------------

const LAST = 8;

export function sanitizeStats(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const g of GENERATORS) {
    const s = raw[g.id];
    if (!s || !Number.isInteger(s.total) || !Number.isInteger(s.right) || s.total < 1 || s.right < 0 || s.right > s.total) continue;
    const last = (Array.isArray(s.last) ? s.last : []).filter((x) => x === 0 || x === 1).slice(-LAST);
    out[g.id] = {right: s.right, total: s.total, last: last.length ? last : [s.right === s.total ? 1 : 0]};
  }
  return out;
}

export function addResult(stats, type, right) {
  const s = stats[type] || {right: 0, total: 0, last: []};
  return {...stats, [type]: {right: s.right + (right ? 1 : 0), total: s.total + 1, last: [...s.last, right ? 1 : 0].slice(-LAST)}};
}

/** Results by topic, for the summary. */
export function byTopic(stats) {
  return TOPICS.map((t) => {
    const own = GENERATORS.filter((g) => g.topic === t.id).map((g) => stats[g.id]).filter(Boolean);
    return {...t, right: own.reduce((s, x) => s + x.right, 0), total: own.reduce((s, x) => s + x.total, 0)};
  });
}
