/** How each kind of frame is drawn. The colors are in styles.module.css, and mean the same in all of them. */
import React, {useEffect, useRef, useState} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

export function Bars({frame, max}) {
  const role = (i) => {
    if (frame.swap?.includes(i)) return 'swap';
    if (frame.compare?.includes(i)) return 'compare';
    if (frame.key === i) return 'key';
    if (frame.sorted.includes(i)) return 'sorted';
    if (frame.range && (i < frame.range[0] || i > frame.range[1])) return 'out';
    return 'rest';
  };
  return (
    <div className={styles.bars} style={{'--n': frame.a.length}} role="img" aria-label={`Array: ${frame.a.join(', ')}`}>
      {frame.a.map((x, i) => (
        <div key={i} className={clsx(styles.column, styles[role(i)])}>
          <span className={styles.bar} style={{height: `${(100 * x) / max}%`}} />
          <span className={styles.value}>{x}</span>
        </div>
      ))}
    </div>
  );
}

const R = 21;
const NODE = {now: 'key', wait: 'swap', done: 'sorted'};
const EDGE = {tree: 'edgeTree', look: 'edgeLook', out: 'edgeOut', no: 'edgeNo'};

export function GraphView({graph, frame}) {
  const {nodes, edges, directed} = graph;
  const wide = nodes.some((n) => n.label.length > 2);
  const rx = wide ? 33 : R;
  const trim = (from, to) => { // the point where the edge meets the border of the node
    const dx = to.x - from.x; const dy = to.y - from.y; const l = Math.hypot(dx, dy);
    const k = wide ? 1 / Math.max(Math.abs(dx) / (rx + 3), Math.abs(dy) / (R - 3)) : (R + 3) / l;
    return [from.x + dx * k, from.y + dy * k];
  };
  const said = nodes.map((n, i) => `${n.label}${frame.notes[i] ? ` ${frame.notes[i]}` : ''}${frame.nodes[i] === 'done' ? ' done' : ''}`).join(', ');
  return (
    <>
      <svg className={styles.graph} viewBox="0 0 520 305" role="img" aria-label={`Graph. ${said}`}>
        <defs>
          {['edge', ...Object.values(EDGE)].map((c) => (
            <marker key={c} id={`arrow-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path className={clsx(styles.arrow, styles[c])} d="M0 0 L10 5 L0 10 z" /></marker>
          ))}
        </defs>
        {edges.map(([u, v, w], i) => {
          const [x1, y1] = trim(nodes[u], nodes[v]); const [x2, y2] = trim(nodes[v], nodes[u]);
          const c = EDGE[frame.edges[i]] || 'edge';
          return (
            <g key={i}>
              <line className={clsx(styles.line, styles[c])} x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={directed ? `url(#arrow-${c})` : undefined} />
              {w === undefined ? null : (
                <g className={clsx(styles.weight, styles[c])}>
                  <rect x={(x1 + x2) / 2 - 12} y={(y1 + y2) / 2 - 10} width="24" height="20" rx="10" />
                  <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 0.5} textAnchor="middle" dominantBaseline="central">{w}</text>
                </g>
              )}
            </g>
          );
        })}
        {nodes.map((n, i) => (
          <g key={i} className={clsx(styles.node, styles[NODE[frame.nodes[i]] || 'rest'])}>
            {wide ? <rect x={n.x - rx} y={n.y - R + 3} width={2 * rx} height={2 * R - 6} rx="9" /> : <circle cx={n.x} cy={n.y} r={R} />}
            <text className={wide ? styles.wideLabel : undefined} x={n.x} y={n.y + 0.5} textAnchor="middle" dominantBaseline="central">{n.label}</text>
            {frame.notes[i] ? <text className={styles.note} x={n.x < 250 ? n.x - rx - 1 : n.x + rx + 3} y={n.y - R + 1} textAnchor={n.x < 250 ? 'end' : 'start'} dominantBaseline="central">{frame.notes[i]}</text> : null}
          </g>
        ))}
      </svg>
      <div className={styles.lists}>
        {frame.lists.map((l) => (
          <div key={l.name}>
            <span className={styles.listName}>{l.name}</span>
            <ol>{l.items.length ? l.items.map((x, i) => <li key={i} className={styles[{wait: 'swap', done: 'sorted', no: 'rejected'}[x.s]]}>{x.t}</li>) : <li className={styles.empty}>empty</li>}</ol>
          </div>
        ))}
      </div>
    </>
  );
}

export function TableView({rows, columns, corner, frame}) {
  const has = (list, i, j) => list.some(([x, y]) => x === i && y === j);
  const role = (i, j) => {
    if (frame.at && frame.at[0] === i && frame.at[1] === j) return 'key';
    if (frame.path.length) { const [x, y] = frame.path.at(-1); return x === i && y === j ? 'key' : has(frame.path, i, j) ? 'sorted' : ''; }
    if (frame.best && frame.best[0] === i && frame.best[1] === j) return 'sorted';
    return has(frame.from, i, j) ? 'compare' : '';
  };
  // in a narrow screen, the table scrolls sideways to show the current cell
  const wrap = useRef(null);
  const column = (frame.at || frame.path.at(-1))?.[1];
  useEffect(() => {
    if (column === undefined) return;
    const cell = wrap.current?.querySelector(`tbody tr td:nth-child(${column + 2})`);
    if (cell) wrap.current.scrollLeft = cell.offsetLeft - wrap.current.clientWidth / 2;
  }, [column]);
  // a shadow on each side where there is more table to see
  const [more, setMore] = useState({left: false, right: false});
  useEffect(() => {
    const el = wrap.current;
    const look = () => {
      const left = el.scrollLeft > 4;
      const right = el.scrollWidth - el.clientWidth - el.scrollLeft > 4;
      setMore((m) => (m.left === left && m.right === right ? m : {left, right}));
    };
    look();
    el.addEventListener('scroll', look, {passive: true});
    window.addEventListener('resize', look);
    return () => { el.removeEventListener('scroll', look); window.removeEventListener('resize', look); };
  }, [columns.length]);
  return (
    <div className={clsx(styles.tableBox, more.left && styles.moreLeft, more.right && styles.moreRight)}>
    <div ref={wrap} className={styles.tableWrap} tabIndex={0} role="group" aria-label="Table">
      <table className={styles.table}>
        <thead><tr>{corner ? <th scope="col" className={styles.corner}>{corner}</th> : <td />}{columns.map((c, j) => <th key={j} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}><th scope="row">{r}</th>{columns.map((_, j) => <td key={j} className={styles[role(i, j)]}>{frame.cells[i][j]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
    </div>
  );
}

export function BoardView({n, frame}) {
  const S = 40; const M = 20;
  const at = (k) => M + k * S + S / 2;
  const {queens, tried, attacker} = frame;
  return (
    <svg className={styles.board} viewBox={`0 0 ${n * S + M + 2} ${n * S + M + 2}`} role="img" aria-label={`Board. ${queens.length ? queens.map((r, c) => `Queen in column ${c}, row ${r}`).join('; ') : 'No queens'}`}>
      {Array.from({length: n}, (_, r) => Array.from({length: n}, (__, c) => {
        const attacked = queens.some((q, k) => c > k && (q === r || Math.abs(q - r) === c - k));
        return <rect key={`${r}-${c}`} x={M + c * S} y={M + r * S} width={S} height={S} className={clsx(styles.square, (r + c) % 2 && styles.squareDark, c === queens.length && attacked && styles.attacked)} />;
      }))}
      {Array.from({length: n}, (_, i) => (
        <g key={i} className={styles.coord}>
          <text x={at(i)} y="9" textAnchor="middle" dominantBaseline="central">{i}</text>
          <text x="9" y={at(i)} textAnchor="middle" dominantBaseline="central">{i}</text>
        </g>
      ))}
      {attacker !== undefined ? <line className={styles.attack} x1={at(attacker)} y1={at(queens[attacker])} x2={at(tried[1])} y2={at(tried[0])} /> : null}
      {queens.map((r, c) => <text key={c} className={clsx(styles.queen, frame.placed === c && styles.queenNew, frame.result && styles.queenNew)} x={at(c)} y={at(r) + 1} textAnchor="middle" dominantBaseline="central">♛</text>)}
      {tried ? <text className={styles.triedMark} x={at(tried[1])} y={at(tried[0]) + 1} textAnchor="middle" dominantBaseline="central">{frame.back ? '↩' : '✗'}</text> : null}
    </svg>
  );
}

export function Legend({items}) {
  return <ul className={styles.legend}>{items.map(([c, label]) => <li key={c} className={styles[c]}><i />{label}</li>)}</ul>;
}

/** A pattern that slides under a text. */
export function TextView({data, frame}) {
  const {text, pattern} = data; const W = 36; const H = 36;
  const width = text.length * W + 4;
  const place = (i) => 2 + i * W;
  const role = (j) => (j === frame.at ? (frame.state === 'ok' ? 'sorted' : 'wrong') : frame.known > j ? 'compare' : frame.border === undefined && frame.at > j ? 'sorted' : 'rest');
  const inFound = (i) => frame.found.some((f) => i >= f && i < f + pattern.length);
  return (
    <>
      <div className={styles.tableWrap} tabIndex={0} role="group" aria-label="Text and pattern">
        <svg className={styles.strip} viewBox={`0 0 ${width} 132`} style={{minWidth: `${Math.min(width, 26 * text.length)}px`, maxWidth: `${width * 1.2}px`}} role="img" aria-label={`Text ${text}. The pattern ${pattern} is at position ${frame.shift}.`}>
          {[...text].map((c, i) => (
            <g key={i} className={clsx(styles.cell, styles[inFound(i) ? 'sorted' : 'rest'])}>
              <text className={styles.index} x={place(i) + W / 2} y="9" textAnchor="middle">{i}</text>
              <rect x={place(i)} y="16" width={W} height={H} /><text x={place(i) + W / 2} y={16 + H / 2 + 1} textAnchor="middle" dominantBaseline="central">{c}</text>
            </g>
          ))}
          <g style={{transform: `translateX(${frame.shift * W}px)`}} className={styles.slide}>
            {[...pattern].map((c, j) => (
              <g key={j} className={clsx(styles.cell, styles[role(j)])}>
                <rect x={place(j)} y="66" width={W} height={H} /><text x={place(j) + W / 2} y={66 + H / 2 + 1} textAnchor="middle" dominantBaseline="central">{c}</text>
                {frame.border ? <text className={styles.index} x={place(j) + W / 2} y="117" textAnchor="middle">{frame.border[j]}</text> : null}
              </g>
            ))}
          </g>
        </svg>
      </div>
      {frame.border ? <p className={styles.muted}>Under each letter of the pattern, the length of the longest border up to it.</p> : null}
    </>
  );
}

/** The levels of a B-tree. */
export function TreeView({frame}) {
  const K = 30; const GAP = 14; const Y = 72;
  const {levels} = frame;
  const width = (b) => Math.max(1, b.keys.length) * K;
  // the leaves one after another, and each parent in the middle of its children
  let x = 0;
  const at = new Map();
  levels.at(-1).forEach((b) => { at.set(b, x + width(b) / 2); x += width(b) + GAP; });
  for (let d = levels.length - 2; d >= 0; d -= 1) levels[d].forEach((b) => at.set(b, (at.get(b.children[0]) + at.get(b.children.at(-1))) / 2));
  const total = Math.max(x - GAP, 120); const left = (total - (x - GAP)) / 2 + 4;
  const said = levels.map((l, d) => `Level ${d + 1}: ${l.map((b) => (b.keys.length ? b.keys.join(' ') : 'empty')).join('; ')}`).join('. ');
  return (
    <div className={styles.tableWrap} tabIndex={0} role="group" aria-label="Tree">
      <svg className={styles.strip} viewBox={`0 0 ${total + 8} ${levels.length * Y - Y + 40}`} style={{minWidth: `${Math.min(total, total * 0.72)}px`, maxWidth: `${Math.max(260, total * 1.25)}px`}} role="img" aria-label={said}>
        {levels.flat().map((b, i) => {
          const d = levels.findIndex((l) => l.includes(b)); const cx = left + at.get(b); const y = d * Y + 4;
          const p = b.parent;
          return (
            <g key={i}>
              {p ? <line className={clsx(styles.line, styles.edge)} x1={left + at.get(p) - width(p) / 2 + b.childIndex * K} y1={y - Y + 30} x2={cx} y2={y} /> : null}
              {(b.keys.length ? b.keys : ['']).map((k, j) => (
                <g key={j} className={clsx(styles.cell, styles[{bad: 'wrong'}[b.state] || b.state || 'rest'])}>
                  <rect x={cx - width(b) / 2 + j * K} y={y} width={K} height="30" /><text className={styles.keyLabel} x={cx - width(b) / 2 + j * K + K / 2} y={y + 16} textAnchor="middle" dominantBaseline="central">{k}</text>
                </g>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
