/**
 * The rules of Llano, the pseudocode of the site, explained in /pseudocode. The page uses
 * `check` and `tidy` with what the reader writes, and tests/visualizer.test.mjs
 * with every algorithm of the visualizer.
 */

const BLOCK = /^(for|while|if|else)\b/;
const WORDS = ['for each', 'for', 'down to', 'while', 'if', 'else', 'return', 'stop', 'skip'];

/**
 * The text of a line in parts, [text, role]: 'control' (a keyword), 'change' (the
 * arrow), 'comment' or nothing. Some words are keywords only in their place: `to` in
 * a loop, and `and`, `or` and `not` in a condition. In `exchange a and b`, they are not.
 */
export function parts(line) {
  const [text, ...comment] = line.split('//');
  const end = text.indexOf(':') === -1 ? text.length : text.indexOf(':'); // the condition finishes at the colon
  const split = (t, more) => t.split(new RegExp(`\\b(${[...WORDS, ...more].join('|')})\\b`))
    .flatMap((w, i) => (i % 2 ? [[w, 'control']] : w.split(/(←)/).map((x) => (x === '←' ? [x, 'change'] : [x]))));
  const more = /^\s*for\b/.test(text) && text.includes('←') ? ['to'] : /^\s*(else )?(if|while)\b/.test(text) ? ['and', 'or', 'not'] : [];
  const list = [...split(text.slice(0, end), more), ...split(text.slice(end), [])].filter(([x]) => x);
  return comment.length ? [...list, [`//${comment.join('//')}`, 'comment']] : list;
}

/** What people type on a keyboard → the symbols. [pattern, symbol, what the message says] */
const SYMBOLS = [
  [/:=/g, '←', 'Write ← to assign, and not :='],
  [/<-(?!\d)/g, '←', 'Write ← to assign, and not <-'],
  [/!==?|<>|=\/=/g, '≠', 'Write ≠ for “different”'],
  [/<=/g, '≤', 'Write ≤ for “less than or equal to”'],
  [/>=/g, '≥', 'Write ≥ for “greater than or equal to”'],
  [/===?/g, '=', 'Write a single = to compare. There is no confusion, because ← assigns'],
  [/\s*&&\s*/g, ' and ', 'Write the word and'],
  [/\s*\|\|\s*/g, ' or ', 'Write the word or'],
  [/!(?=[\w(])/g, 'not ', 'Write the word not'],
  [/\s*%\s*/g, ' mod ', 'Write mod for the remainder'],
];
const OTHERS = [
  [/(\w+)\s*(\+\+|--)/, (m) => `Write the whole operation: ${m[1]} ← ${m[1]} ${m[2] === '++' ? '+' : '−'} 1`],
  [/(\w+)\s*([+\-*/])=/, (m) => `Write the whole operation: ${m[1]} ← ${m[1]} ${m[2] === '-' ? '−' : m[2]} …`],
  [/\{\s*$|^\s*\}/, () => 'No braces: the indentation says where a block begins and ends'],
  [/;\s*$/, () => 'No semicolon at the end of a line. It only separates two short instructions'],
  [/^\s*(end\s?(if|for|while|loop|function|procedure)?|fi|od|done|next\s+\w)\s*$/i, () => 'No closing word: the indentation says where the block ends'],
  [/\b(then|do)\s*:?\s*$/i, (m) => `No “${m[1].toLowerCase()}”: a colon opens the block`],
  [/^\s*(elif|elseif|elsif)\b/i, () => 'Write else if'],
  [/^\s*(repeat|until|loop)\b/i, (m) => `No “${m[1].toLowerCase()}”: write for if you know what to go through, and while if you do not`],
  [/\b(var|let|const|int|float|double|boolean|String)\s+\w+\s*(←|=|:=)/, (m) => `No declarations: without “${m[1]}”`],
];

const strip = (line) => line.split('//')[0];

/** [{line (from 1), text}]: what does not follow the rules. An empty list: all of it does. */
export function check(source) {
  const lines = String(source).replace(/\s+$/, '').split('\n'); const found = [];
  let start = 0; // where the instruction of this line begins: a long one may go on below
  const say = (i, text) => found.push({line: i + 1, text});
  lines.forEach((raw, i) => {
    if (raw.includes('\t')) { say(i, 'No tabs: two spaces for each level'); return; }
    const line = strip(raw).replace(/\s+$/, ''); if (!line.trim()) return;
    const text = line.trim(); const indent = line.length - line.trimStart().length;
    const before = i > 0 ? strip(lines[i - 1]).trimEnd() : ''; const open = (before.match(/[([]/g) || []).length > (before.match(/[)\]]/g) || []).length;
    const follows = open || /(\band|\bor|,|[+−*/])$/.test(before) || /^[=≠≤≥<>+−]/.test(text);
    if (!follows) { start = indent; if (indent % 2) say(i, 'Two spaces for each level of indentation'); }
    for (const [pattern, , message] of SYMBOLS) { pattern.lastIndex = 0; if (pattern.test(line)) say(i, message); }
    for (const [pattern, message] of OTHERS) { const m = line.match(pattern); if (m) say(i, message(m)); }
    const shout = line.match(/\b(IF|ELSE|FOR|WHILE|REPEAT|UNTIL|RETURN|THEN|DO|EACH|AND|OR|NOT)\b/);
    if (shout) say(i, `Keywords go in small letters: ${shout[1].toLowerCase()}`);
    const next = lines.slice(i + 1).map(strip).find((l) => l.trim());
    const deeper = next !== undefined && next.length - next.trimStart().length > start;
    if (BLOCK.test(text) && !line.includes(':') && !/^(and|or|[=≠≤≥<>])/.test((next || '').trim()) && !/(\band|\bor)$/.test(text) && !/[{]|\b(then|do)$/i.test(text)) say(i, 'A colon opens the block');
    if (text.endsWith(':') && !deeper) say(i, 'After a colon at the end of a line, the block goes below, two spaces to the right');
    const equals = text.match(/^([\w.[\]]+)\s=\s/);
    if (equals && !follows) say(i, `If this gives a value to ${equals[1]}, write ←. The symbol = compares`);
  });
  return found;
}

/** The same text with the symbols of the notation. It changes only what has one possible meaning. */
export function tidy(source) {
  return String(source).split('\n').map((raw) => {
    const [text, ...comment] = raw.replace(/\t/g, '  ').split('//');
    let t = text;
    for (const [pattern, symbol] of SYMBOLS) t = t.replace(pattern, symbol);
    t = t.replace(/(\w+)\+\+/g, '$1 ← $1 + 1').replace(/(\w+)--/g, '$1 ← $1 − 1').replace(/^(\s*)([\w.[\]]+)\s*([+*/-])=\s*/, (_, s, x, op) => `${s}${x} ← ${x} ${op === '-' ? '−' : op} `);
    t = t.replace(/ - /g, ' − ').replace(/;\s*$/, '');
    t = t.replace(/\b(IF|ELSE|FOR|WHILE|REPEAT|UNTIL|RETURN|THEN|DO|EACH|AND|OR|NOT|TO|DOWN)\b/g, (w) => w.toLowerCase()).replace(/\s+(then|do)\s*:?\s*$/, ':');
    t = t.replace(/^(\s*)([\w.[\]]+) = /, '$1$2 ← ').replace(/^(\s*)(elif|elseif|elsif)\b/i, '$1else if');
    return comment.length ? `${t}//${comment.join('//')}` : t;
  }).filter((l) => !/^\s*(end\s?(if|for|while|loop|function|procedure)|\})\s*$/i.test(l)).join('\n');
}
