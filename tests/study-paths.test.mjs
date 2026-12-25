import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {STUDY_PATHS, stepUrl} from '../src/data/studyPaths.js';
import {forgetPath, goToStep, sanitizePath} from '../src/utils/studyPath.js';
import {TOPICS} from '../src/practice/engine.js';

const pages = new Map();
for (const dir of fs.readdirSync('concepts', {withFileTypes: true})) {
  if (!dir.isDirectory()) continue;
  for (const f of fs.readdirSync(`concepts/${dir.name}`)) {
    if (f.endsWith('.mdx')) pages.set(`/concepts/${dir.name.replace(/^\d+-/, '')}/${f.replace(/^\d+-/, '').replace('.mdx', '')}`, fs.readFileSync(`concepts/${dir.name}/${f}`, 'utf8'));
  }
}

test('every step of the study paths exists, and prerequisites go first', () => {
  for (const path of STUDY_PATHS) {
    const urls = path.steps.map(stepUrl);
    for (const [i, url] of urls.entries()) {
      const [page, query] = url.split('#')[0].split('?');
      if (page.startsWith('/concepts/')) assert.ok(pages.has(page), `${path.id}: ${url}`);
      else assert.ok(fs.existsSync(`src/pages${page}.js`), `${path.id}: ${url}`);
      const topics = new URLSearchParams(query).get('topic');
      if (topics) for (const t of topics.split(',')) assert.ok(TOPICS.some((x) => x.id === t), `${path.id}: topic ${t}`);
      if (typeof path.steps[i] !== 'string') continue;
      const needs = (pages.get(page).match(/^prerequisites:\n((?: {2}- .+\n)+)/m)?.[1] || '').split('\n').map((l) => l.replace(/^ *- /, '')).filter(Boolean);
      for (const need of needs) assert.ok(urls.indexOf(need) < i, `${path.id}: ${need} should go before ${url}`);
    }
  }
});

test('the step of a path is kept, and damaged data do not break it', () => {
  const [a, b] = STUDY_PATHS;
  let state = sanitizePath(null);
  assert.deepEqual(state, {active: null, at: {}});
  state = goToStep(state, a.id, 0);
  state = goToStep(state, b.id, 3);
  assert.deepEqual(state, {active: b.id, at: {[a.id]: 0, [b.id]: 3}});
  assert.deepEqual(forgetPath(state, b.id), {active: null, at: {[a.id]: 0}});
  assert.deepEqual(forgetPath(state, a.id), {active: b.id, at: {[b.id]: 3}});
  state = goToStep(state, a.id, a.steps.length); // finished: there is nothing to follow
  assert.deepEqual(state, {active: null, at: {[a.id]: a.steps.length, [b.id]: 3}});
  assert.deepEqual(sanitizePath({active: 'x', at: {[a.id]: -1, [b.id]: 999, x: 2}}), {active: null, at: {[b.id]: b.steps.length}});
});
