// Helpers to write 'run' cases (see cases.mjs).

/** A value written as a literal of each language (arrays of ints, strings...). */
export function lit(lang, x) {
  if (typeof x === 'string') return JSON.stringify(x);
  if (typeof x === 'boolean') return lang === 'python' ? (x ? 'True' : 'False') : String(x);
  if (typeof x === 'number') return lang === 'java' && Math.abs(x) > 2147483647 ? `${x}L` : String(x);
  if (!Array.isArray(x)) throw new Error(`no literal for ${x}`);
  if (lang !== 'java') return `[${x.map((e) => lit(lang, e)).join(', ')}]`;
  const inner = (y) => (Array.isArray(y) ? `{${y.map(inner).join(', ')}}` : lit('java', y));
  return `new ${javaArrayType(x)} ${inner(x)}`;
}

function javaArrayType(x) {
  let depth = 0;
  let e = x;
  while (Array.isArray(e)) {
    depth++;
    e = e.length ? e[0] : 0;
  }
  const base = typeof e === 'string' ? 'String' : typeof e === 'boolean' ? 'boolean' : 'int';
  return base + '[]'.repeat(depth);
}

/** Formats results the same way in the three languages ("true", "[1, 2]"...). */
export const FORMAT = {
  java: `static String fmt(Object x) {
    if (x instanceof int[]) return Arrays.toString((int[]) x);
    if (x instanceof long[]) return Arrays.toString((long[]) x);
    if (x instanceof boolean[]) return Arrays.toString((boolean[]) x);
    if (x instanceof Object[]) return Arrays.deepToString((Object[]) x);
    return String.valueOf(x);
}`,
  python: `def fmt(x):
    if isinstance(x, bool):
        return str(x).lower()
    if isinstance(x, (list, tuple)):
        return "[" + ", ".join(fmt(e) for e in x) + "]"
    return str(x)`,
  javascript: `let fmt = (x) => (Array.isArray(x) || ArrayBuffer.isView(x) ? '[' + [...x].map(fmt).join(', ') + ']' : String(x));`,
};

/**
 * A case that prints name(...args) for each list of arguments.
 * `names` gives the function name in each language ({java, python, javascript},
 * or one string for the three).
 */
export function callCase(id, names, argsList, {blocks = [id], support = {}} = {}) {
  const name = typeof names === 'string' ? {java: names, python: names, javascript: names} : names;
  const line = (lang, args) => {
    const call = `${name[lang]}(${args.map((a) => lit(lang, a)).join(', ')})`;
    if (lang === 'java') return `System.out.println(fmt(${call}));`;
    if (lang === 'python') return `print(fmt(${call}))`;
    return `console.log(fmt(${call}));`;
  };
  const main = {};
  const sup = {};
  for (const lang of ['java', 'python', 'javascript']) {
    main[lang] = argsList.map((args) => line(lang, args)).join('\n');
    // FORMAT first, so that `support` can redefine fmt
    sup[lang] = [FORMAT[lang], support[lang]].filter(Boolean).join('\n\n');
  }
  return {kind: 'run', blocks, support: sup, main};
}

/** The same name in the three languages, with snake_case for Python. */
export function named(camel) {
  return {java: camel, python: camel.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase()), javascript: camel};
}

/** A case that calls name(array, ...args), which changes the array, and prints it. */
export function inPlaceCase(id, names, argsList) {
  const line = {
    java: (a) => `{ var a = ${lit('java', a[0])}; ${names.java}(${['a', ...a.slice(1).map((x) => lit('java', x))].join(', ')}); System.out.println(fmt(a)); }`,
    python: (a) => `a = ${lit('python', a[0])}\n${names.python}(${['a', ...a.slice(1).map((x) => lit('python', x))].join(', ')})\nprint(fmt(a))`,
    javascript: (a) => `{ const a = ${lit('javascript', a[0])}; ${names.javascript}(${['a', ...a.slice(1).map((x) => lit('javascript', x))].join(', ')}); console.log(fmt(a)); }`,
  };
  const main = {};
  for (const lang of ['java', 'python', 'javascript']) main[lang] = argsList.map(line[lang]).join('\n');
  return {kind: 'run', blocks: [id], support: FORMAT, main};
}
