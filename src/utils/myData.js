/**
 * "My study": everything the site keeps about a student, which lives only in
 * this browser (localStorage). Export it to a file, import it on another
 * computer (adding to or replacing what is there), or delete it.
 *
 * The functions that build, check and merge the data are pure, so they can be
 * tested without a browser; the ones that read or write the browser storage
 * are at the end.
 */
import {currentPage} from '../data/movedPages.js';
import {sanitizeStats} from '../practice/engine.js';
import {sanitize as sanitizeFlashcards} from './leitner.js';

export const FORMAT = 'learnalgorithms.dev/my-study';
export const FORMAT_VERSION = 1;

/** Browser storage keys of each kind of data (they must match the rest of the site). */
export const KEYS = {
  completedLessons: 'learnalgorithms:completed-lessons:v1',
  studyDays: 'learnalgorithms:study-days:v1',
  later: 'learnalgorithms:later:v1',
  flashcards: 'la.flashcards.leitner:v1',
  questions: 'learnalgorithms:questions:v1',
  practice: 'learnalgorithms:practice:v1',
  studyPath: 'learnalgorithms:study-path:v1',
};

/** Events that the rest of the site listens to, to refresh after an import. */
const EVENTS = ['learnalgorithms:progress-changed', 'la:later-changed', 'la:questions-changed', 'la:study-path-changed'];

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const TICKET_RE = /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/;
const MAX_QUESTIONS = 20;

export function emptyData() {
  return {completedLessons: [], studyDays: [], later: [], flashcards: {}, questions: [], practice: {}, studyPath: {active: null, at: {}}};
}

const isString = (x) => typeof x === 'string';

/** Steps of the study paths. It does not depend on the paths that exist now, so that the signature of an export is valid after changing them. */
function sanitizeSteps(raw) {
  const at = Object.fromEntries(Object.entries(raw?.at && typeof raw.at === 'object' ? raw.at : {})
    .filter(([id, n]) => /^[a-z-]{1,30}$/.test(id) && Number.isInteger(n) && n >= 0 && n < 100)
    .sort(([a], [b]) => (a < b ? -1 : 1)).slice(0, 20));
  return {active: isString(raw?.active) && raw.active in at ? raw.active : null, at};
}

/** Keeps only well-formed entries, so a damaged or edited file cannot break the site. */
export function sanitizeData(raw) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const list = (x) => (Array.isArray(x) ? x : []);
  const practice = sanitizeStats(d.practice);
  const studyPath = sanitizeSteps(d.studyPath);
  return {
    completedLessons: [...new Set(list(d.completedLessons).filter((p) => isString(p) && p.startsWith('/')))],
    studyDays: [...new Set(list(d.studyDays).filter((x) => isString(x) && DAY_RE.test(x)))].sort(),
    later: list(d.later).filter((x) => x && isString(x.page) && isString(x.anchor)),
    flashcards: sanitizeFlashcards(d.flashcards),
    questions: list(d.questions).filter((q) => q && isString(q.ticket) && TICKET_RE.test(q.ticket)),
    // only when there is something, so that the signature of older exports is still valid
    ...(Object.keys(practice).length ? {practice} : {}),
    ...(Object.keys(studyPath.at).length ? {studyPath} : {}),
  };
}

/** The file that "Export" downloads. */
export function buildExport(data, now = new Date()) {
  return {format: FORMAT, version: FORMAT_VERSION, exportedAt: now.toISOString(), data: sanitizeData(data)};
}

/** SHA-256 (hex) of the data in canonical form: what the signature of an export covers. */
export async function digestData(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(sanitizeData(data)));
  const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Checks that an export has not been edited: the digest of its data must match
 * the one inside its signed progress, and the API must accept the signature.
 * `verify` is the API check (verifyProgressBadge). Throws a readable error.
 */
export async function checkExportSignature(text, verify) {
  const data = parseExport(text);
  const json = JSON.parse(text);
  const proof = json.progress;
  const invalid = 'The file was modified or is not signed by learnalgorithms.dev, so it cannot be imported.';
  if (!proof || !proof.payload || proof.payload.dataDigest !== (await digestData(data))) throw new Error(invalid);
  let ok;
  try {
    ok = await verify(proof);
  } catch {
    throw new Error('The file could not be checked right now. Please try again later.');
  }
  if (!ok) throw new Error(invalid);
  return data;
}

/** Reads an exported file; throws a readable error if it is not one. */
export function parseExport(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('The file is not a valid export of learnalgorithms.dev.');
  }
  if (!json || json.format !== FORMAT) {
    throw new Error('The file is not a valid export of learnalgorithms.dev.');
  }
  if (Number(json.version) > FORMAT_VERSION) {
    throw new Error('The file comes from a newer version of the site. Reload the page and try again.');
  }
  return sanitizeData(json.data);
}

/** Best of two flashcard entries: the higher box; on a tie, the earlier review. */
function betterCard(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (a.box !== b.box) return a.box > b.box ? a : b;
  return a.due <= b.due ? a : b;
}

/**
 * Results of practice by type of question: the browser where it was practiced
 * more. Adding them up would count twice what had already been imported.
 */
function mergePractice(a = {}, b = {}) {
  const out = {...a};
  for (const [type, s] of Object.entries(b)) if (!out[type] || s.total > out[type].total) out[type] = s;
  return out;
}

/** The most advanced step of each study path; the one being followed here, or, if there is none, the imported one. */
function mergeSteps(a, b) {
  const at = {...a?.at};
  for (const [id, n] of Object.entries(b?.at || {})) at[id] = Math.max(at[id] ?? 0, n);
  return {active: a?.active || b?.active || null, at};
}

const answered = (q) => q && q.status === 'answered';

/** Adds the imported data to the current data, without losing anything from either. */
export function mergeData(current, incoming) {
  const a = sanitizeData(current);
  const b = sanitizeData(incoming);

  const later = [...a.later];
  for (const item of b.later) {
    if (!later.some((x) => x.page === item.page && x.anchor === item.anchor)) later.push(item);
  }

  const flashcards = {...a.flashcards};
  for (const [id, entry] of Object.entries(b.flashcards)) flashcards[id] = betterCard(flashcards[id], entry);

  // One entry per ticket; keep the one that already has the answer.
  const byTicket = new Map();
  for (const q of [...a.questions, ...b.questions]) {
    const prev = byTicket.get(q.ticket);
    if (!prev || (answered(q) && !answered(prev))) byTicket.set(q.ticket, q);
  }
  const questions = [...byTicket.values()]
    .sort((x, y) => String(y.askedAt || '').localeCompare(String(x.askedAt || '')))
    .slice(0, MAX_QUESTIONS);

  return sanitizeData({
    completedLessons: [...a.completedLessons, ...b.completedLessons],
    studyDays: [...a.studyDays, ...b.studyDays],
    later,
    flashcards,
    questions,
    practice: mergePractice(a.practice, b.practice),
    studyPath: mergeSteps(a.studyPath, b.studyPath),
  });
}

/** Counts shown before importing or deleting, so the student knows what is affected. */
export function summarize(data) {
  const d = sanitizeData(data);
  return {
    lessons: d.completedLessons.length,
    days: d.studyDays.length,
    later: d.later.length,
    flashcards: Object.keys(d.flashcards).length,
    questions: d.questions.length,
    practice: Object.values(d.practice || {}).reduce((n, s) => n + s.total, 0),
    paths: Object.keys(d.studyPath?.at || {}).length,
  };
}

// -- Browser storage --------------------------------------------------------

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function readAll() {
  if (typeof window === 'undefined') return emptyData();
  // Lessons that have moved to another chapter count with their new address.
  const lessons = readJson(KEYS.completedLessons, []);
  const later = readJson(KEYS.later, []);
  return sanitizeData({
    completedLessons: Array.isArray(lessons) ? lessons.map(currentPage) : [],
    studyDays: readJson(KEYS.studyDays, []),
    later: Array.isArray(later) ? later.map((x) => (x ? {...x, page: currentPage(x.page)} : x)) : [],
    flashcards: readJson(KEYS.flashcards, {}),
    questions: readJson(KEYS.questions, []),
    practice: readJson(KEYS.practice, {}),
    studyPath: readJson(KEYS.studyPath, {}),
  });
}

function notify() {
  for (const name of EVENTS) window.dispatchEvent(new Event(name));
}

export function writeAll(data) {
  const d = sanitizeData(data);
  for (const [field, key] of Object.entries(KEYS)) {
    window.localStorage.setItem(key, JSON.stringify(d[field] ?? {}));
  }
  notify();
}

export function deleteAll() {
  for (const key of Object.values(KEYS)) window.localStorage.removeItem(key);
  // Old flashcard keys, which the flashcards page would otherwise migrate back.
  window.localStorage.removeItem('la.flashcards.mastered:v1');
  window.localStorage.removeItem('la.flashcards.review:v1');
  notify();
}
