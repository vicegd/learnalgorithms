/**
 * Course structured data (schema.org) for search engines, on the course
 * overview page: an ItemList with one Course per chapter, in "all-in-one"
 * form (https://developers.google.com/search/docs/appearance/structured-data/course).
 *
 * Built from sidebars.js, so it follows the chapters automatically.
 */
import React from 'react';
import Head from '@docusaurus/Head';
import sidebars from '@site/sidebars';

const SITE = 'https://learnalgorithms.dev';
const PROVIDER = {'@type': 'Organization', name: 'learnalgorithms.dev', sameAs: SITE};

/** First sentence of a chapter description (search engines show only a short text). */
function firstSentence(text) {
  const m = text.match(/^.*?[.:](\s|$)/);
  return (m ? m[0] : text).replace(/:\s*$/, '.').trim();
}

/** Chapters (categories with a generated index page) in sidebar order. */
function chapters(items, out = []) {
  for (const item of items) {
    if (item && item.type === 'category') {
      if (item.link && item.link.type === 'generated-index') {
        out.push({
          name: item.label.replace(/^[0-9A-Z]+\.\s*/, ''),
          url: `${SITE}/concepts${item.link.slug}`,
          description: firstSentence(item.link.description || item.label),
        });
      }
      chapters(item.items || [], out);
    }
  }
  return out;
}

export default function CourseStructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: chapters(sidebars.tutorialSidebar).map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Course',
        url: c.url,
        name: c.name,
        description: c.description,
        provider: PROVIDER,
        inLanguage: 'en',
        isAccessibleForFree: true,
      },
    })),
  };
  return (
    <Head>
      <script type="application/ld+json">{JSON.stringify(data)}</script>
    </Head>
  );
}
