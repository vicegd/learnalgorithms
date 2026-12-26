/** The pictures of the arrays, trees, hash tables, rods, intervals and matrices of /visualizer. The colors, as in Views.jsx. */
import React from 'react';
import clsx from 'clsx';
import {place} from '@site/src/visual/layout';
import styles from './styles.module.css';

export const minus = (t) => String(t).replace(/(^|[\s(=,])-(\d)/g, '$1−$2');

/** One or more rows of cells. `at` are the pointers under the first row, and `band` the part of it that matters. */
export function CellsView({rows, at = {}, band, mini = false}) {
  const n = Math.max(...rows.map((r) => r.cells.length));
  const pointers = Object.entries(at);
  return (
    <div className={clsx(styles.cells, mini && styles.cellsMini, mini && n > 12 && styles.crowded)} style={{'--n': n}}>
      {rows.map((row, k) => (
        <div key={row.name} className={styles.cellRow}>
          {mini ? null : <span className={styles.rowName}>{row.name}</span>}
          <div className={styles.cellLine} role="img" aria-label={`${row.name}: ${row.cells.map((c) => c.t || 'empty').join(', ')}`}>
            {k === 0 && band && !mini ? <span className={styles.window} style={{transform: `translateX(${band[0] * 100}%)`, '--w': band[1] - band[0] + 1}}><i /></span> : null}
            {row.cells.map((c, i) => <span key={i} className={clsx(styles.box, styles[c.s])}><b key={c.t}>{minus(c.t)}</b></span>)}
          </div>
          {mini || row.plain ? null : <div className={clsx(styles.cellLine, styles.cellIndex)} aria-hidden="true">{row.cells.map((_, i) => <span key={i}>{i + (row.from || 0)}</span>)}</div>}
          {k === 0 && pointers.length && !mini ? (
            <div className={clsx(styles.pointers, styles.cellPointers)} aria-hidden="true">
              {pointers.map(([name, p], i) => {
                const above = pointers.slice(0, i).filter(([, q]) => Math.abs(q - p) <= (n > 10 ? 1 : 0)).length;
                return <span key={name} style={{transform: `translate(${p * 100}%, ${above * 1.35}rem)`, justifyContent: n > 10 && p === n - 1 ? 'flex-end' : undefined}}><b>{name}</b></span>;
              })}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/**
 * Any tree. `whole`: the tree of the last frame, if this one only grows, so that
 * the nodes do not move. `binary`: left and right matter.
 */
export function NodeTree({tree, whole, binary = false, room = 0, mini = false}) {
  const {at, columns, levels} = place(whole || tree, binary);
  const n = Math.max(columns, room); const r = 17; const long = tree.some((x) => x.label.length > 3);
  const W = long ? 78 : tree.some((x) => x.sub) ? 58 : 46; const H = tree.some((x) => x.sub) ? 66 : 56; const rx = long ? 32 : r;
  const width = Math.max(n * W, 230); const left = (width - columns * W) / 2;
  const pos = (id) => { const [c, l] = at.get(id); return [left + (c + 0.5) * W, l * H + r + 5]; };
  const height = Math.max(1, levels) * H + (tree.some((x) => x.sub) ? 4 : -12);
  if (!tree.length) return <p className={styles.nothing}>empty</p>;
  return (
    <div className={styles.tableWrap} {...(mini ? {} : {tabIndex: 0, role: 'group', 'aria-label': 'Tree'})}>
      <svg className={clsx(styles.strip, !mini && styles.tree)} viewBox={`0 0 ${width} ${height}`} style={mini ? undefined : {minWidth: `${Math.min(width, width * 0.55)}px`, maxWidth: `${Math.min(width * 1.45, 1000)}px`}} role="img" aria-label={tree.map((x) => `${x.label}${x.sub ? ` ${x.sub}` : ''}${x.parent === null ? ', root' : ''}`).join('; ')}>
        {tree.map((x) => {
          if (x.parent === null) return null;
          const [x1, y1] = pos(x.parent); const [x2, y2] = pos(x.id);
          return (
            <g key={x.id} className={clsx(x.s === 'out' && styles.faint)}>
              <line className={clsx(styles.line, styles.edge, x.dashed && styles.dashed)} x1={x1} y1={y1} x2={x2} y2={y2} />
              {x.edge && !mini ? <text className={styles.edgeText} x={(x1 + x2) / 2 + (x2 < x1 ? -9 : 9)} y={(y1 + y2) / 2 + 2} textAnchor={x2 < x1 ? 'end' : 'start'} dominantBaseline="central">{x.edge}</text> : null}
            </g>
          );
        })}
        {[...tree].sort((a, b) => (String(a.id) < String(b.id) ? -1 : 1)).map((x) => {
          const [cx, cy] = pos(x.id);
          return (
            <g key={x.id} className={clsx(styles.node, styles.treeNode, styles.moving, styles[x.s || 'rest'])} style={{transform: `translate(${cx}px, ${cy}px)`}}>
              {long ? <rect x={-rx} y={-r + 2} width={2 * rx} height={2 * r - 4} rx="9" /> : x.box ? <rect x={-r + 1} y={-r + 1} width={2 * r - 2} height={2 * r - 2} rx="6" /> : <circle r={r} />}
              <text textAnchor="middle" dominantBaseline="central" y="0.5">{x.label}</text>
              {x.sub && !mini ? <text className={styles.subText} textAnchor="middle" dominantBaseline="central" y={r + 11}>{x.sub}</text> : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** A hash table: each position, with its list. */
export function ChainsView({table, mini = false}) {
  return (
    <ol className={clsx(styles.chains, mini && styles.chainsMini, table.length > 8 && styles.chainsTwo)} style={{'--rows': Math.ceil(table.length / 2)}}>
      {table.map((row, i) => (
        <li key={i}>
          <span className={clsx(styles.box, styles[row.s])}><b>{i}</b></span>
          {row.items.map((x, k) => <span key={`${x.t}-${row.items.slice(0, k).filter((y) => y.t === x.t).length}`} className={clsx(styles.box, styles.link, styles[x.s])}><b>{x.t}</b></span>)}
        </li>
      ))}
    </ol>
  );
}

/** The towers of Hanoi. Each disc keeps its element, and flies to its new rod. */
export function RodsView({rods, disc, mini = false}) {
  const n = Math.max(1, rods.reduce((x, r) => x + r.discs.length, 0)); const W = 190; const h = 20;
  const all = rods.flatMap((r, k) => r.discs.map((d, i) => ({d, k, i}))).sort((a, b) => a.d - b.d);
  const base = n * h + 34;
  return (
    <svg className={clsx(styles.strip, styles.rods)} viewBox={`0 0 ${3 * W} ${base + (mini ? 6 : 28)}`} role="img" aria-label={rods.map((r) => `${r.name}: ${r.discs.length ? r.discs.join(', ') : 'empty'}`).join('; ')}>
      {rods.map((r, k) => (
        <g key={r.name}>
          <rect className={styles.rod} x={k * W + W / 2 - 3.5} y="10" width="7" height={base - 10} rx="3" />
          <rect className={styles.rod} x={k * W + 8} y={base} width={W - 16} height="6" rx="3" />
          {mini ? null : <text className={styles.rodName} x={k * W + W / 2} y={base + 20} textAnchor="middle">{r.name}</text>}
        </g>
      ))}
      {all.map(({d, k, i}) => {
        const w = 44 + (d * 118) / n;
        return (
          <g key={d} className={clsx(styles.cell, styles.moving, styles[d === disc ? 'key' : 'sorted'])} style={{transform: `translate(${k * W + W / 2}px, ${base - (i + 1) * h}px)`}}>
            <rect className={styles.disc} x={-w / 2} width={w} height={h - 2} rx="8" />{mini ? null : <text className={styles.keyLabel} y={h / 2} textAnchor="middle" dominantBaseline="central">{d}</text>}
          </g>
        );
      })}
    </svg>
  );
}

/** Requests of a room, on a line of time. `free`: from when it is free. */
export function IntervalsView({bars, free, mini = false}) {
  const from = Math.min(...bars.map((b) => b.from)); const to = Math.max(...bars.map((b) => b.to));
  const W = 560; const H = 28; const x = (t) => 14 + ((t - from) * (W - 28)) / Math.max(1, to - from); const step = [1, 2, 5, 10, 20, 50].find((s) => (to - from) / s <= 16) || 100;
  const bottom = bars.length * H + 8;
  return (
    <svg className={clsx(styles.strip, styles.intervals)} viewBox={`0 0 ${W} ${bottom + (mini ? 0 : 22)}`} role="img" aria-label={bars.map((b) => `${b.name}, from ${b.from} to ${b.to}${b.s === 'sorted' ? ', accepted' : b.s === 'out' ? ', rejected' : ''}`).join('; ')}>
      {Array.from({length: to - from + 1}, (_, i) => from + i).filter((t) => (t - from) % step === 0).map((t) => (
        <g key={t}><line className={styles.tick} x1={x(t)} x2={x(t)} y1="2" y2={bottom} />{mini ? null : <text className={styles.edgeText} x={x(t)} y={bottom + 13} textAnchor="middle">{t}</text>}</g>
      ))}
      {free === null || free === undefined || mini ? null : <><rect className={styles.busy} x="0" y="2" width={x(free)} height={bottom - 2} /><line className={styles.freeLine} x1={x(free)} x2={x(free)} y1="2" y2={bottom} /></>}
      {bars.map((b, i) => (
        <g key={b.name} className={clsx(styles.cell, styles[b.s || 'rest'], b.now && styles.nowBar)}>
          <rect x={x(b.from) + 1} y={i * H + 6} width={x(b.to) - x(b.from) - 2} height={H - 6} rx="6" />
          <text className={styles.keyLabel} x={(x(b.from) + x(b.to)) / 2} y={i * H + 6 + (H - 6) / 2 + 0.5} textAnchor="middle" dominantBaseline="central">{b.name}</text>
        </g>
      ))}
    </svg>
  );
}

/** A small matrix with names in its rows and columns. */
export function GridView({grid, rows, columns, corner, ask}) {
  return (
    <div className={styles.tableWrap}>
      <table className={clsx(styles.table, styles.grid)}>
        <thead><tr>{corner ? <th scope="col" className={styles.corner}>{corner}</th> : <td />}{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{grid.map((row, i) => <tr key={rows[i]}><th scope="row">{rows[i]}</th>{row.map((c, j) => <td key={j} className={styles[c.s]}>{ask && ask(c) ? '?' : minus(c.t)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** A small Sudoku of 4 × 4. The given digits are in bold. */
export function SudokuView({cells}) {
  return (
    <div className={styles.sudoku} role="img" aria-label={[0, 1, 2, 3].map((r) => `Row ${r + 1}: ${cells.slice(4 * r, 4 * r + 4).map((c) => c.t || 'empty').join(', ')}`).join('; ')}>
      {cells.map((c, i) => <span key={i} className={clsx(styles[c.s], c.given && styles.given)}>{c.t}</span>)}
    </div>
  );
}

/** Points in the plane, with their names, and the lines of the hull. */
export function PointsView({frame, mini = false}) {
  const at = ([x, y]) => [18 + x * 24, 306 - y * 24]; const E = {tree: 'edgeTree', look: 'edgeLook', no: 'edgeNo'};
  return (
    <svg className={styles.graph} style={mini ? undefined : {maxWidth: 470}} viewBox="0 0 520 324" role="img" aria-label={frame.points.map((p, i) => `${frame.names[i]} (${p.join(', ')})${frame.states[i] === 'sorted' ? ', corner' : ''}`).join('; ')}>
      {frame.path.map(([a, b, s], i) => { const [x1, y1] = at(frame.points[a]); const [x2, y2] = at(frame.points[b]); return <line key={i} className={clsx(styles.line, styles[E[s]])} x1={x1} y1={y1} x2={x2} y2={y2} />; })}
      {frame.points.map((p, i) => { const [x, y] = at(p); return (
        <g key={i} className={clsx(styles.node, styles[frame.states[i] || 'rest'])}>
          <circle cx={x} cy={y} r="12" />{mini ? null : <text className={styles.pointName} x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="central">{frame.names[i]}</text>}
        </g>
      ); })}
    </svg>
  );
}
