import React, {useEffect, useMemo, useState} from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import {LATER_EVENT, hrefOf, loadLater, removeLater, sortLater, startReview} from '@site/src/utils/later';
import styles from '@site/src/components/Later/styles.module.css';

export default function LaterPage() {
  const data = usePluginData('docusaurus-plugin-site-data');
  const [items, setItems] = useState([]);
  const [finished, setFinished] = useState(false);

  const {order, titles} = useMemo(() => {
    const o = {};
    const t = {};
    (data?.concepts || []).forEach((c, i) => {
      const url = (c.url || '').replace(/\/$/, '');
      o[url] = i;
      t[url] = c.title;
    });
    return {order: o, titles: t};
  }, [data]);

  useEffect(() => {
    const sync = () => setItems(sortLater(loadLater(), order));
    sync();
    setFinished(new URLSearchParams(window.location.search).has('finished'));
    window.addEventListener(LATER_EVENT, sync);
    return () => window.removeEventListener(LATER_EVENT, sync);
  }, [order]);

  const groups = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.page === item.page) last.items.push(item);
    else groups.push({page: item.page, title: titles[item.page] || item.lesson || item.page, items: [item]});
  }

  return (
    <Layout title="Review later" description="Sections you marked to come back to.">
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <main className="container margin-vert--lg" style={{maxWidth: 760}}>
        <h1>🔖 Review later</h1>
        <p>
          When a section or subsection needs more attention than you can give it now (a formula, a proof, a tricky
          trace), mark it with the <strong>🔖 Later?</strong> button next to its title and keep reading. Come back here
          to go through them one by one. They are saved only in this browser.
        </p>
        {finished && items.length === 0 && (
          <p className={styles.notice} role="status">✓ Review finished: nothing left for later.</p>
        )}
        {finished && items.length > 0 && (
          <p className={styles.notice} role="status">Review finished. The sections you skipped are still here.</p>
        )}
        {items.length === 0 ? (
          !finished && <p className={styles.meta}>You have no sections marked for later.</p>
        ) : (
          <>
            <button type="button" className={styles.startBtn} onClick={() => startReview(items)}>
              Review them one by one ({items.length}) →
            </button>
            {groups.map((g) => (
              <section key={g.page} className={styles.lesson}>
                <h2><Link to={g.page}>{g.title}</Link></h2>
                <ul className={styles.list}>
                  {g.items.map((it) => (
                    <li key={it.anchor} className={`${styles.item} ${it.level === 3 ? styles.itemSub : ''}`}>
                      <Link to={hrefOf(it)} className={styles.itemTitle}>{it.title}</Link>
                      <span className={styles.meta}>{it.addedAt}</span>
                      <button type="button" className={styles.removeBtn}
                        onClick={() => removeLater(it.page, it.anchor, 'remove')}>
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </main>
    </Layout>
  );
}
