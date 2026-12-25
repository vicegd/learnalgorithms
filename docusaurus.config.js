// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import {MOVED_PAGES} from './src/data/movedPages.js';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {themes as prismThemes} from 'prism-react-renderer';
import remarkAutolinkConcepts from './src/plugins/remark-autolink-concepts.js';
import pluginSiteData from './src/plugins/docusaurus-plugin-site-data.js';
import remarkCodeLineNumbers from './src/plugins/remark-code-line-numbers.js';
import remarkLessonMeta from './src/plugins/remark-lesson-meta.js';
import pluginLocalSearch from './src/plugins/docusaurus-plugin-local-search.js';
import {TOOLS} from './sidebars.js';
import {HEAD_SCRIPT as IMPORT_SCRIPT} from './src/utils/transfer.js';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

// Toggle the "Algorithm Sheets" section (navbar, homepage card, /algorithms
// routes, stats and cross-references). Content in ./algorithms is preserved.
const SHOW_ALGORITHMS = false;
const SHOW_NAV_SECTIONS = false;

// The colors of the code themes that do not reach a contrast of 4.5:1 (WCAG AA)
const READABLE = {
  'hsl(230, 4%, 64%)': '#6b6d75', // light: comments
  'hsl(221, 87%, 60%)': '#2f64d6', // light: functions
  'hsl(35, 99%, 36%)': '#8f5400', // light: classes and numbers
  'hsl(119, 34%, 47%)': '#3a7d39', // light: strings
  'hsl(5, 74%, 59%)': '#c22f1f', // light: properties
  'hsl(198, 99%, 37%)': '#0070a0', // light: urls
  'hsl(220, 10%, 40%)': '#8f97a5', // dark: comments
};
const readable = (theme) => ({
  ...theme,
  styles: theme.styles.map((s) => ({...s, style: {...s.style, ...(READABLE[s.style.color] ? {color: READABLE[s.style.color]} : {})}})),
});

/** Fonts as files: inlined in the CSS (Webpack's default below 10 kB), every page had to wait for those of KaTeX. */
const pluginFontFiles = () => ({
  name: 'font-files',
  configureWebpack(config) {
    const visit = (rule) => {
      if (!rule || typeof rule !== 'object') return;
      if (rule.test && /woff/.test(String(rule.test))) for (const u of [rule, ...[].concat(rule.use || [])]) if (u.options && 'limit' in u.options) u.options.limit = 512;
      [].concat(rule.oneOf || [], rule.rules || []).forEach(visit);
    };
    config.module.rules.forEach(visit);
    return {};
  },
});

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'learnalgorithms.dev',
  tagline: 'The design and analysis of algorithms, from intuition to proof',
  favicon: 'img/brand/favicon.ico',

  // Configuración de producción para tu dominio de Hostinger
  url: 'https://learnalgorithms.dev',
  baseUrl: '/',

  // GitHub Pages deployment configuration
  organizationName: 'vicegd', // Your GitHub username
  projectName: 'learnalgorithms', // Repository name
  deploymentBranch: 'gh-pages', // Branch where the compiled site will be published
  trailingSlash: false,

  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  customFields: {
    showAlgorithms: SHOW_ALGORITHMS,
  },
  // ... (deja el resto del archivo hacia abajo tal y como está por ahora)

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: './concepts',
          routeBasePath: 'concepts',
          sidebarPath: './sidebars.js',
          showLastUpdateTime: true,
          remarkPlugins: [remarkMath, remarkAutolinkConcepts, remarkCodeLineNumbers, remarkLessonMeta],
          rehypePlugins: [rehypeKatex],
        },
        // News of the site and notes on teaching algorithms (blog/)
        blog: {
          blogTitle: 'Blog',
          blogDescription: 'News of learnalgorithms.dev and notes on teaching and learning algorithms.',
          blogSidebarTitle: 'All posts',
          blogSidebarCount: 'ALL',
          archiveBasePath: null,
          onUntruncatedBlogPosts: 'throw',
          feedOptions: {type: 'rss', title: 'learnalgorithms.dev', copyright: 'Vicente García Díaz'},
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeKatex],
        },
        // The stats page is kept but not listed until it has more to show
        // and the tag and personal pages add nothing to search engines.
        sitemap: {
          ignorePatterns: ['/stats', '/admin/**', '/concepts/tags', '/concepts/tags/**', '/blog/tags', '/blog/tags/**', '/blog/authors', '/my-study', '/survey'],
          lastmod: 'date',
          changefreq: null,
          priority: null,
        },
        theme: {
          // KaTeX styles and fonts are served from this site (same version as the formulas, no third party).
          customCss: ['./node_modules/katex/dist/katex.min.css', './src/css/custom.css'],
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: 'img/brand/social-card.jpg',
      colorMode: {
        defaultMode: 'light',
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
      docs: {
        sidebar: {
          hideable: true,
        },
      },
      navbar: {
        title: 'learnalgorithms.dev',
        logo: {
          alt: 'learnalgorithms.dev logo',
          src: 'img/brand/logo.svg',
        },
        items: [
          // The "Concepts" and "Stats" menu entries are hidden for now: the
          // concepts are reached from the home page, and the stats page will
          // return when there is more to show. Set SHOW_NAV_SECTIONS to true
          // to bring them back.
          ...(SHOW_NAV_SECTIONS
            ? [
                {
                  type: 'docSidebar',
                  sidebarId: 'tutorialSidebar',
                  position: 'left',
                  label: 'Concepts',
                },
              ]
            : []),
          ...(SHOW_ALGORITHMS
            ? [
                {
                  type: 'docSidebar',
                  sidebarId: 'algorithmsSidebar',
                  docsPluginId: 'algorithms',
                  position: 'left',
                  label: 'Algorithms',
                },
              ]
            : []),
          ...(SHOW_NAV_SECTIONS
            ? [
                {
                  to: '/stats',
                  position: 'left',
                  label: 'Stats',
                },
              ]
            : []),
          // All the tools in one menu (the same list as the "Tools" part of the course sidebar)
          {
            type: 'dropdown',
            label: 'Tools',
            position: 'left',
            className: 'navbar-tools',
            items: TOOLS.map(({label, href}) => ({label, to: href})),
          },
          {
            to: '/my-study',
            label: 'My study',
            position: 'right',
            // Shows a dot when a question has a new answer (see NewAnswersFlag)
            className: 'navbar-my-study',
          },
        ],
      },
      footer: {
        style: 'dark',
        copyright: [
          `<div class="la-footer-credit">© ${new Date().getFullYear()} learnalgorithms.dev · Created by <a href="https://www.vicentegarciadiaz.com" target="_blank" rel="noopener noreferrer">Vicente García Díaz</a></div>`,
          '<nav class="la-footer-links" aria-label="Study tools">',
          // Both lists in alphabetical order
          '<a href="/ask">🙋 Ask a question</a>',
          '<a href="https://github.com/vicegd/learnalgorithms/issues/new/choose" target="_blank" rel="noopener noreferrer">🐞 Report an issue</a>',
          '<a href="/later">🔖 Review later</a>',
          '</nav>',
          '<nav class="la-footer-tech" aria-label="About the site">',
          '<a href="/about">About</a>',
          '<a href="/api-docs">API</a>',
          '<a href="/blog">Blog</a>',
          '<a href="/about#contact">Contact</a>',
          '<a href="/license">License</a>',
          '<a href="/privacy">Privacy</a>',
          '<a href="/site-map">Site map</a>',
          '</nav>',
          // The family of sites (same icon, one colour each)
          '<nav class="fam-family" aria-label="Related sites"><a href="https://algorithmscourse.com/"><img src="/img/family/algorithmscourse.svg" width="18" height="18" alt="">algorithmscourse.com</a><a href="https://learnalgorithms.dev/" aria-current="page"><img src="/img/family/learnalgorithms.svg" width="18" height="18" alt="">learnalgorithms.dev</a><a href="https://vicegd.github.io/algorithms/"><img src="/img/family/algorithms.svg" width="18" height="18" alt="">vicegd.github.io/algorithms</a><a href="https://trustworthy-algorithms.com/"><img src="/img/family/trustworthy.svg" width="18" height="18" alt="">trustworthy-algorithms.com</a></nav>',
        ].join(''),
      },
      prism: {
        theme: readable(prismThemes.oneLight),
        darkTheme: readable(prismThemes.oneDark),
        additionalLanguages: ['java', 'bash', 'latex'],
        magicComments: [
          {
            className: 'theme-code-block-highlighted-line',
            line: 'highlight-next-line',
            block: {start: 'highlight-start', end: 'highlight-end'},
          },
        ],
      },
    }),

  clientModules: ['./src/telemetry.js', './src/pwa.js', './src/scrollFocus.js', './src/movedSections.js'],

  headTags: [
    // Site name for search engines (shown above the result instead of the bare domain)
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'learnalgorithms.dev',
        url: 'https://learnalgorithms.dev/',
        author: {
          '@type': 'Person',
          name: 'Vicente García Díaz',
          url: 'https://www.vicentegarciadiaz.com',
          affiliation: {'@type': 'CollegeOrUniversity', name: 'University of Oviedo'},
          sameAs: ['https://orcid.org/0000-0003-2037-8548', 'https://github.com/vicegd'],
        },
      }),
    },
    {
      tagName: 'link',
      attributes: {rel: 'manifest', href: '/manifest.json'},
    },
    {
      tagName: 'link',
      attributes: {rel: 'apple-touch-icon', sizes: '180x180', href: '/img/brand/apple-touch-icon.png'},
    },
    {
      tagName: 'meta',
      attributes: {name: 'theme-color', content: '#2e8555'},
    },
    {
      tagName: 'meta',
      attributes: {name: 'apple-mobile-web-app-capable', content: 'yes'},
    },
    {
      tagName: 'meta',
      attributes: {name: 'mobile-web-app-capable', content: 'yes'},
    },
    {
      tagName: 'meta',
      attributes: {name: 'apple-mobile-web-app-title', content: 'LearnAlg'},
    },
    {
      tagName: 'meta',
      attributes: {name: 'apple-mobile-web-app-status-bar-style', content: 'default'},
    },
    // Security: Content Security Policy. GitHub Pages cannot send HTTP headers,
    // so the policy goes in a <meta> tag (frame-ancestors and report-uri are
    // not available this way). 'unsafe-inline' is needed by the inline scripts
    // of Docusaurus; every external origin is listed explicitly. stats.garcia.at is
    // the author's own cookieless visit counter for all his websites.
    {
      tagName: 'meta',
      attributes: {
        'http-equiv': 'Content-Security-Policy',
        content: "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://stats.garcia.at; worker-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https://i.ytimg.com; frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com; connect-src 'self' https://stats.garcia.at https://api.learnalgorithms.dev; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests",
      },
    },
    {
      tagName: 'meta',
      attributes: {name: 'referrer', content: 'strict-origin-when-cross-origin'},
    },
    // Data of "My study" that arrive in a link: taken out of the address before any
    // other script runs, so that nobody else can read them (src/utils/transfer.js)
    {tagName: 'script', attributes: {}, innerHTML: IMPORT_SCRIPT},
    // Cookieless visit counter shared by all the author's websites (stats.garcia.at):
    // page views, time on page and scroll; it follows route changes by itself.
    {
      tagName: 'script',
      attributes: {src: 'https://stats.garcia.at/s.js', defer: 'defer'},
    },
  ],

  plugins: [
    [pluginSiteData, {includeAlgorithms: SHOW_ALGORITHMS}],
    pluginLocalSearch,
    pluginFontFiles,
    // Old addresses of the lessons that have changed chapter
    [
      '@docusaurus/plugin-client-redirects',
      {redirects: [{from: '/api', to: '/api-docs'}, ...Object.entries(MOVED_PAGES).map(([from, to]) => ({from, to}))]},
    ],
    ...(SHOW_ALGORITHMS
      ? [
          [
            '@docusaurus/plugin-content-docs',
            {
              id: 'algorithms',
              path: './algorithms',
              routeBasePath: 'algorithms',
              sidebarPath: './sidebarsAlgorithms.js',
              remarkPlugins: [remarkMath, remarkAutolinkConcepts, remarkCodeLineNumbers],
              rehypePlugins: [rehypeKatex],
            },
          ],
        ]
      : []),
  ],
};

export default config;
