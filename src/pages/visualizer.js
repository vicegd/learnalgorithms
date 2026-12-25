/**
 * /visualizer — the sorting algorithms of the course, step by step. The steps
 * come from src/practice/sorting.js, the same traces that make the questions of
 * /practice. Address: /visualizer?algorithm=insertion&data=5-2-9
 */
import React, {useEffect, useMemo, useState} from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {ALGORITHMS} from '@site/src/practice/sorting';
import styles from './visualizer.module.css';

const MIN = 2;
const MAX = 20;
const SPEEDS = [['Slow', 1500], ['Normal', 700], ['Fast', 250], ['Very fast', 70]];
const START = [14, 5, 11, 3, 18, 9, 7, 16, 2, 12];

const random = (n) => {
  const pool = Array.from({length: 20}, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
};
const KINDS = {
  random: ['Random', random],
  sorted: ['Already sorted', (n) => random(n).sort((a, b) => a - b)],
  reversed: ['In reverse', (n) => random(n).sort((a, b) => b - a)],
  almost: ['Almost sorted', (n) => { const a = random(n).sort((x, y) => x - y); if (n > 3) { const i = Math.floor(Math.random() * (n - 2)); [a[i], a[i + 2]] = [a[i + 2], a[i]]; } return a; }],
  repeated: ['With repetitions', (n) => Array.from({length: n}, () => 1 + Math.floor(Math.random() * 5) * 3)],
};

/** Numbers separated by spaces, commas or hyphens → the array, or null if it is not valid. */
function readData(text) {
  const parts = String(text || '').trim().split(/[\s,;-]+/).filter(Boolean);
  if (parts.length < MIN || parts.length > MAX || !parts.every((p) => /^\d{1,2}$/.test(p))) return null;
  return parts.map(Number);
}

function Bars({frame, max}) {
  const n = frame.a.length;
  const role = (i) => {
    if (frame.swap?.includes(i)) return 'swap';
    if (frame.compare?.includes(i)) return 'compare';
    if (frame.key === i) return 'key';
    if (frame.sorted.includes(i)) return 'sorted';
    if (frame.range && (i < frame.range[0] || i > frame.range[1])) return 'out';
    return 'rest';
  };
  return (
    <div className={styles.bars} style={{'--n': n}} role="img" aria-label={`Array: ${frame.a.join(', ')}`}>
      {frame.a.map((x, i) => (
        <div key={i} className={clsx(styles.column, styles[role(i)])}>
          <span className={styles.bar} style={{height: `${(100 * x) / max}%`}} />
          <span className={styles.value}>{x}</span>
        </div>
      ))}
    </div>
  );
}

export default function VisualizerPage() {
  const [name, setName] = useState('insertion');
  const [data, setData] = useState(START);
  const [size, setSize] = useState(START.length);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(700);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (Object.hasOwn(ALGORITHMS, params.get('algorithm'))) setName(params.get('algorithm'));
    const given = readData(params.get('data'));
    if (given) { setData(given); setSize(given.length); }
  }, []);

  const frames = useMemo(() => ALGORITHMS[name].run(data), [name, data]);
  const at = Math.min(step, frames.length - 1);
  const frame = frames[at];
  const last = at === frames.length - 1;
  const max = Math.max(1, ...data);
  const algorithm = ALGORITHMS[name];

  useEffect(() => {
    if (!playing) return undefined;
    if (last) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setStep(at + 1), delay);
    return () => clearTimeout(t);
  }, [playing, at, last, delay]);

  const start = (next) => { setData(next); setSize(next.length); setStep(0); setPlaying(false); setError(''); };
  const go = (to) => { setPlaying(false); setStep(Math.max(0, Math.min(frames.length - 1, to))); };
  const nextPass = () => { const i = frames.findIndex((f, k) => k > at && (f.pass !== undefined || f.merged)); go(i === -1 ? frames.length - 1 : i); };
  const choose = (id) => { setName(id); setStep(0); setPlaying(false); };

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON', 'A', 'SUMMARY'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); }
      if (e.key === ' ') { e.preventDefault(); if (last) setStep(0); setPlaying((p) => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <Layout title="Sorting visualizer" description="See the sorting algorithms of the course step by step, forwards and backwards, with your own data: Bubble Sort, Insertion Sort, Selection Sort, Shellsort, Heapsort, Mergesort and Quicksort.">
      <main className={styles.main}>
        <h1>Sorting visualizer</h1>
        <p className={styles.intro}>The algorithms of the <Link to="/concepts/sorting">sorting chapter</Link>, step by step. Before each step, try to say what will happen.</p>

        <div className={styles.pills} role="group" aria-label="Algorithm">
          {Object.entries(ALGORITHMS).map(([id, a]) => (
            <button key={id} type="button" className={clsx(styles.pill, id === name && styles.pillOn)} aria-pressed={id === name} onClick={() => choose(id)}>{a.name}</button>
          ))}
        </div>

        <section className={styles.card} aria-label={algorithm.name}>
          <p className={styles.idea}>{algorithm.idea} <Link to={algorithm.lesson}>Read the lesson →</Link></p>
          <Bars frame={frame} max={max} />
          <p className={styles.text} aria-live={playing ? 'off' : 'polite'}>{frame.text}</p>
          <input type="range" className={styles.slider} min="0" max={frames.length - 1} value={at} aria-label="Step" aria-valuetext={`Step ${at} of ${frames.length - 1}`} onChange={(e) => go(Number(e.target.value))} />
          <div className={styles.controls}>
            <button type="button" className="button button--secondary button--sm" onClick={() => go(0)} disabled={at === 0} aria-label="To the start">⏮</button>
            <button type="button" className="button button--secondary button--sm" onClick={() => go(at - 1)} disabled={at === 0}>← Back</button>
            <button type="button" className="button button--primary button--sm" onClick={() => { if (last) setStep(0); setPlaying(!playing); }}>{playing ? '⏸ Pause' : last ? '↻ Again' : '▶ Play'}</button>
            <button type="button" className="button button--secondary button--sm" onClick={() => go(at + 1)} disabled={last}>Step →</button>
            <button type="button" className="button button--secondary button--sm" onClick={nextPass} disabled={last}>{name === 'merge' ? 'Next merge' : name === 'quick' ? 'To the end' : name === 'shell' ? 'Next gap' : 'Next pass'}</button>
            <label className={styles.speed}>Speed{' '}
              <select value={delay} onChange={(e) => setDelay(Number(e.target.value))}>{SPEEDS.map(([l, d]) => <option key={d} value={d}>{l}</option>)}</select>
            </label>
          </div>
          <dl className={styles.counters}>
            <div><dt>Step</dt><dd>{at} / {frames.length - 1}</dd></div>
            <div><dt>Comparisons</dt><dd>{frame.comparisons} / {frames.at(-1).comparisons}</dd></div>
            <div><dt>Writes in the array</dt><dd>{frame.writes} / {frames.at(-1).writes}</dd></div>
          </dl>
          <ul className={styles.legend}>
            <li className={styles.compare}><i />being compared</li>
            <li className={styles.swap}><i />just exchanged</li>
            <li className={styles.key}><i />{{quick: 'pivot', selection: 'smallest so far', heap: 'parent'}[name] || 'current element'}</li>
            <li className={styles.sorted}><i />in its final place</li>
          </ul>
        </section>

        <section className={styles.card} aria-label="Data">
          <h2>The data</h2>
          <div className={styles.kinds}>
            {Object.entries(KINDS).map(([id, [label, make]]) => (
              <button key={id} type="button" className="button button--secondary button--sm" onClick={() => start(make(size))}>{label}</button>
            ))}
          </div>
          <label className={styles.size}>Elements: <strong>{size}</strong>
            <input type="range" min="4" max={MAX} value={Math.max(4, size)} onChange={(e) => start(random(Number(e.target.value)))} />
          </label>
          <form className={styles.own} onSubmit={(e) => { e.preventDefault(); const d = readData(text); if (d) start(d); else setError(`Write between ${MIN} and ${MAX} whole numbers from 0 to 99.`); }}>
            <label><span>Your own numbers</span><input type="text" inputMode="text" value={text} placeholder="4 7 1 3 9" onChange={(e) => { setText(e.target.value); setError(''); }} /></label>
            <button type="submit" className="button button--secondary">Use them</button>
          </form>
          {error ? <p className={styles.error} role="alert">{error}</p> : null}
        </section>

        <section className={styles.card}>
          <h2>Try this</h2>
          <ul>
            <li>With the array <strong>already sorted</strong>, compare the comparisons of Insertion Sort and of Selection Sort.</li>
            <li>With the array <strong>in reverse</strong>, compare the writes of Selection Sort and of Bubble Sort.</li>
            <li>In Shellsort, look at how far the elements travel with the first gap.</li>
            <li>Then check yourself with the <Link to="/practice?topic=sorting">questions on sorting</Link>.</li>
          </ul>
          <p className={styles.muted}>Writes count each time that a position of the array is given a value: an exchange is two. Shortcuts: <kbd>←</kbd> and <kbd>→</kbd> move one step, and <kbd>Space</kbd> plays and pauses.</p>
        </section>
      </main>
    </Layout>
  );
}
