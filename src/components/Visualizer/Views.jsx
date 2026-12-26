/**
 * How each kind of frame is drawn. The colors are in styles.module.css, and mean
 * the same in all of them. `ask` is the question that waits for an answer, if any
 * (mode "Predict"), and `onNode` what to do when the reader chooses a node.
 */
import React, {useEffect, useRef, useState} from 'react';
import clsx from 'clsx';
import {minus} from './MoreViews';
import styles from './styles.module.css';

// -- Arrays ---------------------------------------------------------------------

const roleOf = (frame) => (i) => {
  if (frame.swap?.includes(i)) return 'swap';
  if (frame.compare?.includes(i)) return frame.key === i ? 'key' : 'compare';
  if (frame.key === i) return 'key';
  if (frame.sorted.includes(i)) return 'sorted';
  if (frame.range && (i < frame.range[0] || i > frame.range[1])) return 'out';
  return 'rest';
};
const POINTERS = ['i', 'j', 'min', 'parent', 'child', 'last'];

/** `ids[position]` is the element in it: each bar keeps its element, and slides to its new position. */
export function Bars({frame, ids, max, mini = false, pointed = true}) {
  const role = roleOf(frame); const n = frame.a.length;
  const where = []; ids.forEach((id, p) => { where[id] = p; });
  const pointers = POINTERS.filter((k) => frame.vars?.[k] >= 0 && frame.vars[k] < n).map((k) => [k, frame.vars[k]]);
  const at = (p) => ({transform: `translateX(${p * 100}%)`});
  return (
    <div className={clsx(styles.bars, mini && styles.barsMini)} style={{'--n': n}} role="img" aria-label={`Array: ${frame.a.join(', ')}`}>
      <div className={styles.barsArea}>
        {frame.range && !mini ? <span className={styles.band} style={{left: `${(100 * frame.range[0]) / n}%`, width: `${(100 * (frame.range[1] - frame.range[0] + 1)) / n}%`}} /> : null}
        {where.map((p, id) => (
          <div key={id} className={clsx(styles.column, styles[role(p)])} style={at(p)}>
            {mini ? null : <span className={styles.value}>{frame.a[p]}</span>}
            <span className={styles.bar} style={{height: `${(100 * frame.a[p]) / max}%`}} />
          </div>
        ))}
      </div>
      {mini ? null : (
        <>
          <div className={styles.indexes} aria-hidden="true">{frame.a.map((_, i) => <span key={i}>{i}</span>)}</div>
          {pointed ? <div className={styles.pointers} aria-hidden="true">
            {pointers.map(([k, p], i) => {
              const above = pointers.slice(0, i).filter(([, q]) => q === p).length;
              return <span key={k} style={{transform: `translate(${p * 100}%, ${above * 1.35}rem)`}}><b>{k}</b></span>;
            })}
          </div> : null}
        </>
      )}
    </div>
  );
}

/** The same array of Heapsort, seen as a tree. */
export function HeapTree({frame, ids}) {
  const n = frame.a.length; const role = roleOf(frame);
  const levels = Math.floor(Math.log2(n)) + 1; const W = 640; const H = 52; const r = 17;
  const pos = (i) => { const d = Math.floor(Math.log2(i + 1)); const k = i + 1 - 2 ** d; return [((k + 0.5) * W) / 2 ** d, d * H + r + 4]; };
  const where = []; ids.forEach((id, p) => { where[id] = p; });
  const size = frame.vars?.size ?? frame.vars?.last ?? n;
  return (
    <svg className={styles.heapTree} viewBox={`0 0 ${W} ${(levels - 1) * H + 2 * r + 8}`} role="img" aria-label={`The array as a tree. Root: ${frame.a[0]}`}>
      {frame.a.map((_, i) => {
        if (i === 0) return null;
        const [x1, y1] = pos(Math.floor((i - 1) / 2)); const [x2, y2] = pos(i);
        return <line key={i} className={clsx(styles.line, styles.edge, (i >= size || frame.done) && styles.gone)} x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
      {where.map((p, id) => {
        const [x, y] = pos(p);
        return (
          <g key={id} className={clsx(styles.node, styles.moving, styles[role(p)])} style={{transform: `translate(${x}px, ${y}px)`}}>
            <circle r={r} /><text textAnchor="middle" dominantBaseline="central" y="0.5">{frame.a[p]}</text>
          </g>
        );
      })}
    </svg>
  );
}

// -- Graphs ------------------------------------------------------------------------

const R = 21;
const NODE = {now: 'key', wait: 'swap', done: 'sorted', c0: 'paint0', c1: 'paint1', c2: 'paint2'};
const EDGE = {tree: 'edgeTree', look: 'edgeLook', out: 'edgeOut', no: 'edgeNo'};
export const GRAPH_SIZE = [520, 305];

/** `edit`: {move(i, x, y), add(x, y), node(i), edge(i), selected} while the reader draws the graph. */
export function GraphView({graph, frame, ask, onNode, edit, onMove, mini = false}) {
  const {nodes, edges, directed} = graph;
  const svg = useRef(null); const drag = useRef(null);
  const wide = nodes.some((n) => n.label.length > 2);
  const rx = wide ? 33 : R;
  const trim = (from, to) => { // the point where the edge meets the border of the node
    const dx = to.x - from.x; const dy = to.y - from.y; const l = Math.hypot(dx, dy) || 1;
    const k = wide ? 1 / Math.max(Math.abs(dx) / (rx + 3), Math.abs(dy) / (R - 3), 0.001) : (R + 3) / l;
    return [from.x + dx * k, from.y + dy * k];
  };
  const place = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse());
    return [Math.round(Math.max(rx + 4, Math.min(GRAPH_SIZE[0] - rx - 4, p.x))), Math.round(Math.max(R + 4, Math.min(GRAPH_SIZE[1] - R - 4, p.y)))];
  };
  const choosing = ask?.node !== undefined;
  const down = (i) => (e) => { if (mini) return; e.stopPropagation(); drag.current = {i, x: e.clientX, y: e.clientY, moved: false}; svg.current.setPointerCapture?.(e.pointerId); };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    d.moved = true; onMove?.(d.i, ...place(e));
  };
  const up = () => { const d = drag.current; drag.current = null; if (d && !d.moved) { if (edit) edit.node(d.i); else if (choosing) onNode(d.i); } };
  const said = nodes.map((n, i) => `${n.label}${frame.notes[i] ? ` ${frame.notes[i]}` : ''}${frame.nodes[i] === 'done' ? ' done' : ''}`).join(', ');
  const id = mini ? 'mini' : 'big';
  return (
    <svg ref={svg} className={clsx(styles.graph, edit && styles.editing, choosing && styles.choosing)} viewBox={`0 0 ${GRAPH_SIZE.join(' ')}`} role={choosing ? 'group' : 'img'} aria-label={`Graph. ${said}`}
      onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}
      onPointerDown={edit ? (e) => { if (e.target === svg.current) edit.add(...place(e)); } : undefined}>
      <defs>
        {['edge', ...Object.values(EDGE)].map((c) => (
          <marker key={c} id={`arrow-${id}-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path className={clsx(styles.arrow, styles[c])} d="M0 0 L10 5 L0 10 z" /></marker>
        ))}
      </defs>
      {edges.map(([u, v, w], i) => {
        const [x1, y1] = trim(nodes[u], nodes[v]); const [x2, y2] = trim(nodes[v], nodes[u]);
        const c = edit?.selected?.edge === i ? 'edgeLook' : EDGE[frame.edges[i]] || 'edge';
        return (
          <g key={i} onPointerDown={edit ? (e) => { e.stopPropagation(); edit.edge(i); } : undefined}>
            {edit ? <line className={styles.grab} x1={x1} y1={y1} x2={x2} y2={y2} /> : null}
            <line className={clsx(styles.line, styles[c])} x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={directed ? `url(#arrow-${id}-${c})` : undefined} />
            {w === undefined ? null : (
              <g className={clsx(styles.weight, styles[c])}>
                {frame.labels ? <rect x={(x1 + x2) / 2 - 22} y={(y1 + y2) / 2 - 10} width="44" height="20" rx="10" /> : <rect x={(x1 + x2) / 2 - 12} y={(y1 + y2) / 2 - 10} width="24" height="20" rx="10" />}
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 0.5} textAnchor="middle" dominantBaseline="central">{frame.labels ? frame.labels[i] : minus(w)}</text>
              </g>
            )}
          </g>
        );
      })}
      {nodes.map((n, i) => (
        <g key={i} className={clsx(styles.node, styles.grabNode, styles[edit?.selected?.node === i ? 'compare' : NODE[frame.nodes[i]] || 'rest'])} onPointerDown={down(i)}
          {...(choosing ? {role: 'button', tabIndex: 0, 'aria-label': `Node ${n.label}`, onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onNode(i); } }} : {})}>
          {wide ? <rect x={n.x - rx} y={n.y - R + 3} width={2 * rx} height={2 * R - 6} rx="9" /> : <circle cx={n.x} cy={n.y} r={R} />}
          <text className={wide ? styles.wideLabel : undefined} x={n.x} y={n.y + 0.5} textAnchor="middle" dominantBaseline="central">{n.label}</text>
          {frame.notes[i] ? <text className={styles.note} x={n.x < 250 ? n.x - rx - 1 : n.x + rx + 3} y={n.y - R + 1} textAnchor={n.x < 250 ? 'end' : 'start'} dominantBaseline="central">{minus(frame.notes[i])}</text> : null}
        </g>
      ))}
    </svg>
  );
}

/** The queue, the stack, the distances… that go with a graph. */
export function Lists({lists}) {
  return (
    <div className={styles.lists}>
      {lists.map((l) => (
        <div key={l.name}>
          <span className={styles.listName}>{l.name}</span>
          <ol>{l.items.length ? l.items.map((x, i) => <li key={`${x.t}-${i}`} className={styles[{wait: 'swap', done: 'sorted', no: 'rejected'}[x.s]]}>{minus(x.t)}</li>) : <li className={styles.empty}>empty</li>}</ol>
        </div>
      ))}
    </div>
  );
}

// -- Tables --------------------------------------------------------------------------

export function TableView({rows, columns, corner, frame, ask, mini = false}) {
  const has = (list, i, j) => list.some(([x, y]) => x === i && y === j);
  const role = (i, j) => {
    if (frame.at && frame.at[0] === i && frame.at[1] === j) return 'key';
    if (frame.path.length) { const [x, y] = frame.path.at(-1); return x === i && y === j ? 'key' : has(frame.path, i, j) ? 'sorted' : ''; }
    if (!ask && frame.best && frame.best[0] === i && frame.best[1] === j) return 'sorted';
    return has(frame.from, i, j) ? 'compare' : '';
  };
  // in a narrow screen, the table scrolls sideways to show the current cell
  const wrap = useRef(null);
  const column = (frame.at || frame.path.at(-1))?.[1];
  useEffect(() => {
    if (column === undefined || mini) return;
    const cell = wrap.current?.querySelector(`tbody tr td:nth-child(${column + 2})`);
    if (cell) wrap.current.scrollLeft = cell.offsetLeft - wrap.current.clientWidth / 2;
  }, [column, mini]);
  // a shadow on each side where there is more table to see
  const [more, setMore] = useState({left: false, right: false});
  useEffect(() => {
    if (mini) return undefined;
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
  }, [columns.length, mini]);
  return (
    <div className={clsx(styles.tableBox, more.left && styles.moreLeft, more.right && styles.moreRight)}>
      <div ref={wrap} className={styles.tableWrap} {...(mini ? {} : {tabIndex: 0, role: 'group', 'aria-label': 'Table'})}>
        <table className={styles.table}>
          <thead><tr>{corner ? <th scope="col" className={styles.corner}>{corner}</th> : <td />}{columns.map((c, j) => <th key={j} scope="col" className={clsx(j === column && styles.here)}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}><th scope="row" className={clsx(i === (frame.at || frame.path.at(-1))?.[0] && styles.here)}>{r}</th>{columns.map((_, j) => <td key={j} className={styles[role(i, j)]}>{ask?.cell && ask.cell[0] === i && ask.cell[1] === j ? '?' : frame.cells[i][j]}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// -- Board -----------------------------------------------------------------------------

export function BoardView({n, frame, ask}) {
  const S = 40; const M = 20;
  const at = (k) => M + k * S + S / 2;
  const {queens, tried, attacker} = frame;
  return (
    <svg className={styles.board} viewBox={`0 0 ${n * S + M + 2} ${n * S + M + 2}`} role="img" aria-label={`Board. ${queens.length ? queens.map((r, c) => `Queen in column ${c}, row ${r}`).join('; ') : 'No queens'}`}>
      {Array.from({length: n}, (_, r) => Array.from({length: n}, (__, c) => {
        const attacked = queens.some((q, k) => c > k && (q === r || Math.abs(q - r) === c - k));
        return <rect key={`${r}-${c}`} x={M + c * S} y={M + r * S} width={S} height={S} className={clsx(styles.square, (r + c) % 2 && styles.squareDark, !ask && c === queens.length && attacked && styles.attacked)} />;
      }))}
      {Array.from({length: n}, (_, i) => (
        <g key={i} className={styles.coord}>
          <text x={at(i)} y="9" textAnchor="middle" dominantBaseline="central">{i}</text>
          <text x="9" y={at(i)} textAnchor="middle" dominantBaseline="central">{i}</text>
        </g>
      ))}
      {attacker !== undefined && !ask ? <line className={styles.attack} x1={at(attacker)} y1={at(queens[attacker])} x2={at(tried[1])} y2={at(tried[0])} /> : null}
      {queens.map((r, c) => <text key={c} className={clsx(styles.queen, (frame.placed === c || frame.result) && !ask && styles.queenNew)} x={at(c)} y={at(r) + 1} textAnchor="middle" dominantBaseline="central">♛</text>)}
      {tried && !ask ? <text className={styles.triedMark} x={at(tried[1])} y={at(tried[0]) + 1} textAnchor="middle" dominantBaseline="central">{frame.back ? '↩' : '✗'}</text> : null}
      {ask?.square ? <g className={styles.asked}><rect x={M + ask.square[1] * S + 1.5} y={M + ask.square[0] * S + 1.5} width={S - 3} height={S - 3} /><text x={at(ask.square[1])} y={at(ask.square[0]) + 1} textAnchor="middle" dominantBaseline="central">?</text></g> : null}
    </svg>
  );
}

export function Legend({items}) {
  return <ul className={styles.legend}>{items.map(([c, label]) => <li key={c} className={styles[c]}><i />{label}</li>)}</ul>;
}

// -- Text --------------------------------------------------------------------------------

/** A pattern that slides under a text. */
export function TextView({data, frame, mini = false}) {
  const {text, pattern} = data; const W = 36; const H = 36;
  const width = text.length * W + 4;
  const place = (i) => 2 + i * W;
  const role = (j) => (j === frame.at ? (frame.state === 'ok' ? 'sorted' : 'wrong') : frame.known > j ? 'compare' : frame.border === undefined && frame.at > j ? 'sorted' : 'rest');
  const inFound = (i) => frame.found.some((f) => i >= f && i < f + pattern.length);
  return (
    <>
      <div className={styles.tableWrap} {...(mini ? {} : {tabIndex: 0, role: 'group', 'aria-label': 'Text and pattern'})}>
        <svg className={styles.strip} viewBox={`0 0 ${width} 132`} style={mini ? undefined : {minWidth: `${Math.min(width, 26 * text.length)}px`, maxWidth: `${width * 1.35}px`}} role="img" aria-label={`Text ${text}. The pattern ${pattern} is at position ${frame.shift}.`}>
          {[...text].map((c, i) => (
            <g key={i} className={clsx(styles.cell, styles[inFound(i) ? 'sorted' : 'rest'])}>
              <text className={styles.index} x={place(i) + W / 2} y="9" textAnchor="middle">{i}</text>
              <rect x={place(i)} y="16" width={W} height={H} /><text x={place(i) + W / 2} y={16 + H / 2 + 1} textAnchor="middle" dominantBaseline="central">{c}</text>
            </g>
          ))}
          <g style={{transform: `translateX(${frame.shift * W}px)`}} className={styles.moving}>
            {[...pattern].map((c, j) => (
              <g key={j} className={clsx(styles.cell, styles[role(j)])}>
                <rect x={place(j)} y="66" width={W} height={H} /><text x={place(j) + W / 2} y={66 + H / 2 + 1} textAnchor="middle" dominantBaseline="central">{c}</text>
                {frame.border ? <text className={styles.index} x={place(j) + W / 2} y="117" textAnchor="middle">{frame.border[j]}</text> : null}
              </g>
            ))}
          </g>
        </svg>
      </div>
      {frame.border && !mini ? <p className={styles.muted}>Under each letter of the pattern, the length of the longest border up to it.</p> : null}
    </>
  );
}

// -- Trees --------------------------------------------------------------------------------

/** The levels of a B-tree. */
export function TreeView({frame, mini = false}) {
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
  const boxes = levels.flatMap((l, d) => l.map((b) => ({b, cx: left + at.get(b), y: d * Y + 4})));
  return (
    <div className={styles.tableWrap} {...(mini ? {} : {tabIndex: 0, role: 'group', 'aria-label': 'Tree'})}>
      <svg className={styles.strip} viewBox={`0 0 ${total + 8} ${levels.length * Y - Y + 40}`} style={mini ? undefined : {minWidth: `${Math.min(total, total * 0.72)}px`, maxWidth: `${Math.max(260, total * 1.35)}px`}} role="img" aria-label={said}>
        {boxes.map(({b, cx, y}) => (b.parent ? <line key={b.id} className={clsx(styles.line, styles.edge)} x1={left + at.get(b.parent) - width(b.parent) / 2 + b.childIndex * K} y1={y - Y + 30} x2={cx} y2={y} /> : null))}
        {boxes.sort((p, q) => p.b.id - q.b.id).map(({b, cx, y}) => (
          <g key={b.id} className={styles.moving} style={{transform: `translate(${cx - width(b) / 2}px, ${y}px)`}}>
            {(b.keys.length ? b.keys : ['']).map((k, j) => (
              <g key={j} className={clsx(styles.cell, styles[frame.added !== undefined && k === frame.added && b.state !== 'bad' ? 'sorted' : {bad: 'wrong', sorted: 'rest'}[b.state] || b.state || 'rest'])}>
                <rect x={j * K} width={K} height="30" /><text className={styles.keyLabel} x={j * K + K / 2} y="16" textAnchor="middle" dominantBaseline="central">{k}</text>
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
