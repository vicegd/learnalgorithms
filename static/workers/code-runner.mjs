/* Module Web Worker that runs the Python and JavaScript code of the lessons
   (the "Run" button of the CodeTabs blocks). Everything runs in the reader's
   browser: Python is Pyodide (CPython compiled to WebAssembly), served by this
   same site from /pyodide/. The page stops the worker if a run takes too long. */

import {cleanPythonError, errorLine, insertCode, outputCollector, runJavaScript} from './code-runner-core.mjs';

let pyodidePromise = null;

function loadPython() {
  if (!pyodidePromise) {
    pyodidePromise = import('/pyodide/pyodide.mjs').then(({loadPyodide}) =>
      loadPyodide({indexURL: '/pyodide/'}),
    );
  }
  return pyodidePromise;
}

async function runPython(files, main, out) {
  self.postMessage({type: 'status', status: 'loading'});
  const py = await loadPython();
  self.postMessage({type: 'status', status: 'running'});
  const decoder = new TextDecoder();
  const sink = {
    write(buffer) {
      out.write(decoder.decode(buffer));
      return buffer.length;
    },
  };
  py.setStdout(sink);
  py.setStderr(sink);
  const dir = '/home/pyodide/run';
  py.FS.mkdirTree(dir);
  for (const [name, text] of Object.entries(files)) {
    if (name !== main) py.FS.writeFile(`${dir}/${name}`, text);
  }
  const modules = Object.keys(files)
    .filter((n) => n !== main && n.endsWith('.py'))
    .map((n) => n.slice(0, -3));
  py.runPython(
    `import os, sys
os.chdir(${JSON.stringify(dir)})
if ${JSON.stringify(dir)} not in sys.path:
    sys.path.insert(0, ${JSON.stringify(dir)})
for name in ${JSON.stringify(modules)}:
    sys.modules.pop(name, None)`,
  );
  // a fresh namespace for every run
  const globals = py.globals.get('dict')();
  globals.set('__name__', '__main__');
  try {
    py.runPython(files[main], {globals, filename: main});
  } finally {
    globals.destroy();
  }
}

self.onmessage = async (event) => {
  const {lang, files, main, code} = event.data || {};
  const out = outputCollector();
  try {
    const program = Object.fromEntries(Object.entries(files).map(([name, text]) => [name, insertCode(text, code)]));
    if (lang === 'python') {
      await runPython(program, main, out);
    } else {
      self.postMessage({type: 'status', status: 'running'});
      runJavaScript(program[main], out);
    }
    self.postMessage({type: 'done', output: out.text, truncated: out.truncated});
  } catch (err) {
    const message =
      lang === 'python'
        ? cleanPythonError(err && err.message ? err.message : err)
        : `${(err && err.name) || 'Error'}: ${(err && err.message) || err}${errorLine(err) ? ` (main.mjs:${errorLine(err)})` : ''}`;
    self.postMessage({type: 'error', output: out.text, truncated: out.truncated, error: message});
  }
};
