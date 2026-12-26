/**
 * /visualizer — the algorithms of the course, step by step. The steps are recorded
 * by src/practice/sorting.js (also used by /practice) and src/visual/, and drawn by
 * src/components/Visualizer. Address: ?algorithm=insertion&data=5-2-9&step=12, and
 * for the graphs also graph= (see src/visual/data.js) and start=. Without an
 * algorithm, it is the gallery.
 */
import React, {useEffect, useRef, useState} from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import {trackEvent} from '@site/src/telemetry';
import {ALGORITHMS as SORTING} from '@site/src/practice/sorting';
import {GRAPH_ALGORITHMS} from '@site/src/visual/graphs';
import {TABLE_ALGORITHMS} from '@site/src/visual/tables';
import {TEXT_ALGORITHMS, readText} from '@site/src/visual/text';
import {unpackGraph} from '@site/src/visual/data';
import Gallery from '@site/src/components/Visualizer/Gallery';
import Race from '@site/src/components/Visualizer/Race';
import VizIcon from '@site/src/components/Visualizer/icons';
import {GraphPanel, QUEENS, QueensPanel, SortingPanel, TREES, TablePanel, TextPanel, TreePanel, kindOf} from '@site/src/components/Visualizer/panels';
import styles from '@site/src/components/Visualizer/styles.module.css';

const GROUPS = [
  {id: 'sorting', label: 'Sorting', list: SORTING},
  {id: 'graphs', label: 'Graphs', list: GRAPH_ALGORITHMS},
  {id: 'tables', label: 'Dynamic programming', list: TABLE_ALGORITHMS},
  {id: 'board', label: 'Backtracking', list: QUEENS},
  {id: 'text', label: 'Text', list: TEXT_ALGORITHMS},
  {id: 'trees', label: 'Trees', list: TREES},
];
const groupOf = (name) => GROUPS.find((g) => Object.hasOwn(g.list, name));
const known = (name) => name === 'race' || Boolean(groupOf(name));
const href = (id) => `/visualizer?algorithm=${id}`;

export default function VisualizerPage() {
  const [name, setName] = useState(null); // null: the gallery
  const [initial, setInitial] = useState({});
  const [custom, setCustom] = useState({}); // the graphs of the reader, shared by the algorithms of the same kind
  const [search, setSearch] = useState(TEXT_ALGORITHMS.kmp.data); // the same text for both algorithms

  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search);
      const id = known(params.get('algorithm')) ? params.get('algorithm') : null;
      const data = params.get('data');
      setInitial({data, step: Number(params.get('step')) || 0, start: Number(params.get('start')) || 0, key: window.location.search});
      const a = GRAPH_ALGORITHMS[id];
      const graph = a && unpackGraph(params.get('graph'), a);
      if (graph) setCustom((c) => ({...c, [kindOf(a)]: graph}));
      if (TEXT_ALGORITHMS[id] && data) setSearch((s) => readText(...data.split('-')) || s);
      setName(id);
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  const open = (id) => {
    if (id === name) return;
    setInitial({}); setName(id);
    window.history.pushState(null, '', id ? href(id) : '/visualizer');
    window.scrollTo(0, 0);
    if (id) trackEvent('visualizer_interact', {algorithm: id});
  };
  // links, so that they can be opened in another tab
  const choose = (id) => (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); open(id); };

  // in a long list, the chosen one is in sight
  const side = useRef(null);
  useEffect(() => {
    const el = side.current; const on = el?.querySelector('[aria-current]');
    if (on && (on.offsetTop < el.scrollTop || on.offsetTop + on.offsetHeight > el.scrollTop + el.clientHeight)) el.scrollTop = on.offsetTop - el.clientHeight / 2;
  }, [name]);

  const group = groupOf(name);
  const common = {initialStep: initial.step || 0};
  return (
    <Layout title="Visualizer" description="See the algorithms of the course step by step next to their code, forwards and backwards, with your own data: sorting, breadth-first and depth-first search, Dijkstra, Prim, Kruskal, dynamic programming tables, n-queens, searching in text and B-trees.">
      <main className={clsx(styles.main, name && styles.mainOpen)}>
        {name === null ? <Gallery groups={GROUPS} choose={choose} href={href} /> : (
          <>
            <nav ref={side} className={styles.side} aria-label="Algorithms">
              <a href="/visualizer" className={styles.all} onClick={choose(null)}><VizIcon name="grid" size={16} /> All the algorithms</a>
              {GROUPS.map((g) => (
                <div key={g.id}>
                  <h2>{g.label}</h2>
                  <ul>
                    {g.id === 'sorting' ? <li><a href={href('race')} className={clsx(name === 'race' && styles.sideOn)} aria-current={name === 'race' ? 'page' : undefined} onClick={choose('race')}>Compare all</a></li> : null}
                    {Object.entries(g.list).map(([id, a]) => <li key={id}><a href={href(id)} className={clsx(id === name && styles.sideOn)} aria-current={id === name ? 'page' : undefined} onClick={choose(id)}>{a.name}</a></li>)}
                  </ul>
                </div>
              ))}
            </nav>
            <div className={styles.picker}>
              <a href="/visualizer" onClick={choose(null)} aria-label="All the algorithms"><VizIcon name="grid" /></a>
              <select aria-label="Algorithm" value={name} onChange={(e) => open(e.target.value)}>
                {GROUPS.map((g) => <optgroup key={g.id} label={g.label}>{g.id === 'sorting' ? <option value="race">Compare all</option> : null}{Object.entries(g.list).map(([id, a]) => <option key={id} value={id}>{a.name}</option>)}</optgroup>)}
              </select>
            </div>
            {name === 'race' ? <Race choose={open} /> : null}
            {group?.id === 'sorting' ? <SortingPanel key={initial.key || ''} name={name} initial={initial.data} {...common} /> : null}
            {group?.id === 'graphs' ? <GraphPanel key={`${GRAPH_ALGORITHMS[name].graph} ${initial.key || ''}`} name={name} custom={custom} setCustom={setCustom} initialStart={initial.start} {...common} /> : null}
            {group?.id === 'tables' ? <TablePanel key={`${name} ${initial.key || ''}`} name={name} initial={initial.data} {...common} /> : null}
            {group?.id === 'board' ? <QueensPanel key={initial.key || ''} initial={initial.data} {...common} /> : null}
            {group?.id === 'text' ? <TextPanel name={name} data={search} setData={setSearch} {...common} /> : null}
            {group?.id === 'trees' ? <TreePanel key={initial.key || ''} initial={initial.data} {...common} /> : null}
          </>
        )}
      </main>
    </Layout>
  );
}
