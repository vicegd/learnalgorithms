/**
 * The study path that the reader is following (src/data/studyPaths.js), and the
 * step of each one. Only in this browser: {active: id or null, at: {id: step}}, and small: true
 * when the reader has made the bar small.
 */
import {STUDY_PATHS} from '../data/studyPaths.js';

export const PATH_KEY = 'learnalgorithms:study-path:v1';
const EVENT = 'la:study-path-changed';

/** Whatever was stored → a valid state. A step equal to the number of steps means that the path is finished. */
export function sanitizePath(value) {
  const at = {};
  for (const p of STUDY_PATHS) {
    const n = value?.at?.[p.id];
    if (Number.isInteger(n) && n >= 0) at[p.id] = Math.min(n, p.steps.length);
  }
  const active = STUDY_PATHS.some((p) => p.id === value?.active) && at[value.active] < STUDY_PATHS.find((p) => p.id === value.active).steps.length ? value.active : null;
  return {active, at, ...(value?.small === true ? {small: true} : {})};
}

export function readPath() {
  try { return sanitizePath(JSON.parse(window.localStorage.getItem(PATH_KEY))); } catch { return sanitizePath(null); }
}

export function writePath(state) {
  try { window.localStorage.setItem(PATH_KEY, JSON.stringify(sanitizePath(state))); } catch { /* storage disabled */ }
  window.dispatchEvent(new Event(EVENT));
}

export function onPathChange(f) {
  window.addEventListener(EVENT, f);
  window.addEventListener('storage', f);
  return () => { window.removeEventListener(EVENT, f); window.removeEventListener('storage', f); };
}

/** Stops following a path, and forgets its step. The completed lessons are kept. */
export function forgetPath(state, id) {
  const {[id]: _, ...at} = state.at;
  return sanitizePath({...state, active: state.active === id ? null : state.active, at});
}

/** Starts the path, or goes on with it, in one of its steps. */
export const goToStep = (state, id, step) => sanitizePath({...state, active: id, at: {...state.at, [id]: step}});
