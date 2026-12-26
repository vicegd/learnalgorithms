# learnalgorithms.dev

[![Deploy](https://github.com/vicegd/learnalgorithms/actions/workflows/deploy.yml/badge.svg)](https://github.com/vicegd/learnalgorithms/actions/workflows/deploy.yml) [![API Tests](https://github.com/vicegd/learnalgorithms/actions/workflows/api-tests.yml/badge.svg)](https://github.com/vicegd/learnalgorithms/actions/workflows/api-tests.yml) [![CodeQL](https://github.com/vicegd/learnalgorithms/actions/workflows/codeql.yml/badge.svg)](https://github.com/vicegd/learnalgorithms/actions/workflows/codeql.yml) ![Docusaurus 3](https://img.shields.io/badge/Docusaurus-3-3ECC5F) ![Node 20+](https://img.shields.io/badge/Node-20%2B-339933)

> **From intuition to proof.** Lessons on the design and analysis of algorithms, with diagrams, step-by-step traces, proofs and exercises.

Live site: [https://learnalgorithms.dev](https://learnalgorithms.dev)

---

## About

**learnalgorithms.dev** is a course for any programmer, from recursion and data structures to advanced topics, based on the *Algorithmics* course of the University of Oviedo. It explains how algorithms are designed, why they work and how much they cost, from first principles to formal proofs. The website is free for everyone, with no registration and no ads.

Each chapter contains:

- **Lessons** with explanations, diagrams and step-by-step traces.
- **Practice boxes** with short activities to check understanding.
- **Proofs** of the results used in the lessons.
- A **summary** page to review the chapter, and **exercises** with solutions.
- A header in every lesson with its **reading time** and the lessons to **read first**.
- **References** and, for each classic algorithm, a link to its **original publication**.
- **Code** in Java, Python and JavaScript, which the reader can edit and run in the page, and Java implementations with tests in the [vicegd/algorithms](https://github.com/vicegd/algorithms) repository.

And for the whole course:

- **Practice** (`/practice`): questions that are new every time and corrected at once, and exams that are shared with a code.
- **Visualizer** (`/visualizer`): 60 algorithms step by step next to their code (pseudocode, Java, Python and JavaScript), in eleven categories, with the reader's own data and graphs, questions about the next step, and all the sorting algorithms compared at once.
- **Pseudocode: Llano** (`/pseudocode`): the notation of the visualizer, with the reason for each rule, a comparison with those of books and exams, and a box that checks what the reader writes.
- **Study paths** (`/study-paths`), **flashcards** with spaced repetition (`/flashcards`), a **dependency map** of the lessons (`/knowledge-graph`) and **benchmarks** (`/benchmarks`).
- **Big-O Cheat Sheet** (`/cheat-sheet`): interactive complexity comparison table with search, paradigm and property filters (*Stable*, *In-place*, *Optimal*), column sorting, and side-by-side comparison.
- **My study** (`/my-study`): the progress of the reader, kept only in the browser, which can be taken to another device with a link or a QR code.

---

## Content

All lessons live in `concepts/` and are served under `/concepts`.

```
Part 0. Before You Start
    1. First Steps
    2. Trees and Graphs
Part I. Foundations
    3. Principles of Algorithmics
    4. Analysis of Algorithms
Part II. Problem Domains
    5. Sorting
Part III. Design Techniques
    6. Brute Force
    7. Divide and Conquer
    8. Greedy Algorithms
    9. Dynamic Programming
    10. Backtracking
    11. Branch and Bound
    12. Choosing a Technique
Part IV. Execution Models
    13. Parallel Algorithms
    14. Large Data and Online Decisions
Part V. Going Further
    15. Advanced Data Structures
    16. Graphs, Text and Geometry
    17. Randomness and Approximation
Appendices
    A. Mathematical Background
Glossary
```

The `algorithms/` folder (algorithm sheets with interactive visualizers) is kept in the repository but is not published for now: it is switched off with `SHOW_ALGORITHMS` in `docusaurus.config.js`.

---

## Feedback

Found an error, have a suggestion or a question about a lesson? Use the links at the bottom of every page, or [open an issue](https://github.com/vicegd/learnalgorithms/issues/new/choose). The issue forms fill in the page automatically. For anything else, write to hello@learnalgorithms.dev.

---

## Tech stack

- **[Docusaurus 3](https://docusaurus.io/)** with React 19 and MDX, built with Docusaurus Faster (Rspack).
- **[KaTeX](https://katex.org/)** for mathematics (`remark-math` + `rehype-katex`).
- **SVG diagrams** imported as React components, with light and dark themes driven by CSS variables (`--dg-*`).
- **Custom components** available in every MDX file (`src/theme/MDXComponents.js`):
  `Figure`, `LessonMeta`, `Origin`, `ProofLink`, `RepoCode`, `ToSolution`, `ToStatement`.
- **Custom plugins** (`src/plugins/`):
  - `remark-autolink-concepts` — links concept terms to their lessons.
  - `remark-code-line-numbers` — line numbers in code blocks.
  - `remark-lesson-meta` — reading time and prerequisites under the title of each lesson. Prerequisites are listed in the front matter as permalinks (`prerequisites:`), and a wrong one fails the build.
  - `docusaurus-plugin-local-search` — builds `search-index.json` from the generated pages; the search box (`src/theme/SearchBar`) uses it in the browser, with no external service. Shortcut: Ctrl/Cmd + K or `/`.
  - `docusaurus-plugin-site-data` — site-wide metadata collected at build time.
- **Cookieless visit counter** (`stats.garcia.at/s.js`, the author's own statistics for all his websites) and an optional privacy-preserving **telemetry API** (`api/`, served at `api.learnalgorithms.dev` using Python stdlib + SQLite) for anonymous learning analytics and CSV export.
- **GitHub Pages** hosting, deployed by **GitHub Actions** on every push to `main`.

---

## Getting started

**Prerequisites:** Node.js ≥ 20 and npm (plus Python 3.12+ if running API tests).

```bash
npm install      # install dependencies
npm start        # dev server at http://localhost:3000
npm test         # run unit tests (node --test); the code of the lessons also needs java and python3
npm run build    # production build in build/
npm run serve    # preview the production build
npm run clear    # clear the Docusaurus cache

# Backend API tests
python -m unittest discover -s api/tests -v
```

---

## Project structure

```
├── concepts/                    # Lessons (MDX), one folder per chapter
│   ├── 00-index.mdx             # Overview of all parts and chapters
│   ├── glossary.mdx
│   └── NN-chapter-name/
│       ├── NN-lesson.mdx        # Lessons, in order
│       ├── summary.mdx          # Chapter summary (placed before the exercises)
│       ├── NN-exercises.mdx     # End-of-chapter exercises
│       ├── proofs.mdx           # Proofs referenced from the lessons
│       ├── references.mdx       # Bibliography
│       └── img/                 # SVG diagrams of the chapter
├── algorithms/                  # Algorithm sheets (not published yet)
├── api/                         # Privacy-preserving backend API (Python stdlib + SQLite)
├── blog/                        # Blog: news of the site and notes on teaching
├── src/
│   ├── components/              # React components (Figure, Origin, ProofLink, RepoCode…)
│   ├── css/custom.css           # Global styles, diagram colours, practice boxes
│   ├── pages/                   # Home page and tools: cheat sheet, flashcards, dependency map, benchmarks, practice, visualizer, study paths,
│   │                            # about, ask a question, my study, read later, survey, stats, API docs, license, privacy, research, site map
│   ├── practice/                # Generators of the practice questions, and traces of the sorting algorithms
│   ├── visual/                  # Steps of the other algorithms of the visualizer
│   ├── plugins/                 # Custom remark and Docusaurus plugins
│   ├── theme/                   # Swizzled/wrapped theme components (progress, feedback, sidebar, TOC)
│   ├── utils/                   # Shared client utilities (study progress, review, recommender, NLP…)
│   └── telemetry.js             # Anonymous telemetry client (page views, reading time, scroll, events)
├── tests/                       # JavaScript unit tests (node --test)
├── static/                      # Static files (images, CNAME, OpenAPI spec, service worker)
├── .github/
│   ├── ISSUE_TEMPLATE/          # Issue forms: error, suggestion, question
│   └── workflows/               # Deploy to GitHub Pages, API tests, CodeQL
├── docusaurus.config.js
└── sidebars.js                  # Parts and chapters of the sidebar
```

### Maintenance

[MAINTENANCE.md](MAINTENANCE.md) lists every place to update for common changes (lessons, chapters, pages, tools, browser data, API, brand). `npm run check` verifies that those places are in sync, and `npm run check:links`, the links of the built site; both run on every deploy.

Number prefixes in folder and file names set the order and are removed from the URLs.

---

## Deployment

Every push to `main` runs the consistency check and the tests, builds the site, checks its accessibility and its links, and publishes it to the `gh-pages` branch, served at [https://learnalgorithms.dev](https://learnalgorithms.dev). It takes a few minutes.

---

## Author

[Vicente García Díaz](https://www.vicentegarciadiaz.com)
School of Computer Science, University of Oviedo

---

## License

Copyright (c) 2026 Vicente García Díaz — All Rights Reserved.
Free to read on the website. Teachers may use parts of the lessons (figures, examples and exercises) in their classes, mentioning the site. No republishing, commercial use or use for AI training without written permission. See the [LICENSE](LICENSE) file and [learnalgorithms.dev/license](https://learnalgorithms.dev/license).
