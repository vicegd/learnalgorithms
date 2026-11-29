// Spaced repetition for the flashcards with a Leitner system (five boxes).
// Pure functions, so they can be tested without a browser. The state lives
// only in the learner's localStorage: {cardId: {box: 1..5, due: 'YYYY-MM-DD'}}.

export const MAX_BOX = 5;
// Days until the next review once a card is placed in each box.
export const BOX_INTERVALS = {1: 1, 2: 2, 3: 4, 4: 8, 5: 16};

export function todayIso(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  return todayIso(new Date(y, m - 1, d + days));
}

export function daysBetween(fromIso, toIso) {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

// "I knew it": the card moves up one box and comes back later.
export function promote(state, id, today = todayIso()) {
  const box = Math.min(MAX_BOX, ((state[id] && state[id].box) || 0) + 1);
  return {...state, [id]: {box, due: addDays(today, BOX_INTERVALS[box])}};
}

// "I didn't know it": the card goes back to box 1 and comes back tomorrow.
export function demote(state, id, today = todayIso()) {
  return {...state, [id]: {box: 1, due: addDays(today, BOX_INTERVALS[1])}};
}

export function forget(state, id) {
  const next = {...state};
  delete next[id];
  return next;
}

export function isDue(state, id, today = todayIso()) {
  const entry = state[id];
  return Boolean(entry) && entry.due <= today;
}

export function isMastered(state, id) {
  return Boolean(state[id]) && state[id].box >= MAX_BOX;
}

// Builds the Leitner state from the old "mastered" / "needs review" lists,
// so that learners keep their progress after the update.
export function migrate(masteredIds = [], reviewIds = [], today = todayIso()) {
  const state = {};
  for (const id of reviewIds) state[id] = {box: 1, due: today};
  for (const id of masteredIds) state[id] = {box: MAX_BOX, due: addDays(today, BOX_INTERVALS[MAX_BOX])};
  return state;
}

export function sanitize(raw) {
  const state = {};
  if (!raw || typeof raw !== 'object') return state;
  for (const [id, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== 'object') continue;
    const box = Number(entry.box);
    if (!Number.isInteger(box) || box < 1 || box > MAX_BOX) continue;
    if (typeof entry.due !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.due)) continue;
    state[id] = {box, due: entry.due};
  }
  return state;
}
