import React, {useEffect, useMemo, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import {LATER_EVENT, hrefOf, loadLater, removeLater, sortLater, startReview} from '@site/src/utils/later';
import styles from './styles.module.css';

/** The sections marked for later, inside My study: by chapter and lesson, to review one by one. */
export default function LaterList() {
  const data = usePluginData('docusaurus-plugin-site-data');
  const [items, setItems] = useState([]);
  const [finished, setFinished] = useState(false);

  const {order, titles, chapters} = useMemo(() => {
    const o = {};
    const t = {};
    const ch = {};
    (data?.concepts || []).forEach((c, i) => {
      const url = (c.url || '').replace(/\/$/, '');
      o[url] = i;
      t[url] = c.title;
      ch[url] = c.chapter || c.category || '';
    });
    return {order: o, titles: t, chapters: ch};
  }, [data]);

  useEffect(() => {
    const sync = () => setItems(sortLater(loadLater(), order));
    sync();
    setFinished(new URLSearchParams(window.location.search).has('finished'));
    window.addEventListener(LATER_EVENT, sync);
    return () => window.removeEventListener(LATER_EVENT, sync);
  }, [order]);

  // Chapter -> lesson -> sections, in course order.
  const chaptersList = [];
  for (const item of items) {
    const chapter = chapters[item.page] || 'Other';
    let ch = chaptersList[chaptersList.length - 1];
    if (!ch || ch.name !== chapter) {
      ch = {name: chapter, lessons: []};
      chaptersList.push(ch);
    }
    let lesson = ch.lessons[ch.lessons.length - 1];
    if (!lesson || lesson.page !== item.page) {
      lesson = {page: item.page, title: titles[item.page] || item.lesson || item.page, items: []};
      ch.lessons.push(lesson);
    }
    lesson.items.push(item);
  }

  // The lesson footer and the review bar link here; the list appears after the page has loaded.
  const box = useRef(null);
  const shown = items.length > 0 || finished;
  useEffect(() => {
    if (shown && window.location.hash === '#later') box.current?.scrollIntoView({block: 'start'});
  }, [shown]);

  if (!shown) return null;
  return (
    <section id="later" ref={box} className={styles.laterCard}>
      <h2>🔖 Review later</h2>
      {finished && (
        <p className={styles.notice} role="status">
          {items.length === 0 ? '✓ Review finished: nothing left for later.' : 'Review finished. The sections you skipped are still here.'}
        </p>
      )}
      {items.length > 0 && (
        <button type="button" className={styles.startBtn} onClick={() => startReview(items)}>
          Review them one by one ({items.length}) →
        </button>
      )}
      {chaptersList.map((ch) => (
        <section key={ch.name} className={styles.chapter}>
          <h3 className={styles.chapterTitle}>Chapter {ch.name}</h3>
          {ch.lessons.map((g) => (
            <div key={g.page} className={styles.lesson}>
              <h4 className={styles.lessonTitle}>
                <Link to={g.page}>{g.title}</Link>
                <span className={styles.meta}> · {g.items.length} {g.items.length === 1 ? 'section' : 'sections'}</span>
              </h4>
              <ul className={styles.list}>
                {g.items.map((it) => (
                  <li key={it.anchor} className={`${styles.item} ${it.level === 3 ? styles.itemSub : ''}`}>
                    <Link to={hrefOf(it)} className={styles.itemTitle}>
                      {it.level === 3 ? '↳ ' : ''}{it.title}
                    </Link>
                    <span className={styles.meta}>{it.addedAt}</span>
                    <button type="button" className={styles.removeBtn}
                      onClick={() => removeLater(it.page, it.anchor, 'remove')}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </section>
  );
}
