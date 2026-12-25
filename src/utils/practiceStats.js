/** Results of /practice, kept only in this browser (shown in "My study"). */
import {sanitizeStats} from '../practice/engine.js';

export const PRACTICE_KEY = 'learnalgorithms:practice:v1';

export function loadStats() {
  if (typeof window === 'undefined') return {};
  try {
    return sanitizeStats(JSON.parse(window.localStorage.getItem(PRACTICE_KEY) || '{}'));
  } catch {
    return {};
  }
}

export function saveStats(stats) {
  try {
    window.localStorage.setItem(PRACTICE_KEY, JSON.stringify(stats));
  } catch {
    // private mode or storage full: the session goes on without saving
  }
}
