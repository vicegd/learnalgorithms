/**
 * Searching for a pattern in a text, recorded step by step for /visualizer.
 * Frame: {text, shift, at (position of the pattern being compared), state
 * ('ok' | 'bad' | ''), known (letters that are not compared again), found:
 * [positions], comparisons, border, line (of the pseudocode, see code.js), ask (a
 * question for the mode "Predict")}.
 */
import {borders} from '../practice/further.js';

export const MAX_TEXT = 16;
export const MAX_PATTERN = 7;

export function readText(text, pattern) {
  const t = String(text || '').trim().toLowerCase(); const p = String(pattern || '').trim().toLowerCase();
  const ok = (x, max) => x.length > 0 && x.length <= max && /^[a-z0-9]+$/.test(x);
  return ok(t, MAX_TEXT) && ok(p, MAX_PATTERN) && p.length <= t.length ? {text: t, pattern: p} : null;
}

export function naive({text, pattern}) {
  const frames = []; const found = []; let comparisons = 0;
  const frame = (msg, rest) => frames.push({text: msg, known: 0, state: '', found: [...found], comparisons, ...rest});
  frame('Place the pattern at the beginning of the text.', {shift: 0, line: 'init'});
  for (let i = 0; i + pattern.length <= text.length; i += 1) {
    let j = 0;
    for (; j < pattern.length; j += 1) {
      comparisons += 1;
      const same = text[i + j] === pattern[j];
      frame(same ? `Position ${i + j}: “${pattern[j]}” matches.` : `Position ${i + j}: “${text[i + j]}” is not “${pattern[j]}”.`, {line: 'cmp', shift: i, at: j, state: same ? 'ok' : 'bad'});
      if (!same) break;
    }
    if (j === pattern.length) { found.push(i); frame(`The whole pattern matches: found at position ${i}.`, {shift: i, line: 'found'}); }
    if (i + pattern.length < text.length) frame('Move one position, and forget everything we have read.', {shift: i + 1, line: 'move'});
  }
  frame(`The end of the text, with ${comparisons} comparisons. ${found.length ? `Found at: ${found.join(', ')}.` : 'It is not there.'}`, {shift: text.length - pattern.length, end: true, line: 'end'});
  return frames;
}

export function kmp({text, pattern}) {
  const border = borders(pattern);
  const frames = []; const found = []; let comparisons = 0; let matched = 0;
  const frame = (msg, rest) => frames.push({text: msg, state: '', found: [...found], comparisons, border, ...rest});
  frame('First, the border of each beginning of the pattern: how much of its end is also its beginning.', {line: 'init', shift: 0, known: 0});
  for (let i = 0; i < text.length; i += 1) {
    for (;;) {
      comparisons += 1;
      const same = text[i] === pattern[matched];
      frame(same ? `Position ${i}: “${text[i]}” matches. That makes ${matched + 1}.` : `Position ${i}: “${text[i]}” is not “${pattern[matched]}”, after ${matched} that matched.`, {line: 'cmp', shift: i - matched, known: matched, at: matched, state: same ? 'ok' : 'bad'});
      if (same) { matched += 1; break; }
      if (matched === 0) break;
      const kept = border[matched - 1];
      frame(kept ? `The border of the ${matched} letters is ${kept}: move ${matched - kept}, and keep ${kept} without comparing them again.` : `Those ${matched} ${matched === 1 ? 'letter has' : 'letters have'} no border: move the pattern after them.`, {shift: i - kept, known: kept, line: 'move', ask: {q: `${matched} ${matched === 1 ? 'letter' : 'letters'} matched before the mismatch. How many positions does the pattern move?`, number: matched - kept}});
      matched = kept;
    }
    if (matched === pattern.length) {
      found.push(i - matched + 1);
      frame(`The whole pattern matches: found at position ${i - matched + 1}.`, {line: 'found', shift: i - matched + 1, known: matched});
      matched = border[matched - 1];
    }
  }
  frame(`The end of the text, with ${comparisons} comparisons, and without ever going back. ${found.length ? `Found at: ${found.join(', ')}.` : 'It is not there.'}`, {shift: text.length - matched, known: matched, end: true, line: 'end'});
  return frames;
}

export const TEXT_ALGORITHMS = {
  naive: {name: 'Brute force', idea: 'Tries the pattern at each position of the text. After a mismatch, it moves one position and starts again.', lesson: '/concepts/brute-force/brute-force-and-exhaustive-search#example-naive-string-matching', data: {text: 'abababcab', pattern: 'ababc'}, run: naive},
  kmp: {name: 'Knuth–Morris–Pratt', idea: 'After a mismatch, the border of what matched says how far to move, and the text is never read again.', lesson: '/concepts/graphs-text-and-geometry/searching-in-text#knuthmorrispratt', data: {text: 'abababcab', pattern: 'ababc'}, run: kmp},
};
