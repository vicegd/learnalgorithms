/**
 * The workspace of one algorithm: the picture, what happens in each step, the
 * controls, and next to them the pseudocode, the counters and the variables.
 */
import React, {useEffect, useRef, useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {CODE} from '@site/src/visual/code';
import {parts} from '@site/src/visual/pseudocode';
import usePlayer, {SPEEDS} from './usePlayer';
import {Legend} from './Views';
import {minus} from './MoreViews';
import VizIcon from './icons';
import styles from './styles.module.css';

function CodePanel({lines, active}) {
  const box = useRef(null);
  useEffect(() => { // only inside its box: the page does not move
    const el = box.current; const line = el?.querySelector('[data-on]');
    if (line && el.scrollHeight > el.clientHeight) el.scrollTop = line.offsetTop - el.clientHeight / 2;
  }, [active]);
  return (
    <pre ref={box} className={styles.code} tabIndex={0} aria-label="Pseudocode">
      {lines.map((l, i) => {
        const on = l.tag !== undefined && l.tag === active;
        return (
          <code key={i} className={clsx(on && styles.codeOn)} {...(on ? {'data-on': '', 'aria-current': 'step'} : {})}>
            <span className={styles.codeNumber}>{l.text ? i + 1 : ''}</span>
            {parts(l.text).list.map((part, k) => (k % 2 ? <b key={k}>{part}</b> : part))}{'\n'}
          </code>
        );
      })}
    </pre>
  );
}

function Costs({info}) {
  const rows = info.best ? [['Best', info.best], ['Average', info.average], ['Worst', info.worst]] : [['Time', info.worst]];
  return (
    <ul className={styles.costs} aria-label="Cost">
      {rows.map(([k, v]) => <li key={k}><span>{k}</span> {v}</li>)}
      <li><span>Memory</span> {info.memory}</li>
      {info.stable === undefined ? null : <li>{info.stable ? 'Stable' : 'Not stable'}</li>}
      {info.note ? <li className={styles.costNote}>{info.note}</li> : null}
    </ul>
  );
}

function Question({ask, answer}) {
  const [value, setValue] = useState('');
  return (
    <div className={styles.question} role="group" aria-label="Question">
      <p>{minus(ask.q)}{ask.node !== undefined ? <span className={styles.muted}> Choose it in the graph.</span> : null}</p>
      {ask.options ? <div className={styles.options}>{ask.options.map((o, i) => <button key={`${o}-${i}`} type="button" className={styles.option} onClick={() => answer(o)}>{o}</button>)}</div> : null}
      {ask.number !== undefined ? (
        <form className={styles.options} onSubmit={(e) => { e.preventDefault(); if (value.trim()) answer(value); }}>
          <input type="text" inputMode={ask.number < 0 ? 'text' : 'numeric'} autoComplete="off" autoFocus aria-label="Your answer" value={value} onChange={(e) => setValue(e.target.value)} />
          <button type="submit" className={styles.option}>Check</button>
        </form>
      ) : null}
    </div>
  );
}

const Tool = ({icon, label, on, children, ...rest}) => (
  <button type="button" className={clsx(styles.tool, on && styles.toolOn)} aria-pressed={on} title={label} {...rest}><VizIcon name={icon} /> <span>{children || label}</span></button>
);

/**
 * `view(frame, {index, ask, onNode})` draws a frame. `jump`: {label, find} for the
 * important moments. `share()` gives the parameters of the address for these data.
 * `editor`: if given, it takes the place of the picture and the controls.
 */
export default function Workspace({id, algorithm, frames, view, below, data, legend, counters = [], jump, tips, topic, share, initialStep, editor}) {
  const info = CODE[id];
  const p = usePlayer(frames, {initialStep});
  const frame = frames[p.index]; const final = frames[p.end];
  const root = useRef(null);
  const [copied, setCopied] = useState(false);
  const [canFull, setCanFull] = useState(false);
  const [isFull, setIsFull] = useState(false);
  useEffect(() => {
    setCanFull(Boolean(document.fullscreenEnabled));
    const look = () => setIsFull(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', look);
    return () => document.removeEventListener('fullscreenchange', look);
  }, []);
  const marks = jump ? frames.map((f, i) => (i > 0 && i < p.end && jump.find(f) ? i : 0)).filter(Boolean) : [];
  const nextMark = marks.find((m) => m > p.at) ?? p.end;
  const lastMark = [...marks].reverse().find((m) => m < p.at) ?? 0;

  useEffect(() => {
    const onKey = (e) => {
      if (editor || e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'SELECT', 'TEXTAREA', ...(e.key === ' ' ? ['BUTTON', 'A', 'SUMMARY'] : [])].includes(e.target.tagName)) return;
      const action = {ArrowRight: p.next, ArrowLeft: () => p.go(p.at - 1), ' ': p.play, Home: () => p.go(0), End: () => p.go(p.end)}[e.key];
      if (action) { e.preventDefault(); action(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const copy = async () => {
    const q = new URLSearchParams({algorithm: id, ...share(), ...(p.at ? {step: p.at} : {})});
    try { await navigator.clipboard.writeText(`${window.location.origin}/visualizer?${q}`); } catch { return; }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  const vars = Object.entries(frame.vars || {});
  const live = p.ask ? null : frame.line;

  return (
    <div ref={root} className={clsx(styles.work, styles.workOne)} style={{'--move': `${Math.round(Math.min(380, p.delay * 0.7))}ms`}}>
      <header className={styles.head}>
        <div className={styles.headText}>
          <h1>{algorithm.name}</h1>
          <p>{algorithm.idea}</p>
          <Costs info={info} />
        </div>
        <div className={styles.tools}>
          <Tool icon="ask" label="Stop before the important steps, and ask me what will happen" on={p.predict} onClick={p.togglePredict} disabled={Boolean(editor)}>Predict</Tool>
          <Tool icon="link" label="Copy a link to these data and this step" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</Tool>
          {canFull ? <Tool icon="full" label={isFull ? 'Leave the full screen' : 'Full screen'} onClick={() => (isFull ? document.exitFullscreen() : root.current.requestFullscreen())} /> : null}
          <Link className={styles.tool} to={algorithm.lesson}><VizIcon name="book" /> <span>Lesson</span></Link>
        </div>
      </header>

      <div className={styles.data}>{data}</div>

      <div className={styles.columns}>
        <section className={styles.stage} aria-label="Picture">
          <div className={styles.canvas}>{editor || view(frame, {index: p.index, ask: p.ask, onNode: p.answer})}</div>
          {editor ? null : (
            <>
              {below ? below(frame, p.index) : null}
              <Legend items={legend} />
              <div className={styles.foot}>
                <div className={clsx(styles.caption, p.ask && styles.asking)}>
                  {p.ask ? <Question key={p.at} ask={p.ask} answer={p.answer} /> : (
                    <p aria-live={p.playing ? 'off' : 'polite'}>
                      {p.verdict ? <strong className={p.verdict.ok ? styles.good : styles.bad}>{p.verdict.ok ? '✓ Right. ' : p.verdict.answer === undefined ? '✗ Not that one. ' : `✗ No: ${minus(p.verdict.answer)}. `}</strong> : null}
                      {minus(frame.text)}
                    </p>
                  )}
                  {p.predict && p.score.total ? <span className={styles.score}>{p.score.right} of {p.score.total} right</span> : null}
                </div>
                <div className={styles.transport}>
                  <div className={styles.timeline}>
                    {marks.length && marks.length < 40 ? <div className={styles.marks} aria-hidden="true">{marks.map((m) => <i key={m} style={{left: `${(100 * m) / p.end}%`}} />)}</div> : null}
                    <input type="range" min="0" max={p.end} value={p.at} style={{'--done': `${(100 * p.at) / Math.max(1, p.end)}%`}} aria-label="Step" aria-valuetext={`Step ${p.at} of ${p.end}`} onChange={(e) => p.go(Number(e.target.value))} />
                  </div>
                  <div className={styles.buttons}>
                    <span className={styles.stepCount}><b>{p.at}</b> / {p.end}</span>
                    <div className={styles.keys}>
                      <button type="button" onClick={() => p.go(lastMark)} disabled={p.at === 0} aria-label={jump ? `${jump.label}, backwards` : 'To the start'} title={jump ? `${jump.label}, backwards` : 'To the start'}><VizIcon name="start" /></button>
                      <button type="button" onClick={() => p.go(p.at - 1)} disabled={p.at === 0} aria-label="One step back" title="One step back (←)"><VizIcon name="back" /></button>
                      <button type="button" className={styles.playKey} onClick={p.play} aria-label={p.playing ? 'Pause' : p.last ? 'Play again' : 'Play'} title="Play and pause (Space)"><VizIcon name={p.playing ? 'pause' : p.last ? 'again' : 'play'} size={24} /></button>
                      <button type="button" onClick={p.next} disabled={p.last} aria-label="One step" title="One step (→)"><VizIcon name="next" /></button>
                      <button type="button" onClick={() => p.go(nextMark)} disabled={p.last} aria-label={jump ? jump.label : 'To the end'} title={jump ? jump.label : 'To the end'}><VizIcon name="jump" /></button>
                    </div>
                    <label className={styles.speed}><span>Speed <b>{SPEEDS[p.speed]}×</b></span>
                      <input type="range" min="0" max={SPEEDS.length - 1} value={p.speed} aria-valuetext={`${SPEEDS[p.speed]} times`} onChange={(e) => p.setSpeed(Number(e.target.value))} />
                    </label>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

        <aside className={styles.panel} aria-label="Code and state">
          <h2>Pseudocode <Link to="/pseudocode">How to read it</Link></h2>
          <CodePanel lines={info.code} active={live} />
          {counters.length && !editor ? (
            <dl className={styles.counters}>
              {counters.map(([label, key]) => (
                <div key={key}><dt>{label}</dt><dd><b>{frame[key]}</b> / {final[key]}</dd><span aria-hidden="true"><i style={{width: `${final[key] ? (100 * frame[key]) / final[key] : 0}%`}} /></span></div>
              ))}
            </dl>
          ) : null}
          {frames.some((f) => f.vars) && !editor ? (
            <div className={styles.vars}><h2>Variables</h2><ul>{vars.length ? vars.map(([k, v]) => <li key={k}><code>{k}</code> {minus(v)}</li>) : <li className={styles.muted}>–</li>}</ul></div>
          ) : null}
          <details className={styles.tips} open>
            <summary>Try this</summary>
            <ul>{tips.map((t, i) => <li key={i}>{t}</li>)}<li>Then check yourself with the <Link to={`/practice?topic=${topic}`}>questions of this topic</Link>.</li></ul>
          </details>
        </aside>
      </div>
    </div>
  );
}
