/**
 * /site-map — a human-readable map of the whole site.
 *
 * The lessons come from the build-time site data plugin, so the page stays up
 * to date when lessons are added, renamed or moved. (The XML sitemap for search
 * engines is generated separately by Docusaurus at /sitemap.xml.)
 */
import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import styles from './site-map.module.css';

/** Chapters in reading order: numbered chapters, then the appendices. */
function chapterRank(chapter) {
  const m = chapter.match(/^(\d+)\./);
  if (m) return Number(m[1]);
  if (/^[A-Z]\./.test(chapter)) return 100 + chapter.charCodeAt(0);
  return 1000;
}

/** Within a chapter: the lessons first, then the summary, exercises, proofs and references. */
const TAIL = ['summary', 'exercises', 'proofs', 'references'];
function lessonRank(url) {
  const slug = url.split('/').pop();
  const i = TAIL.indexOf(slug);
  return i === -1 ? 0 : i + 1;
}

const TOOLS = [
  {to: '/benchmarks', label: 'Benchmarks', text: 'Compare JavaScript with WebAssembly, and measure the speedup of several cores, in your browser.'},
  {to: '/cheat-sheet', label: 'Big-O cheat sheet', text: 'Complexities of every algorithm in the course, with filters.'},
  {to: '/knowledge-graph', label: 'Dependency map', text: 'How the lessons depend on each other.'},
  {to: '/flashcards', label: 'Flashcards', text: 'Spaced-repetition cards to review the key ideas.'},
  {to: '/my-study', label: 'My study', text: 'Your progress, study path, practice, flashcards and questions; take them to another device.'},
  {to: '/practice', label: 'Practice', text: 'Questions that are new every time and corrected at once, and exams that can be shared with a code.'},
  {to: '/later', label: 'Review later', text: 'The sections you marked to come back to.'},
  {to: '/study-paths', label: 'Study paths', text: 'Ways of going through the course with a goal: from scratch, interviews, an exam…'},
  {to: '/visualizer', label: 'Visualizer', text: 'Sorting, graphs, dynamic programming tables, n-queens, searching in text and B-trees, step by step, with your own data.'},
];

const PARTICIPATE = [
  {to: '/ask', label: 'Ask a question', text: 'Ask the author privately and anonymously.'},
  {to: '/about#contact', label: 'Contact', text: 'Write an email to the author about anything else.'},
  {to: '/survey', label: 'Course survey', text: 'End-of-course survey for students of Algorithmics.'},
  {href: 'https://github.com/vicegd/learnalgorithms/issues/new/choose', label: 'Report an issue', text: 'Report an error or suggest an improvement on GitHub.'},
];

const ABOUT = [
  {to: '/about', label: 'About', text: 'What the site is, who makes it and how to cite it.'},
  {to: '/api-docs', label: 'API', text: 'Documentation of the public API.'},
  {to: '/blog', label: 'Blog', text: 'News of the site and notes on teaching algorithms.'},
  {href: 'https://vicegd.github.io/algorithms/', label: 'Code repository', text: 'Java implementations of the algorithms, with tests.'},
  {to: '/license', label: 'License', text: 'Terms of use, and how teachers can use the material in their classes.'},
  {to: '/privacy', label: 'Privacy', text: 'What the site collects and what it does not.'},
  {to: '/research', label: 'Research study', text: 'Information sheet of the research study.'},
];

/** Overview of the site: home and its four groups. Each box jumps to its part of the list. */
const GROUPS = [
  {label: 'Lessons', sub: 'Chapters, appendix…', href: '#lessons', cls: 'course'},
  {label: 'Study tools', sub: 'Tools, My study…', href: '#tools', cls: 'tools'},
  {label: 'Ask and take part', sub: 'Questions, survey…', href: '#participate', cls: 'study'},
  {label: 'About the site', sub: 'About, legal…', href: '#about', cls: 'about'},
];

function Overview() {
  const xs = [40, 195, 350, 505];
  return (
    <svg className={styles.overview} viewBox="0 0 680 216" role="group" aria-labelledby="overview-title">
      <title id="overview-title">Overview of the site map: lessons, study tools, ask and take part, and about the site.</title>
      <a href="/">
        <rect className={styles.home} x="250" y="10" width="180" height="44" rx="8" />
        <text className={styles.homeText} x="340" y="32" textAnchor="middle" dominantBaseline="central">learnalgorithms.dev</text>
      </a>
      <path className={styles.edge} d="M340 54 V80 M107 80 H572 M107 80 V120 M262 80 V120 M417 80 V120 M572 80 V120" />
      {GROUPS.map((g, i) => (
        <a key={g.label} href={g.href} className={styles[g.cls]}>
          <rect x={xs[i]} y="120" width="135" height="56" rx="8" />
          <text className={styles.nodeTitle} x={xs[i] + 67.5} y="140" textAnchor="middle" dominantBaseline="central">{g.label}</text>
          <text className={styles.nodeSub} x={xs[i] + 67.5} y="160" textAnchor="middle" dominantBaseline="central">{g.sub}</text>
        </a>
      ))}
    </svg>
  );
}

function LinkList({items}) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.label}>
          <Link to={item.to} href={item.href}>{item.label}</Link>
          {item.text ? <span className={styles.note}> — {item.text}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export default function SiteMap() {
  const {concepts = []} = usePluginData('docusaurus-plugin-site-data') || {};

  // Group the lessons by chapter, keeping the order of the files.
  const chapters = new Map();
  concepts
    .filter((c) => c.chapter)
    .forEach((c, i) => {
      if (!chapters.has(c.chapter)) chapters.set(c.chapter, []);
      chapters.get(c.chapter).push({...c, i});
    });
  const ordered = [...chapters.entries()].sort((a, b) => chapterRank(a[0]) - chapterRank(b[0]));

  return (
    <Layout title="Site map" description="Every lesson, tool and page of learnalgorithms.dev.">
      <main className={`container margin-vert--lg ${styles.page}`}>
        <h1>Site map</h1>
        <p>
          Every page of the site. The lessons are also in the sidebar of the{' '}
          <Link to="/concepts">course overview</Link>.
        </p>
        <Overview />
        <p>
          To see how the lessons depend on each other, open the{' '}
          <Link to="/knowledge-graph">Dependency Map</Link>.
        </p>

        <h2 id="lessons">Lessons</h2>
        <div className={styles.grid}>
          {ordered.map(([chapter, lessons]) => {
            const overview = lessons[0].url.split('/').slice(0, 3).join('/');
            const sorted = [...lessons].sort((a, b) => lessonRank(a.url) - lessonRank(b.url) || a.i - b.i);
            return (
              <section key={chapter} className={styles.chapter}>
                <h3><Link to={overview}>{chapter}</Link></h3>
                <ul className={styles.list}>
                  {sorted.map((l) => (
                    <li key={l.url}>
                      <Link to={l.url}>{l.title}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          <section className={styles.chapter}>
            <h3>Reference</h3>
            <ul className={styles.list}>
              <li><Link to="/concepts">Course overview</Link></li>
              <li><Link to="/concepts/glossary">Glossary</Link></li>
            </ul>
          </section>
        </div>

        <h2 id="tools">Study tools</h2>
        <LinkList items={TOOLS} />

        <h2 id="participate">Ask and take part</h2>
        <LinkList items={PARTICIPATE} />

        <h2 id="about">About the site</h2>
        <LinkList items={ABOUT} />
      </main>
    </Layout>
  );
}
