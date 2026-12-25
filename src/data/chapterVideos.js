/**
 * Short chapter overview videos hosted on YouTube.
 * Keyed by chapter slug (without the /concepts/ prefix) (the chapters of Part 0 and the analysis chapter have none yet).
 *
 * Set `youtube` to a YouTube URL (e.g. "https://youtu.be/..." or "https://www.youtube.com/watch?v=...")
 * or a bare 11-character video ID once published.
 */
export const CHAPTER_VIDEOS = {
  'principles-of-algorithmics': {
    title: 'Video summary: Principles of Algorithmics',
    youtube: 'https://youtu.be/_7QtJ763Ug4',
  },
  'sorting': {
    title: 'Video summary: Sorting',
    youtube: 'https://youtu.be/8dFJDrWpGl4',
  },
  'brute-force': {
    title: 'Video summary: Brute Force',
    youtube: 'https://youtu.be/q-49V6aXmpE',
  },
  'divide-and-conquer': {
    title: 'Video summary: Divide and Conquer',
    youtube: 'https://youtu.be/bib3NF-UQmk',
  },
  'greedy-algorithms': {
    title: 'Video summary: Greedy Algorithms',
    youtube: 'https://youtu.be/wDf2Rc2DvK4',
  },
  'dynamic-programming': {
    title: 'Video summary: Dynamic Programming',
    youtube: 'https://youtu.be/QMBn06lIzjY',
  },
  'backtracking': {
    title: 'Video summary: Backtracking',
    youtube: 'https://youtu.be/k5QL_Vr9ewk',
  },
  'branch-and-bound': {
    title: 'Video summary: Branch and Bound',
    youtube: 'https://youtu.be/Ssq9cNfMczE',
  },
  'synthesis': {
    title: 'Video summary: Choosing a Technique',
    youtube: 'https://youtu.be/ehYB9k7x__Y',
  },
  'parallel-algorithms': {
    title: 'Video summary: Parallel Algorithms',
    youtube: 'https://youtu.be/Pa82TBR7T90',
  },
  'mathematical-background': {
    title: 'Video summary: Mathematical Background',
    youtube: 'https://youtu.be/os8FKD0hjXA',
  },
};

/** Extract an 11-character YouTube video ID from a URL or bare ID. */
export function extractYoutubeId(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const m = trimmed.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?.*v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/,
  );
  return m ? m[1] : null;
}

/** Normalize a chapter permalink like "/concepts/sorting/" to its slug "sorting". */
export function slugFromPermalink(permalink) {
  if (!permalink) return '';
  return permalink.replace(/^\/concepts\//, '').replace(/^\/|\/$/g, '');
}
