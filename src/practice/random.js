/**
 * Random numbers with a seed: the same seed always gives the same questions,
 * in any browser. That is what makes an exam code possible.
 */

/** Turns a text into a 32-bit number (FNV-1a). */
export function hashText(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Generator with helpers for the questions (mulberry32). */
export function makeRandom(seed) {
  let s = hashText(String(seed));
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min, max) => min + Math.floor(next() * (max - min + 1)); // both included
  const pick = (list) => list[int(0, list.length - 1)];
  const shuffle = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = int(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  /** `n` different integers between min and max. */
  const distinct = (n, min, max) => {
    const set = new Set();
    while (set.size < n) set.add(int(min, max));
    return [...set];
  };
  return {next, int, pick, shuffle, distinct, chance: (p) => next() < p};
}
