import React from 'react';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import RUNNABLE from '@site/src/data/code-runs.json';
import RunnableCode from './RunnableCode';
import styles from './styles.module.css';

/**
 * Shows the same code in Java (the language of the course), Python and
 * JavaScript, as tabs. The choice of language is shared by every block of the
 * site and remembered by the browser (Docusaurus `groupId`).
 *
 *   <CodeTabs id="bubble-sort">
 *
 *   ```java
 *   ...
 *   ```
 *
 *   ```python
 *   ...
 *   ```
 *
 *   ```javascript
 *   ...
 *   ```
 *
 *   </CodeTabs>
 *
 * `id` is a fixed name for the block; `tests/code-tabs.test.mjs` uses it to
 * run the three versions against the same test cases (see `tests/code-tabs/`).
 * The Python and JavaScript versions of the blocks that have a test case get a
 * "Run" button (see RunnableCode and scripts/generate-code-runs.mjs).
 */
const LANGUAGES = [
  {value: 'java', label: 'Java'},
  {value: 'python', label: 'Python'},
  {value: 'javascript', label: 'JavaScript'},
];

function languageOf(child) {
  const code = child?.props?.children;
  const className = (code && code.props && code.props.className) || child?.props?.className || '';
  const match = /language-(\w+)/.exec(className);
  return match ? match[1] : null;
}

const RUNNABLE_IDS = new Set(RUNNABLE);

export default function CodeTabs({id, children}) {
  const blocks = {};
  React.Children.toArray(children).forEach((child) => {
    const lang = languageOf(child);
    if (lang) blocks[lang] = child;
  });
  const present = LANGUAGES.filter((l) => blocks[l.value]);
  return (
    <div className={styles.codeTabs}>
      <Tabs groupId="code-language" defaultValue="java" className={styles.tabs}>
        {present.map((l) => (
          <TabItem key={l.value} value={l.value} label={l.label}>
            {l.value !== 'java' && RUNNABLE_IDS.has(id) ? (
              <RunnableCode id={id} lang={l.value}>
                {blocks[l.value]}
              </RunnableCode>
            ) : (
              blocks[l.value]
            )}
          </TabItem>
        ))}
      </Tabs>
    </div>
  );
}
