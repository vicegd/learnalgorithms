/** The controls of a list of frames: slider, step by step, play, speed and keyboard. */
import React, {useEffect, useState} from 'react';
import styles from './styles.module.css';

const SPEEDS = [['Slow', 1500], ['Normal', 700], ['Fast', 250], ['Very fast', 70]];

/** `jump`: {label, find: (frame) => boolean} for the button that goes to the next important moment. */
export default function Player({frames, jump, children, counters}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(700);
  // other data or another algorithm: from the beginning
  const [shown, setShown] = useState(frames);
  if (shown !== frames) { setShown(frames); setStep(0); setPlaying(false); }

  const end = frames.length - 1;
  const at = Math.min(step, end);
  const last = at === end;
  const frame = frames[at];

  useEffect(() => {
    if (!playing) return undefined;
    if (last) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setStep(at + 1), delay);
    return () => clearTimeout(t);
  }, [playing, at, last, delay]);

  const go = (to) => { setPlaying(false); setStep(Math.max(0, Math.min(end, to))); };
  const play = () => { if (last) setStep(0); setPlaying(!playing); };
  const next = () => { const i = frames.findIndex((f, k) => k > at && jump.find(f)); go(i === -1 ? end : i); };

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON', 'A', 'SUMMARY'].includes(e.target.tagName)) return;
      const action = {ArrowRight: () => go(at + 1), ArrowLeft: () => go(at - 1), ' ': play}[e.key];
      if (action) { e.preventDefault(); action(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <>
      {children(frame)}
      <p className={styles.text} aria-live={playing ? 'off' : 'polite'}>{frame.text}</p>
      <input type="range" className={styles.slider} min="0" max={end} value={at} aria-label="Step" aria-valuetext={`Step ${at} of ${end}`} onChange={(e) => go(Number(e.target.value))} />
      <div className={styles.controls}>
        <button type="button" className="button button--secondary button--sm" onClick={() => go(0)} disabled={at === 0} aria-label="To the start">⏮</button>
        <button type="button" className="button button--secondary button--sm" onClick={() => go(at - 1)} disabled={at === 0}>← Back</button>
        <button type="button" className="button button--primary button--sm" onClick={play}>{playing ? '⏸ Pause' : last ? '↻ Again' : '▶ Play'}</button>
        <button type="button" className="button button--secondary button--sm" onClick={() => go(at + 1)} disabled={last}>Step →</button>
        <button type="button" className="button button--secondary button--sm" onClick={jump ? next : () => go(end)} disabled={last}>{jump ? jump.label : 'To the end'}</button>
        <label className={styles.speed}>Speed{' '}
          <select value={delay} onChange={(e) => setDelay(Number(e.target.value))}>{SPEEDS.map(([l, d]) => <option key={d} value={d}>{l}</option>)}</select>
        </label>
      </div>
      <dl className={styles.counters}>
        <div><dt>Step</dt><dd>{at} / {end}</dd></div>
        {(counters || []).map(([label, key]) => <div key={key}><dt>{label}</dt><dd>{frame[key]} / {frames[end][key]}</dd></div>)}
      </dl>
    </>
  );
}
