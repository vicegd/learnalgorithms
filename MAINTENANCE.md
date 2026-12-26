# Maintenance guide

Several parts of the site repeat the same names or depend on each other. This guide lists, for the changes that happen most often, every place that has to be updated. Three commands find most of the mistakes, and all of them run on every deploy: `npm run check` (places that must say the same), `npm run check:links` (every link, and every section of a link, on the built site) and `npm run check:a11y` (images without alt text, links without text, more than one `h1`, skipped heading levels, duplicated ids, on the built site).

When something gets out of sync and no command notices, fix it and **add the check** to `scripts/check-consistency.mjs`; if a command cannot see it, add it to the table below.

## Checklist: what to review after a change

Find the rows of what has changed, and review what they say. **Auto** is checked by a command, which fails with a message; **by hand** is what no command can see.

| Change | Auto (`check`, `test`, `build`, `check:links`) | By hand |
| :--- | :--- | :--- |
| **A lesson** is added, split, moved or renamed | Its number and position; the course overview (order, titles, number of exercises); links from its summary; prerequisites; "next lesson" and "previous lesson"; every link and section | The introduction and "What you will learn"; the card of the chapter on the home page (`index.js`); study paths; questions at the end of the lesson (`lessonPractice.js`); icon; `movedPages.js` (pages and sections); the description of the chapter in `sidebars.js` |
| **New content** in a lesson (an algorithm, a concept) | The code in the three languages; Java files that are linked | Cheat sheet, flashcards, glossary, practice questions, visualizer, summary, exercises, and references with the original paper |
| **The example** of a lesson changes | The results that the tests compare | The figure, the trace, the text around it, the visualizer, and the exercises that use it |
| **A chapter** | Sidebar, home page, folder, overview, README, exercise numbers | The text of `about.md`, the home page and the README that lists what the course covers; `chapterLabel()`; the visible numbers in the text ("chapter 14") |
| **A page or a tool** | Site map, visits accepted by the API | Tools menu, "Interactive study tools" of the overview, `about.md`, README, and `privacy.md` if it keeps or sends something |
| **The contact address** (hello@learnalgorithms.dev) | — | `contact.js`, `license.md`, `LICENSE`, `privacy.md`, `security.txt`, `SECURITY.md`, README |
| **Data in the browser** | Keys used and exported | "My study", the transfer to another device, `privacy.md` |
| **An external service or a key of the server** | — | `api/README.md`, `.env.example`, `THREAT-MODEL.md`, `privacy.md` if it receives data of the readers, and the roadmap (lines, evidence and keys) |
| **The API** | Copy of the specification, `/api-docs`, `api/README.md`, `.env.example`, events | `THREAT-MODEL.md`, `privacy.md`, and **updating the server** (see below) |
| **Java code** | — | In the repository `vicegd/algorithms`: test, README list, CHANGELOG, version of the `pom.xml`; and its link in the lesson (`RepoCode`) |
| **Numbers written in a text** (how many questions, algorithms…) | Number of exercises in the overview | Avoid them: they get old. If one is needed, search for it after each change |

### After every change

1. `npm run check`, `npm test`, `npm run build`, `npm run check:a11y` and `npm run check:links`. With `vicegd/algorithms` cloned next to this repository, `check` also verifies the links to the Java files.
2. Search the repository for the old name or path: it must not appear anywhere.
3. Look at the changed pages, also on a narrow screen (390 px) and in dark mode.
4. After the deploy, look at the published site, which takes a few minutes and may still show the old version for a while.

### After a large change

1. Read the course overview, `about.md`, the README, the home page and the site map from beginning to end: do they still describe the site?
2. If `api/` has changed, update the server: `git pull` and `docker compose up -d --build`, with a copy of the database before; then `GET /health`, and run a Java example on the site.
3. If the news matters to the readers, a post in the blog.
4. The private roadmap (`/admin/roadmap`), **always, and whole**. For the author it is the most important document, and a change is not finished until it is there. Its texts are copied into official reports, so they must be true:
   - the table of technologies (section 2) and the long texts with their evidence (section 3): does the change belong to one of the lines, or make one of them false?
   - the keys of the server (section 6), the state of the commitments (section 7.1), the decisions and the pending tasks (section 9);
   - it describes what the site **is** and what is planned, not its history, which is in Git. Do not add a list of changes, and remove what is no longer true instead of explaining that it has changed;
   - `scripts/check-roadmap.py`, run on the server, finds files, pages and numbers that no longer match.

## Lessons and chapters

### Rename a lesson

1. In the lesson file (`concepts/NN-chapter/NN-lesson.mdx`): `title`, `sidebar_label` (if any) and the `#` heading.
2. Links that use the old title as their text, in other lessons and in `concepts/00-index.mdx` (the course overview).
3. The URL comes from the file name without its number, so it does not change. If you rename the file, search for the old path and update every link to it.

### Add a lesson

1. Create the file in the chapter folder with the next number. Front matter: `title`, `description`, `tags` and `prerequisites` (the Dependency Map and the recommendations use them).
2. Add it to the chapter list in `concepts/00-index.mdx`, and link to it from the `summary.mdx` of the chapter.
3. If it is a key lesson, add it to the topics of its chapter card in `src/pages/index.js`.

### Add an exercise

Each exercise has a descriptive id, unique in its page and never based on its number, so that links survive any renumbering:

```mdx
<span id="ex-weighted-activity-selection"></span>**5.10. Weighted activity selection.** ...
<ToSolution n="5.10" id="weighted-activity-selection" />
...
<span id="sol-weighted-activity-selection"></span>**5.10.** ...
<ToStatement n="5.10" id="weighted-activity-selection" />
```

The number (`n`) is only the visible text. `npm run check` fails if an id is repeated, looks like a number, or has no solution or links.

### Add, rename or renumber a chapter

1. The folder `concepts/NN-name/` (the number gives the order; it does not appear in the URLs).
2. One `chapter(...)` line in `sidebars.js`: label with its number, folder and slug.
3. Its card in `CHAPTERS` of `src/pages/index.js` (eyebrow "Part … · Chapter N", title, topics and `to: '/concepts/<slug>'`), and its icon and accent in `src/components/Icon.jsx`.
4. Its section in `concepts/00-index.mdx`.
5. The chapter label in the site data comes from the folder: `chapterLabel()` in `src/plugins/docusaurus-plugin-site-data.js` numbers folders 1 to 19 as chapters and calls folder 20 "A." (appendix). Update it if the numbering changes, and if a folder name is not the chapter name (as `12-synthesis`, "Choosing a Technique", or `16-graphs-text-and-geometry`, which has a comma).
6. Text that mentions the chapter number ("Chapter 13 summary…") in the descriptions of its pages, and the visible numbers of its exercises (`5.3.` and `n="5.3"`); their ids do not change.
7. The README (content tree).

The list of lessons of the site map, the Dependency Map, My study and the Course structured data take the chapters from the site data or from `sidebars.js`, so they follow automatically.

### Move a lesson to another chapter

1. `git mv` the file, and update its `sidebar_position` and every link to it (`npm run build` reports the broken ones).
2. Add its old and new address to `src/data/movedPages.js`: the old address redirects to the new one, and the progress that students have saved is kept. If a long lesson is split, add the sections that move to `MOVED_SECTIONS`, in the same file: old links to them, and the marks of Review later, go to the new lesson.
3. Move its exercises, proofs, summary and references to the pages of the new chapter.

## Blog

Posts live in `blog/` as `YYYY-MM-DD-title.mdx`, in English, for two kinds of content (the tags of `blog/tags.yml`): **news** of the site and notes on **teaching** algorithms. Front matter: `title`, `description`, `authors: [vicente]` (signed only as "Vicente") and `tags`. Put `{/* truncate */}` after the first paragraph (the build requires it). While a post has `draft: true`, only `npm start` shows it.

## Code in the lessons

Code is shown in Java (the language of the course), Python and JavaScript with `<CodeTabs id="...">`, which holds one fenced block per language (`java`, `python`, `javascript`). The tabs share the reader's choice across the whole site. A plain ` ```java ` block is still valid, and is kept for code whose point is Java itself (the tour of the Java collections, the operation count that follows the lines of a Java loop, the Fork/Join framework).

### Add or change a CodeTabs block

1. Give it a fixed `id` (a name, never a chapter or exercise number) and write the three versions with the same structure and the same names (in `snake_case` for Python), so that the text of the lesson fits all of them.
2. Watch the usual traps: integer division (`//` in Python, `Math.floor` in JavaScript), the numeric comparator of `sort` in JavaScript, and Python's recursion limit (about 1,000 nested calls).
3. `npm test` checks that every Python and JavaScript version is valid code, and that no block lacks a language (it needs `java` and `python3`; locally, a missing language is skipped). For a real test, add a case to the file of its chapter in `tests/code-tabs/` (see `cases.mjs`): usually a `run` case, whose three programs must print exactly the same.
4. When the Java code changes, change the other two versions in the same commit: the test will catch most differences, but not changes in comments.

### The Run button

The tabs of every block with a `run` or `sort` case have a **Run** button, and the reader can edit the code before running it. It runs the program of the test case, with the code of the block (as written, or as edited) in place of the block: what the reader runs is what `npm test` checks.

- **Python and JavaScript** run in the reader's browser, in a Web Worker (`static/workers/code-runner.mjs`), stopped after 5 seconds (JavaScript) or 10 seconds (Python). Python is [Pyodide](https://pyodide.org), served by the site itself from `/pyodide/`.
- **Java** runs on the server: `POST /run` of the API passes it to the isolated code runner (`api/runner/README.md`). The button appears only when `'java'` is in `SERVER_LANGUAGES` (`src/utils/codeRunner.js`); add it once the runner is installed, together with a sentence on the privacy page.

`scripts/generate-code-runs.mjs` (run by `npm start` and `npm run build`) writes the programs to `static/code-runs/` (the API reads the Java ones from there), the list of runnable blocks to `src/data/code-runs.json`, and copies Pyodide from `node_modules` to `static/pyodide/`; none of them are in git. To add a Run button to a block, give it a `run` case. To update Pyodide, update the `pyodide` package. Each run is recorded as a `resource_click` event with `kind: 'code_run'` (the block, the language, whether the code was edited and how the run ended), which the teaching report summarizes in "Code Run in the Lessons".

When the three programs must not print the same (an overflow that only exists in Java, random data, times), the case says it with `expected` or `match`; see `cases.mjs`. The line numbers of the errors are those of the whole program: `mapErrorLines` (`static/workers/code-runner-core.mjs`) turns them into lines of the block.

## Pages and navigation

### Add a tool (an interactive page without lessons)

1. The page in `src/pages/`.
2. One line in `TOOLS` (`sidebars.js`), in alphabetical order. The "Tools" part of the sidebar and the "Tools" menu of the navbar use that list.
3. One line in `TOOLS` of `src/pages/site-map.js`, in alphabetical order.

### Add a type of practice question

The questions of `/practice` are made in the browser by `src/practice/`. Each type is an object `{id, topic, title, lesson, make(rng)}`:

1. Write it in the file of its area (`analysis.js`, `structures.js`, `sorting.js`, `techniques.js`, `maths.js`, `further.js`), or add a statement to the lists of `bank.js`. Exported generators are found by themselves.
2. Calculate the answer with the algorithm of the lesson (same tie-breaking, same rounding), never by hand. Each wrong option should come from a real mistake, and say which one in `why`.
3. `npm test` checks every type with hundreds of seeds: one right answer, different options, links that exist. If there is another way of calculating the answer, add it to `tests/practice.test.mjs`.

The page of a lesson, or of a summary, offers questions at its end if it is in `src/data/lessonPractice.js`: use only what has already been explained there.

Changing a generator changes the questions of the exam codes already created: the page warns about it. The traces of `sorting.js` also feed `/visualizer`.

The other algorithms of the visualizer are recorded in `src/visual/` (`arrays.js`, `ranges.js`, `memory.js`, `geometry.js`, `structures.js`, `recursion.js`, `techniques.js`, `graphs.js`, `tables.js`, `queens.js`, `text.js`, `btree.js`), starting with the example of their lesson, and drawn by `src/components/Visualizer/`. If the example of a lesson changes, change it there too: `tests/visualizer.test.mjs` compares the results. The pseudocode and the costs are in `src/visual/code.js`: each frame says its line, and may carry a question for the mode “Predict” (`ask`). To add an algorithm: its frames, its pseudocode, its category in `groups.jsx`, how it is drawn and its examples (in `SHOW`, in `simple.jsx`, unless it needs its own panel in `panels.jsx`), a `<VisualizerLink>` in its lesson, and the number of algorithms in the texts. `npm run check` looks for the last two.

The code in Java, Python and JavaScript is in `src/data/listings.json`, written by `node scripts/generate-listings.mjs`. It takes it from the lessons (`scripts/listings/lessons.mjs` says which block, and which line for each step), and what is not in any lesson from `scripts/listings/own.mjs`. Run it when the code of a lesson changes: `tests/listings.test.mjs` fails if the file is old, if a step has no line, or if the three languages do not give the results of the visualizer.

The pseudocode follows Llano, the notation of `/pseudocode`. Its rules are in `src/visual/pseudocode.js`, used by the box of that page and by the tests, which check all the algorithms of the visualizer and the examples of the page. If a rule changes, change the version of the notation too. A word enters only if somebody who has never programmed understands it.

The topics of the exam codes are positions in `TOPICS`: add new ones at the end. Those of the chapters of Part V and chapter 14 have `further: true`, and are only asked if the reader chooses them.

The study paths are in `src/data/studyPaths.js`; the test checks that every step exists and that the prerequisites go first.

### Add any other page

1. The page in `src/pages/` (`.md` for text, `.js` for interactive pages).
2. The site map (`src/pages/site-map.js`), in its section and in alphabetical order.
3. If it goes in the footer: `footer` in `docusaurus.config.js`, in alphabetical order within its group.
4. The page list of the README (`src/pages/` line of the content tree).
5. If it should not be found by search engines: `sitemap.ignorePatterns` in `docusaurus.config.js` (and `robots.txt` for private areas).
6. To count its visits: add its path to `TELEMETRY_PAGE_RE` in `api/app/server.py` (otherwise the API rejects its events).

### Record a new kind of event

Call `trackEvent('<type>', {...})` from `src/telemetry.js` in the page, add the type to `ALLOWED_EVENT_TYPES` in `api/app/server.py` and to the `eventType` list of `api/openapi.yaml` (then copy it to `static/openapi.yaml`), and add it to the teaching report in `api/analytics/etl_report.py` if it should appear there. Metadata must stay anonymous: no free text written by students.

### Rename or move a page

Pages have no redirects: search for the old path in `src/`, `concepts/`, `docusaurus.config.js`, `sidebars.js` and the README, and update every link. If the API records visits to it, update `TELEMETRY_PAGE_RE` in `api/app/server.py` (keep the old path too, so old data stay valid).

## Data kept in the browser ("My study")

Everything personal lives in the browser (localStorage). `src/utils/myData.js` lists the keys (`KEYS`) that "My study" shows, exports, imports and deletes.

- **New kind of personal data:** add its key to `KEYS`, its validation to `sanitizeData()`, its merge rule to `mergeData()`, a card in `src/pages/my-study.js` if it should be shown, and a test in `tests/my-data.test.mjs`. Add it to the result of `sanitizeData()` only when it is not empty, so that the signatures of the copies already exported are still valid. Mention it in `src/pages/privacy.md`.
- **Change a key** (for example, a new version `:v2`): change it in the module that uses it and in `KEYS`, and read the old key once to migrate. Otherwise students lose their data and exports miss it.

## API (`api/`)

### Add or change an endpoint

1. `api/app/server.py`: the route in `do_GET`/`do_POST`, the handler and the list at the top of the file.
2. A test in `api/tests/test_server.py`.
3. `static/openapi.yaml`, then copy it over `api/openapi.yaml` (the two must be identical).
4. The endpoint table in `api/README.md`.
5. `api/THREAT-MODEL.md` if it receives data from visitors.
6. `src/pages/api-docs.js` if it is public.

### New setting or secret

Add it to `api/.env.example` with a comment (never the real value), and read it with a safe default in `server.py`. Secrets never go in the repository or in the website code: the browser only talks to the API.

Current secrets: `ADMIN_TOKEN`, `GITHUB_WEBHOOK_SECRET`, `SURVEY_CODE` (empty = survey closed; give the students the link `learnalgorithms.dev/survey#CODE`, which carries it) and `BADGE_SECRET` (signs progress badges and exports; changing it invalidates the files already exported).

## Brand and names

- The name of the site is **learnalgorithms.dev** everywhere (title, manifest, structured data, footer).
- Logo and icons: sources in `branding/`, bitmaps in `static/img/brand/`; `branding/README.md` has the commands to regenerate them.
- When a name is retired, add it to `RETIRED` in `scripts/check-consistency.mjs`, so it cannot come back by mistake.

## Citation and license

- Citation: `CITATION.cff` and "How to cite" of About (`src/components/CiteBox`) must say the same (year of the first commit, no version).
- License: `LICENSE` and `src/pages/license.md` must say the same; `about.md`, `site-map.js` and the README summarize it.
