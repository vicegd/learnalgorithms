/** All the sorting algorithms at the same time, with the same data and the same number of operations. */
import React, {useEffect, useMemo, useRef, useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {ALGORITHMS} from '@site/src/practice/sorting';
import {CODE} from '@site/src/visual/code';
import {KINDS} from '@site/src/visual/data';
import {Bars} from './Views';
import {identities} from '@site/src/visual/steps';
import VizIcon from './icons';
import styles from './styles.module.css';

const ops = (f) => f.comparisons + f.writes;
const START = [22, 9, 27, 3, 14, 30, 18, 6, 25, 11, 1, 20, 28, 5, 16, 23, 8, 13, 29, 2, 19, 10, 26, 7, 15, 24, 4, 21, 12, 17]; // the same in the server and in the browser
const SECONDS = [30, 15, 8];

/** The last frame with at most `t` operations. */
function frameAt(frames, t) {
  let lo = 0; let hi = frames.length - 1;
  while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (ops(frames[m]) <= t) lo = m; else hi = m - 1; }
  return lo;
}

export default function Race({choose}) {
  const [data, setData] = useState(START);
  const [kind, setKind] = useState('random');
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pace, setPace] = useState(1);
  const runs = useMemo(() => Object.entries(ALGORITHMS).map(([id, a]) => { const frames = a.run(data); return {id, name: a.name, frames, ids: identities(frames), comparisons: frames.at(-1).comparisons, writes: frames.at(-1).writes, total: ops(frames.at(-1))}; }), [data]);
  const end = Math.max(...runs.map((r) => r.total));
  const max = Math.max(...data);
  const order = [...runs].sort((a, b) => a.total - b.total);
  const now = useRef(0); now.current = time;

  useEffect(() => {
    if (!playing) return undefined;
    let id; let before;
    const tick = (ms) => {
      if (before !== undefined) {
        const t = Math.min(end, now.current + ((ms - before) * end) / (1000 * SECONDS[pace]));
        setTime(t);
        if (t >= end) { setPlaying(false); return; }
      }
      before = ms; id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, end, pace]);

  const use = (k, n = data.length) => { setKind(k); setData(KINDS[k][1](n)); setTime(0); setPlaying(false); };
  const play = () => { if (time >= end) setTime(0); setPlaying(!playing); };
  const at = Math.round(time);

  return (
    <div className={styles.work} style={{'--move': '0ms'}}>
      <header className={styles.head}>
        <div className={styles.headText}>
          <h1>Compare all</h1>
          <p>The seven sorting algorithms with the same array. At each moment, all of them have done the same number of operations: comparisons, and writes in the array.</p>
        </div>
      </header>
      <div className={styles.data}>
        <div className={styles.kinds} role="group" aria-label="Kind of data">{Object.entries(KINDS).map(([id, [label]]) => <button key={id} type="button" className={clsx(id === kind && styles.on)} aria-pressed={id === kind} onClick={() => use(id)}>{label}</button>)}</div>
        <label className={styles.size}><span>Elements <b>{data.length}</b></span><input type="range" min="10" max="60" step="5" value={data.length} onChange={(e) => use(kind, Number(e.target.value))} /></label>
      </div>
      <div className={clsx(styles.stage, styles.raceBar)}>
        <button type="button" className={styles.playKey} onClick={play} aria-label={playing ? 'Pause' : time >= end ? 'Play again' : 'Play'}><VizIcon name={playing ? 'pause' : time >= end ? 'again' : 'play'} size={24} /></button>
        <div className={styles.timeline}><input type="range" min="0" max={end} value={at} style={{'--done': `${(100 * at) / end}%`}} aria-label="Operations" onChange={(e) => { setPlaying(false); setTime(Number(e.target.value)); }} /></div>
        <span className={styles.stepCount}><b>{at.toLocaleString('en')}</b> operations</span>
        <div className={styles.kinds} role="group" aria-label="Speed">{['Slow', 'Normal', 'Fast'].map((l, i) => <button key={l} type="button" className={clsx(i === pace && styles.on)} aria-pressed={i === pace} onClick={() => setPace(i)}>{l}</button>)}</div>
      </div>
      <div className={styles.race}>
        {runs.map((r) => {
          const i = frameAt(r.frames, at); const done = at >= r.total; const place = 1 + order.findIndex((o) => o.total === r.total);
          return (
            <section key={r.id} className={clsx(styles.lane, done && styles.laneDone)} aria-label={r.name}>
              <h2><button type="button" onClick={() => choose(r.id)} title={`See ${r.name} step by step`}>{r.name}</button>{done ? <span className={styles.place}>{place === 1 ? '🏆 ' : ''}{place}{['st', 'nd', 'rd'][place - 1] || 'th'}</span> : null}</h2>
              <Bars frame={r.frames[i]} ids={r.ids[i]} max={max} mini />
              <p><b>{Math.min(at, r.total).toLocaleString('en')}</b> of {r.total.toLocaleString('en')}</p>
            </section>
          );
        })}
        <section className={clsx(styles.lane, styles.laneNote)}>
          <h2>What to look at</h2>
          <ul>
            <li>With the array <strong>sorted</strong>, two of the simple ones win. Which ones, and why?</li>
            <li>Double the elements: which ones need four times as many operations?</li>
            <li>With few elements, the simple ones are not so bad.</li>
          </ul>
        </section>
      </div>
      <section className={styles.results}>
        <h2>The total, with these data</h2>
        <div className={styles.tableWrap} tabIndex={0} role="group" aria-label="Results">
          <table>
            <thead><tr><th scope="col">Algorithm</th><th scope="col">Comparisons</th><th scope="col">Writes</th><th scope="col">Operations</th><th scope="col">On average</th></tr></thead>
            <tbody>
              {order.map((r) => (
                <tr key={r.id}><th scope="row">{r.name}</th><td>{r.comparisons.toLocaleString('en')}</td><td>{r.writes.toLocaleString('en')}</td>
                  <td className={styles.meter}><span style={{width: `${(100 * r.total) / end}%`}} /><b>{r.total.toLocaleString('en')}</b></td><td>{CODE[r.id].average}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.muted}>An exchange counts as two writes. Operations are not time: a real computer also depends on the memory, as <Link to="/concepts/sorting/comparing-sorting-algorithms">the lesson measures</Link>.</p>
      </section>
    </div>
  );
}
