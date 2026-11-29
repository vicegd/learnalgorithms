/**
 * Anonymous private questions to the teacher.
 *
 * The tickets returned by the API are kept only in this browser (localStorage),
 * together with a copy of the question, so that the site can tell the student
 * when an answer arrives without asking for any personal data.
 */
export const API_BASE = 'https://api.learnalgorithms.dev';
export const MAX_QUESTION = 2000;
export const TICKET_RE = /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/;
export const CHANGED_EVENT = 'la:questions-changed';

const KEY = 'learnalgorithms:questions:v1';
const CHECKED_KEY = 'learnalgorithms:questions-checked:v1';
const CHECK_EVERY_MS = 15 * 60 * 1000;

function read() {
  if (typeof window === 'undefined') return [];
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter((q) => q && TICKET_RE.test(q.ticket)) : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage full or disabled: the student still has the ticket on screen */
  }
  window.dispatchEvent(new Event(CHANGED_EVENT));
}

export function loadQuestions() {
  return read();
}

export function normalizeTicket(raw) {
  return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
}

export function rememberQuestion(entry) {
  const list = read().filter((q) => q.ticket !== entry.ticket);
  list.unshift({status: 'pending', answer: null, seen: false, ...entry});
  write(list.slice(0, 20));
}

export function forgetQuestion(ticket) {
  write(read().filter((q) => q.ticket !== ticket));
}

export function markAnswersSeen() {
  const list = read();
  if (list.some((q) => q.status === 'answered' && !q.seen)) {
    write(list.map((q) => (q.status === 'answered' ? {...q, seen: true} : q)));
  }
}

export function unseenAnswers(list = read()) {
  return list.filter((q) => q.status === 'answered' && !q.seen);
}

export async function askQuestion({question, page, elapsed, website}) {
  const res = await fetch(`${API_BASE}/questions`, {
    method: 'POST',
    mode: 'cors',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({question, page: page || null, elapsed, website}),
  });
  if (res.status === 429) throw new Error('Too many questions from this network. Please try again later.');
  if (!res.ok) throw new Error('The question could not be sent. Please try again.');
  return res.json();
}

/**
 * Ask the API for the status of every stored ticket and merge the answers.
 * `force` skips the 15-minute throttle (used on the /ask page).
 */
export async function refreshQuestions({force = false} = {}) {
  const list = read();
  const tickets = list.map((q) => q.ticket);
  if (tickets.length === 0) return list;
  if (!force) {
    if (!list.some((q) => q.status !== 'answered')) return list;
    const last = Number(window.localStorage.getItem(CHECKED_KEY) || 0);
    if (Date.now() - last < CHECK_EVERY_MS) return list;
  }
  try {
    window.localStorage.setItem(CHECKED_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
  const res = await fetch(`${API_BASE}/questions/status`, {
    method: 'POST',
    mode: 'cors',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({tickets}),
  });
  if (!res.ok) return list;
  const {questions = []} = await res.json();
  const byTicket = new Map(questions.map((q) => [q.ticket, q]));
  const merged = read().map((q) => {
    const remote = byTicket.get(q.ticket);
    if (!remote) return {...q, status: q.status === 'answered' ? q.status : 'unknown'};
    const changed = remote.status === 'answered' && remote.answer !== q.answer;
    return {
      ...q,
      page: q.page ?? remote.page,
      question: q.question || remote.question,
      status: remote.status,
      answer: remote.answer,
      answeredDay: remote.answeredDay,
      seen: changed ? false : q.seen,
    };
  });
  write(merged);
  return merged;
}

/** Look up a ticket typed by the student (e.g. one created on another device). */
export async function addTicket(rawTicket) {
  const ticket = normalizeTicket(rawTicket);
  if (!TICKET_RE.test(ticket)) throw new Error('That does not look like a valid code (format XXXX-XXXX-XXXX).');
  const res = await fetch(`${API_BASE}/questions/status`, {
    method: 'POST',
    mode: 'cors',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({tickets: [ticket]}),
  });
  if (!res.ok) throw new Error('The code could not be checked. Please try again.');
  const {questions = []} = await res.json();
  if (questions.length === 0) throw new Error('No question was found with that code.');
  const q = questions[0];
  rememberQuestion({
    ticket,
    page: q.page,
    question: q.question,
    askedAt: q.day,
    status: q.status,
    answer: q.answer,
    answeredDay: q.answeredDay,
    seen: false,
  });
}
