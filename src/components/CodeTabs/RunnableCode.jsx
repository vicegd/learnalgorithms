import React, {useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {trackEvent} from '@site/src/telemetry';
import {RUN_ENDPOINT, SERVER_LANGUAGES} from '@site/src/utils/codeRunner';
import {mapErrorLines} from '@site/static/workers/code-runner-core.mjs';
import styles from './styles.module.css';

// Seconds a run may take before the page stops it (for Python, counted once
// Python is loaded).
const LIMIT_SECONDS = {javascript: 5, python: 10};
const SERVER = new Set(SERVER_LANGUAGES);

// The programs of each block (static/code-runs/<id>.json), loaded on demand.
const programs = new Map();
function loadProgram(url) {
  if (!programs.has(url)) {
    programs.set(
      url,
      fetch(url).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      }),
    );
  }
  return programs.get(url).catch((e) => {
    programs.delete(url);
    throw e;
  });
}

// One worker per language, kept between runs (Python takes a while to load).
// A worker that is stopped because of the time limit is replaced by a new one.
const workers = {};
function getWorker(lang, workerUrl) {
  if (!workers[lang]) workers[lang] = new Worker(workerUrl, {type: 'module'});
  return workers[lang];
}
function stopWorker(lang) {
  if (workers[lang]) workers[lang].terminate();
  delete workers[lang];
}

let running = false; // one run at a time in the whole page

/**
 * A block with a "Run" button: Python and JavaScript run in a Web Worker of
 * the page, Java (when it is in SERVER_LANGUAGES) on the server. The program around the
 * block (the calls that print results) is the one used by the tests of the
 * site; the reader can also edit the block before running it.
 */
export default function RunnableCode({id, lang, children}) {
  const programUrl = useBaseUrl(`/code-runs/${id}.json`);
  const workerUrl = useBaseUrl('/workers/code-runner.mjs');
  const [original, setOriginal] = useState(null); // the code of the lesson
  const [code, setCode] = useState(null); // the code being edited (null: not editing)
  const [status, setStatus] = useState('idle'); // idle | loading | running | done | error | stopped | unavailable
  const [result, setResult] = useState(null); // {output, error, truncated, seconds}
  const editorRef = useRef(null);

  const edited = code !== null && original !== null && code !== original;
  const busy = status === 'loading' || status === 'running';

  async function startEditing() {
    try {
      const data = await loadProgram(programUrl);
      setOriginal(data[lang].code);
      setCode(data[lang].code);
      requestAnimationFrame(() => editorRef.current && editorRef.current.focus());
    } catch {
      setResult({error: 'The code could not be loaded. Check your connection and try again.'});
      setStatus('error');
    }
  }

  async function run() {
    if (running) return;
    running = true;
    setResult(null);
    setStatus(lang === 'python' && !SERVER.has(lang) ? 'loading' : 'running');
    let data;
    try {
      data = await loadProgram(programUrl);
    } catch {
      running = false;
      setResult({error: 'The code could not be loaded. Check your connection and try again.'});
      setStatus('error');
      return;
    }
    const program = data[lang];
    const source = code !== null ? code : program.code;
    // every run ends here: the lines of the errors, the event and the result
    const end = (state, payload, seconds) => {
      running = false;
      const template = program.files[program.main];
      const failed = state === 'error';
      try {
        trackEvent('resource_click', {
          kind: 'code_run', target: `${id}:${lang}`, edited: source !== program.code, outcome: state,
        });
      } catch {
        /* ignore */
      }
      setResult({
        ...payload,
        output: failed && lang === 'java' ? mapErrorLines(payload.output, template, source) : payload.output,
        error: mapErrorLines(payload.error, template, source),
        seconds,
      });
      setStatus(state);
    };
    if (SERVER.has(lang)) {
      await runOnServer(source, end);
      return;
    }
    const worker = getWorker(lang, workerUrl);
    let timer = null;
    let started = 0;
    const finish = (state, payload) => {
      clearTimeout(timer);
      worker.onmessage = null;
      worker.onerror = null;
      end(state, payload, started ? (performance.now() - started) / 1000 : null);
    };
    const startClock = () => {
      started = performance.now();
      timer = setTimeout(() => {
        stopWorker(lang);
        finish('stopped', {
          error: `Stopped after ${LIMIT_SECONDS[lang]} seconds. Is there an infinite loop, or an input that is too large?`,
        });
      }, LIMIT_SECONDS[lang] * 1000);
    };
    worker.onmessage = (event) => {
      const msg = event.data || {};
      if (msg.type === 'status') {
        if (msg.status === 'running') {
          setStatus('running');
          startClock();
        }
      } else if (msg.type === 'done') {
        finish('done', {output: msg.output, truncated: msg.truncated});
      } else if (msg.type === 'error') {
        finish('error', {output: msg.output, truncated: msg.truncated, error: msg.error});
      }
    };
    worker.onerror = (event) => {
      stopWorker(lang);
      finish('unavailable', {error: (event && event.message) || 'The code could not be run in this browser.'});
    };
    worker.postMessage({lang, files: program.files, main: program.main, code: source});
  }

  // Java runs on the server (POST /run), which answers with the same fields as the worker
  async function runOnServer(source, end) {
    setStatus('running');
    const started = performance.now();
    let state = 'unavailable'; // the service failed, not the reader's code
    let payload;
    try {
      const response = await fetch(RUN_ENDPOINT, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({block: id, lang, code: source}),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 429) {
        payload = {error: 'Too many runs from your network. Try again in a while.'};
      } else if (response.status === 503) {
        payload = {error: 'The server is busy or not available right now. Try again in a few seconds.'};
      } else if (!response.ok) {
        payload = {error: data.error || `The server could not run the code (HTTP ${response.status}).`};
      } else if (data.status === 'timeout') {
        state = 'stopped';
        payload = {output: data.output, truncated: data.truncated, error: 'Stopped after the time limit. Is there an infinite loop, or an input that is too large?'};
      } else {
        state = data.exitCode === 0 ? 'done' : 'error';
        let error = null;
        if (data.exitCode === 137) error = 'The program was stopped: it used more than 256 MB of memory.';
        else if (data.exitCode !== 0) error = `The program ended with exit code ${data.exitCode}.`;
        payload = {output: data.output, truncated: data.truncated, error};
      }
    } catch {
      payload = {error: 'The server could not be reached. Check your connection and try again.'};
    }
    end(state, payload, (performance.now() - started) / 1000);
  }

  function onKeyDown(event) {
    // Tab inserts spaces instead of leaving the editor (Esc, then Tab, leaves it)
    if (event.key === 'Tab' && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      const el = event.target;
      const spaces = lang === 'javascript' ? '  ' : '    ';
      const {selectionStart: s, selectionEnd: e} = el;
      const next = code.slice(0, s) + spaces + code.slice(e);
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = s + spaces.length;
      });
    } else if (event.key === 'Escape') {
      event.target.blur();
    } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run();
    }
  }

  const label = {java: 'Java', python: 'Python', javascript: 'JavaScript'}[lang];
  let statusText = '';
  if (status === 'loading') statusText = 'Loading Python (about 12 MB, only the first time)…';
  else if (status === 'running') statusText = SERVER.has(lang) ? 'Running on the server…' : 'Running…';

  return (
    <div className={styles.runnable}>
      {code === null ? (
        children
      ) : (
        <textarea
          ref={editorRef}
          className={styles.editor}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          rows={Math.min(40, code.split('\n').length + 1)}
          aria-label={`Edit the ${label} code`}
        />
      )}
      <div className={styles.toolbar}>
        <button type="button" className="button button--sm button--primary" onClick={run} disabled={busy}>
          ▶ Run
        </button>
        {code === null ? (
          <button type="button" className="button button--sm button--secondary" onClick={startEditing} disabled={busy}>
            Edit
          </button>
        ) : (
          <>
            <button
              type="button"
              className="button button--sm button--secondary"
              onClick={() => setCode(original)}
              disabled={busy || !edited}>
              Reset
            </button>
            <button
              type="button"
              className="button button--sm button--secondary"
              onClick={() => setCode(null)}
              disabled={busy}>
              Close editor
            </button>
          </>
        )}
        <span className={styles.note}>
          {statusText || (code !== null ? 'Ctrl+Enter runs the code. ' : '')}
          {!statusText && (SERVER.has(lang) ? 'Runs on the learnalgorithms.dev server; the code is not stored.' : 'Runs in your browser.')}
        </span>
      </div>
      <div aria-live="polite">
        {result && (
          <div className={styles.result}>
            <div className={styles.resultHeader}>
              Output{edited && status === 'done' ? ' (edited code)' : ''}
              {result.seconds != null && status === 'done' ? ` · ${result.seconds < 0.1 ? '< 0.1' : result.seconds.toFixed(1)} s` : ''}
            </div>
            {result.output ? <pre className={styles.output}>{result.output}</pre> : null}
            {status === 'done' && !result.output ? <p className={styles.empty}>The program printed nothing.</p> : null}
            {result.truncated ? <p className={styles.empty}>Output cut at 20,000 characters.</p> : null}
            {result.error ? <pre className={styles.error}>{result.error}</pre> : null}
          </div>
        )}
      </div>
    </div>
  );
}
