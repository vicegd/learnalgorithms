/**
 * Tables, figures, formulas and code that are wider than the screen scroll
 * sideways. With tabindex="0" they can also be scrolled with the keyboard.
 */
const WIDE = '.theme-doc-markdown table, .theme-doc-markdown figure, .theme-doc-markdown .katex-display, .theme-doc-markdown pre';

function mark() {
  document.querySelectorAll(WIDE).forEach((el) => {
    const scrolls = el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible';
    if (scrolls && !el.hasAttribute('tabindex')) { el.tabIndex = 0; el.dataset.wide = ''; }
    if (!scrolls && 'wide' in el.dataset) { el.removeAttribute('tabindex'); delete el.dataset.wide; }
  });
}

let timer;
const later = (ms) => { clearTimeout(timer); timer = setTimeout(mark, ms); };
if (typeof window !== 'undefined') window.addEventListener('resize', () => later(300));

export function onRouteDidUpdate() { later(400); }
