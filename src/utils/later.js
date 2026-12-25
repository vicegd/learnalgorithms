/**
 * "Later" bookmarks: sections and subsections that the student decides to
 * come back to. Stored only in this browser; an anonymous count of marks per
 * section is sent with the usual telemetry so the teacher can see which parts
 * are the hardest.
 */
import {trackEvent} from '@site/src/telemetry';
import {currentSectionPage} from '../data/movedPages.js';

const KEY = 'learnalgorithms:later:v1';
const REVIEW_KEY = 'learnalgorithms:later-review:v1'; // sessionStorage
export const LATER_EVENT = 'la:later-changed';

export function normalizePage(pathname) {
  const p = (pathname || '').replace(/\/+$/, '');
  return p || '/';
}

export function loadLater() {
  if (typeof window === 'undefined') return [];
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    return Array.isArray(list)
      ? list.filter((x) => x && x.page && x.anchor).map((x) => ({...x, page: currentSectionPage(x.page, x.anchor)}))
      : [];
  } catch {
    return [];
  }
}

function save(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage disabled */
  }
  window.dispatchEvent(new Event(LATER_EVENT));
}

export function isLater(page, anchor, list = loadLater()) {
  return list.some((x) => x.page === page && x.anchor === anchor);
}

export function addLater(item) {
  const list = loadLater().filter((x) => !(x.page === item.page && x.anchor === item.anchor));
  list.push({...item, addedAt: new Date().toISOString().slice(0, 10)});
  save(list);
  trackEvent('section_later', {anchor: item.anchor, title: item.title}, item.page);
}

/** reason: 'done' (understood, from the review) or 'remove' (unmarked). */
export function removeLater(page, anchor, reason = 'remove') {
  const list = loadLater();
  const item = list.find((x) => x.page === page && x.anchor === anchor);
  if (!item) return;
  save(list.filter((x) => x !== item));
  trackEvent(reason === 'done' ? 'section_later_done' : 'section_later_remove',
    {anchor, title: item.title}, page);
}

/** Items sorted in course order (lesson order, then position in the lesson). */
export function sortLater(list, lessonOrder = {}) {
  return [...list].sort((a, b) => {
    const la = lessonOrder[a.page] ?? 1e9;
    const lb = lessonOrder[b.page] ?? 1e9;
    if (la !== lb) return la - lb;
    if (a.page !== b.page) return a.page.localeCompare(b.page);
    return (a.position ?? 0) - (b.position ?? 0);
  });
}

export function hrefOf(item) {
  return `${item.page}#${item.anchor}`;
}

// -- review mode: a sequence of items to visit one by one (sessionStorage) ----

export function getReview() {
  if (typeof window === 'undefined') return null;
  try {
    const r = JSON.parse(window.sessionStorage.getItem(REVIEW_KEY) || 'null');
    return r && Array.isArray(r.queue) ? r : null;
  } catch {
    return null;
  }
}

export function setReview(review) {
  try {
    if (review) window.sessionStorage.setItem(REVIEW_KEY, JSON.stringify(review));
    else window.sessionStorage.removeItem(REVIEW_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(LATER_EVENT));
}

export function startReview(items) {
  if (!items.length) return;
  const queue = items.map((x) => ({page: x.page, anchor: x.anchor, title: x.title, lesson: x.lesson}));
  setReview({queue, index: 0, total: queue.length});
  window.location.assign(hrefOf(queue[0]));
}
