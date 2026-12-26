/** The icons of the visualizer (24 × 24). They inherit the color of the text. */
import React from 'react';

const PATHS = {
  play: <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none" />,
  pause: <path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z" fill="currentColor" stroke="none" />,
  again: <><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" /><path d="M4.5 3.5V8H9" /></>,
  next: <path d="m9 5 7 7-7 7" />,
  back: <path d="m15 5-7 7 7 7" />,
  start: <><path d="m18 5-7 7 7 7" /><path d="M6 5v14" /></>,
  jump: <><path d="m6 5 7 7-7 7" /><path d="M18 5v14" /></>,
  full: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" /></>,
  ask: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.3a2.6 2.6 0 1 1 3.7 2.5c-.8.4-1.2.9-1.2 1.7" /><path d="M12 16.7v.1" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13 7 4 4" /></>,
  dice: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8.5 8.5v.1M15.5 8.5v.1M12 12v.1M8.5 15.5v.1M15.5 15.5v.1" strokeWidth="2.6" /></>,
  book: <><path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2z" /><path d="M12 6v14" /></>,
  grid: <path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  // the categories
  arrays: <><path d="M3 8.5h18v7H3zM9 8.5v7M15 8.5v7" /></>,
  sorting: <path d="M5 20v-5M10 20v-9M15 20V8M20 20V4" strokeWidth="3" />,
  structures: <><circle cx="12" cy="5.5" r="2.6" /><circle cx="6" cy="17.5" r="2.6" /><circle cx="18" cy="17.5" r="2.6" /><path d="M10.7 7.9 7.3 15M13.3 7.9l3.4 7.1" /></>,
  recursion: <><rect x="3" y="3" width="18" height="18" rx="2.5" /><rect x="7" y="7" width="10" height="10" rx="1.5" /><path d="M12 11.9v.2" strokeWidth="3" /></>,
  graphs: <><circle cx="5.5" cy="12" r="2.5" /><circle cx="17.5" cy="5.5" r="2.5" /><circle cx="17.5" cy="18.5" r="2.5" /><path d="m7.8 10.8 7.4-4M7.8 13.2l7.4 4M17.5 8v8" /></>,
  paths: <><circle cx="5" cy="19" r="2.2" /><path d="M7.2 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7.5M14 2l3 3-3 3" /></>,
  greedy: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><path d="M12 11.9v.2" strokeWidth="3" /></>,
  dp: <path d="M3.5 3.5h17v17h-17zM3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17" />,
  decisions: <><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>,
  advanced: <><path d="M12 3 3 8l9 5 9-5z" /><path d="m3 12.5 9 5 9-5M3 17l9 5 9-5" /></>,
  text: <path d="M4 7V4.5h16V7M12 4.5v15M9 19.5h6" />,
};

export default function VizIcon({name, size = 18}) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[name]}</svg>;
}
