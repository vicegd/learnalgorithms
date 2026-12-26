/**
 * /visualizer — the algorithms of the course, step by step. The steps are recorded
 * by src/practice/sorting.js (also used by /practice) and src/visual/, and drawn by
 * src/components/Visualizer. Address: ?algorithm=insertion&data=5-2-9&step=12, and
 * for the graphs also graph= (see src/visual/data.js) and start=. Without an
 * algorithm, it is the gallery.
 */
import React, {useEffect, useState} from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import {trackEvent} from '@site/src/telemetry';
import {ALGORITHMS as SORTING} from '@site/src/practice/sorting';
import {GRAPH_ALGORITHMS} from '@site/src/visual/graphs';
import {TABLE_ALGORITHMS} from '@site/src/visual/tables';
import {TEXT_ALGORITHMS, readText} from '@site/src/visual/text';
import {unpackGraph} from '@site/src/visual/data';
import Gallery from '@site/src/components/Visualizer/Gallery';
import Menu from '@site/src/components/Visualizer/Menu';
import Race from '@site/src/components/Visualizer/Race';
import {known} from '@site/src/components/Visualizer/groups';
import {GraphPanel, QueensPanel, SortingPanel, TablePanel, TextPanel, TreePanel, kindOf} from '@site/src/components/Visualizer/panels';
import {SIMPLE, SimplePanel} from '@site/src/components/Visualizer/simple';
import styles from '@site/src/components/Visualizer/styles.module.css';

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

  const is = (list) => Object.hasOwn(list, name || '');
  const common = {initialStep: initial.step || 0};
  return (
    <Layout title="Visualizer" description="See 60 algorithms step by step next to their pseudocode, forwards and backwards, with your own data: searching, sorting, trees, hash tables, recursion, graphs, shortest paths, greedy algorithms, dynamic programming, backtracking, and branch and bound.">
      <main className={clsx(styles.main, name && styles.mainOpen)}>
        {name === null ? <Gallery choose={choose} href={href} /> : (
          <>
            <Menu name={name} href={href} choose={choose} open={open} />
            {name === 'race' ? <Race choose={open} /> : null}
            {is(SIMPLE) ? <SimplePanel key={`${name} ${initial.key || ''}`} name={name} initial={initial.data} {...common} /> : null}
            {is(SORTING) ? <SortingPanel key={initial.key || ''} name={name} initial={initial.data} {...common} /> : null}
            {is(GRAPH_ALGORITHMS) ? <GraphPanel key={`${GRAPH_ALGORITHMS[name].graph} ${initial.key || ''}`} name={name} custom={custom} setCustom={setCustom} initialStart={initial.start} {...common} /> : null}
            {is(TABLE_ALGORITHMS) ? <TablePanel key={`${name} ${initial.key || ''}`} name={name} initial={initial.data} {...common} /> : null}
            {name === 'queens' ? <QueensPanel key={initial.key || ''} initial={initial.data} {...common} /> : null}
            {is(TEXT_ALGORITHMS) ? <TextPanel name={name} data={search} setData={setSearch} {...common} /> : null}
            {name === 'btree' ? <TreePanel key={initial.key || ''} initial={initial.data} {...common} /> : null}
          </>
        )}
      </main>
    </Layout>
  );
}
