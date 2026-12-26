/** The list of algorithms next to the workspace: one block for each category, that opens and closes. */
import React, {useEffect, useRef, useState} from 'react';
import clsx from 'clsx';
import {GROUPS, groupOf} from './groups';
import VizIcon from './icons';
import styles from './styles.module.css';

export default function Menu({name, href, choose, open}) {
  const current = groupOf(name).id;
  const [opened, setOpened] = useState([current]);
  const side = useRef(null);
  // the category of the chosen one is open, and in sight
  useEffect(() => { setOpened((o) => (o.includes(current) ? o : [current])); }, [current]);
  useEffect(() => {
    const el = side.current; const on = el?.querySelector('[aria-current]');
    if (on && (on.offsetTop < el.scrollTop || on.offsetTop + on.offsetHeight > el.scrollTop + el.clientHeight)) el.scrollTop = on.offsetTop - el.clientHeight / 2;
  }, [name, opened]);
  const item = (id, label) => <li key={id}><a href={href(id)} className={clsx(name === id && styles.sideOn)} aria-current={name === id ? 'page' : undefined} onClick={choose(id)}>{label}</a></li>;
  return (
    <>
      <nav ref={side} className={styles.side} aria-label="Algorithms">
        <a href="/visualizer" className={styles.all} onClick={choose(null)}><VizIcon name="grid" size={16} /> All the algorithms</a>
        {GROUPS.map((g) => {
          const is = opened.includes(g.id);
          return (
            <div key={g.id} className={clsx(styles.sideGroup, styles[g.color], g.id === current && styles.sideCurrent)}>
              <h2><button type="button" aria-expanded={is} onClick={() => setOpened(is ? opened.filter((x) => x !== g.id) : [...opened, g.id])}>
                <span className={styles.badge}><VizIcon name={g.id} size={16} /></span><span>{g.label}</span><i><VizIcon name="next" size={14} /></i>
              </button></h2>
              {is ? <ul>{g.id === 'sorting' ? item('race', 'Compare all') : null}{Object.entries(g.list).map(([id, a]) => item(id, a.name))}</ul> : null}
            </div>
          );
        })}
      </nav>
      <div className={styles.picker}>
        <a href="/visualizer" onClick={choose(null)} aria-label="All the algorithms"><VizIcon name="grid" /></a>
        <select aria-label="Algorithm" value={name} onChange={(e) => open(e.target.value)}>
          {GROUPS.map((g) => <optgroup key={g.id} label={g.label}>{g.id === 'sorting' ? <option value="race">Compare all</option> : null}{Object.entries(g.list).map(([id, a]) => <option key={id} value={id}>{a.name}</option>)}</optgroup>)}
        </select>
      </div>
    </>
  );
}
