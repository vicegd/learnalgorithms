/**
 * Pieces shared by the question generators.
 *
 * Text uses a tiny markup, drawn by src/components/Practice/RichText.jsx:
 * **bold**, `code`, ^(superscript), _(subscript) and [link text](/address).
 */

export const LANGS = ['java', 'python', 'javascript'];

/** An array as the reader sees it: 4 7 1 3 */
export const row = (list) => list.join(' ');

/** Thousands separators, without depending on the language of the browser. */
export const num = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/**
 * Multiple choice. `wrong` is a list of {text, why}, the most instructive
 * first: repeated ones, and those equal to the right answer, are dropped.
 */
export function choices(rng, right, wrong, {size = 4} = {}) {
  const seen = new Set([right]);
  const options = [];
  for (const w of wrong) {
    if (!w || seen.has(w.text) || options.length === size - 1) continue;
    seen.add(w.text);
    options.push({text: w.text, why: w.why || ''});
  }
  const all = rng.shuffle([{text: right, correct: true}, ...options]);
  return {kind: 'choice', options: all.map(({text, why = ''}) => ({text, why})), correct: all.findIndex((o) => o.correct)};
}

/** A whole number that the reader types. */
export const number = (value) => ({kind: 'number', correct: value});

// -- Complexity classes: n^p · (log n)^q ------------------------------------

const POWER = {0: '', 1: 'n', 2: 'n²', 3: 'n³', 4: 'n⁴', 0.5: '√n'};

export function bigO({p, q = 0}) {
  const power = p in POWER ? POWER[p] : `n^(${p})`;
  const log = q === 0 ? '' : q === 1 ? 'log n' : 'log² n';
  return `O(${[power, log].filter(Boolean).join(' ') || '1'})`;
}

export const maxClass = (a, b) => (a.p > b.p || (a.p === b.p && (a.q || 0) >= (b.q || 0)) ? a : b);
export const timesClass = (a, b) => ({p: a.p + b.p, q: (a.q || 0) + (b.q || 0)});
