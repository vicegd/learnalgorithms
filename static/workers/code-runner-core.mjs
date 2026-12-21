/* Shared by the code runner worker (code-runner.mjs) and its tests:
   inserts the code of a lesson into its program and runs JavaScript. */

export const MARKER = '__LEARNALGORITHMS_CODE__';
export const MAX_OUTPUT = 20000; // characters kept from the output of a run

/** Puts `code` in place of the marker line, with the indentation of that line. */
export function insertCode(text, code) {
  return text.replace(new RegExp(`^([ \\t]*)${MARKER}[ \\t]*$`, 'm'), (_, pad) =>
    code
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => (line.trim() ? pad + line : ''))
      .join('\n'),
  );
}

/** Collects output up to MAX_OUTPUT characters. */
export function outputCollector() {
  let text = '';
  let truncated = false;
  return {
    write(s) {
      if (truncated) return;
      text += s;
      if (text.length > MAX_OUTPUT) {
        text = text.slice(0, MAX_OUTPUT);
        truncated = true;
      }
    },
    get text() {
      return text;
    },
    get truncated() {
      return truncated;
    },
  };
}

// A small version of what Node.js prints for console.log
function show(x, nested = false) {
  if (typeof x === 'string') return nested ? `'${x}'` : x;
  if (typeof x === 'bigint') return `${x}n`;
  if (Array.isArray(x) || ArrayBuffer.isView(x)) {
    const items = [...x].map((e) => show(e, true));
    return items.length ? `[ ${items.join(', ')} ]` : '[]';
  }
  if (x instanceof Set) return `Set(${x.size}) { ${[...x].map((e) => show(e, true)).join(', ')} }`;
  if (x instanceof Map) return `Map(${x.size}) { ${[...x].map(([k, v]) => `${show(k, true)} => ${show(v, true)}`).join(', ')} }`;
  if (x && typeof x === 'object') {
    try {
      return JSON.stringify(x);
    } catch {
      return String(x);
    }
  }
  return String(x);
}

/** Runs a JavaScript program (the text of a module without imports). */
export function runJavaScript(source, out) {
  const log = (...args) => out.write(args.map((a) => show(a)).join(' ') + '\n');
  const fakeConsole = {log, info: log, warn: log, error: log};
  const fakeProcess = {stdout: {write: (s) => out.write(String(s))}};
  // imports (node:fs...) are not available in the browser
  const body = source.replace(/^import .*$/gm, '');
  // eslint-disable-next-line no-new-func
  const program = new Function('console', 'process', `"use strict";\n${body}`);
  program(fakeConsole, fakeProcess);
}

/** Keeps the lines of a Python traceback that refer to the reader's program. */
export function cleanPythonError(message) {
  const lines = String(message).split('\n');
  const kept = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^ {2}File "\/lib\//.test(line) || /^ {2}File "<exec>"/.test(line)) {
      // skip the frame and its source lines
      while (i + 1 < lines.length && /^ {4}/.test(lines[i + 1])) i++;
      continue;
    }
    kept.push(line);
  }
  return kept.join('\n').trim();
}
