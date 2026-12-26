/**
 * The rules of Llano, the pseudocode of the site, explained in /pseudocode. The page uses
 * `check` and `tidy` with what the reader writes, and tests/visualizer.test.mjs
 * with every algorithm of the visualizer.
 */

const BLOCK = /^(repeat|if|otherwise)\b/;
/** The words that begin an instruction. Inside a sentence, `the last to finish the loop`, they are words like any other. */
const FIRST = new Set(['repeat', 'return', 'stop', 'skip', 'show']);

/** Words that are a value, not an explanation. */
const VALUES = new Set(['true', 'false', 'empty', 'infinity']);

/**
 * The names of an algorithm: what receives a value or is a parameter, goes through a
 * loop, has [ ] or a field, or is next to an operation. The other words explain something.
 */
export function namesOf(source) {
  const names = new Set();
  for (const raw of String(source).split('\n')) {
    const line = raw.split('//')[0];
    const all = (pattern) => { for (const m of line.matchAll(pattern)) m.slice(1).forEach((x) => { if (x && !VALUES.has(x)) names.add(x); }); };
    const head = line.match(/^\s*[A-Za-z_]\w*\(([^)]*)\)\s*:?\s*$/); if (head) head[1].split(',').map((x) => x.trim()).filter(Boolean).forEach((x) => names.add(x));
    all(/([A-Za-z_]\w*)(?:\[[^\]]*\]|\.\w+)*\s*(?:←|↔)/g); all(/([A-Za-z_]\w*), ([A-Za-z_]\w*) ←/g); all(/↔ ([A-Za-z_]\w*)\s*$/g);
    all(/\brepeat ([A-Za-z_]\w*) from\b/g); const each = line.match(/\brepeat each \(?([\w, ]+?)\)? in\b/); if (each) each[1].split(',').forEach((x) => names.add(x.trim())); all(/([A-Za-z_]\w*)(?=\[)/g); all(/[[{]([A-Za-z_]\w*)[\]}]/g); all(/(\w+)\.([A-Za-z_]\w*)/g); all(/\b([a-z]+[A-Z]\w*)\b(?!\()/g);
    all(/([A-Za-z_]\w*) *[=≠≤≥<>+−·*/]/g); all(/[=≠≤≥<>+−·*/] *([A-Za-z_]\w*)\b(?!\(| +(?!and\b|or\b)[a-z]{2,})/g);
  }
  return names;
}

/**
 * The text of a line in parts, [text, role]: 'control' (a word of the notation), 'call' (the name of a
 * function), 'change' (the arrows), 'words' (what is explained in English), 'comment' or nothing. The small words
 * (`and`, `of`, `in`, `is`…) are of the notation when they join names or values, and part of the explanation in a sentence.
 */
export function parts(line, names = namesOf(line)) {
  const [text, ...comment] = line.split('//');
  const loop = /^\s*repeat\b/.test(text); const list = []; let end = 0; let last = ''; let test = 0; let joined = false;
  // one letter is a name, except the article: `a new tree`
  const isName = (w, after) => (w === 'a' ? !/^ (?!and\b|or\b|to\b|from\b|down\b)[a-z]{2,}/.test(after) : w.length === 1 || names.has(w));
  // `and` and `or` join two names or two conditions. In a sentence, `the row, the column or the box`, they do not
  const joins = (before, after) => { const next = after.match(/^ (not |\(|remainder of|−?\d|∞)|^ ([A-Za-z_]\w*)/); const name = next?.[2] && (VALUES.has(next[2]) || after[next[0].length] === '(' || isName(next[2], after.slice(next[0].length)));
    return /\b(if|while)\b.*([=≠<>≤≥]|\bis\b)/.test(before) || (/[\w)\]] $/.test(before) && list[list.length - 1]?.[1] !== 'words' | end < before.trimEnd().length && Boolean(next && (next[1] || name))); };
  const add = (from, word, role) => { const gap = text.slice(end, from); const before = list[list.length - 1];
    if (role === 'words' && before?.[1] === 'words' && /^,? *$/.test(gap)) before[0] += gap + word; else { if (gap) list.push([gap]); list.push([word, role]); } end = from + word.length; };
  for (const m of text.matchAll(/[A-Za-z_]\w*|←|↔/g)) {
    const [w] = m; const i = m.index; const before = text.slice(0, i);
    const after = text.slice(i + w.length);
    if (w === 'is') { // `x is marked`, `x is not empty`, `x is in list`: until where it is a word of Llano
      const [all, , inside, next] = after.match(/^( not)?( in)? ([A-Za-z_]\w*)/) || [''];
      if (VALUES.has(next) || (inside && isName(next, after.slice(all.length)))) test = i + 2 + all.length - next.length;
      else if (last && /[\w\]] $/.test(before) && list[list.length - 1]?.[1] !== 'words' | end < i - 1) test = i + (/^ not\b/.test(after) ? 6 : 2); // after a name
    }
    const role = w === '←' || w === '↔' ? 'change'
      : VALUES.has(w) || w === 'if' || w === 'otherwise' || (FIRST.has(w) && /(^\s*|[:;]\s*)$/.test(before)) || i < test ? 'control'
      : loop && ((last === 'repeat' && (w === 'each' || w === 'while')) || (!joined && w === 'in' && /^\s*repeat each\b/.test(before)) || (w === 'backwards' && last && /, $/.test(before)) || (w === 'times' && /^\s*:?\s*$/.test(after))
        || (['from', 'to'].includes(w) && /^\s*repeat (?!each\b|while\b)/.test(before))) ? 'control'
      : (w === 'and' || w === 'or') && joins(before, after) ? 'control'
      : w === 'not' && /(\b(if|while|and|or) |[(])$/.test(before) ? 'control'
      : (w === 'remainder' && /^ of\b/.test(after)) || (w === 'of' && last === 'remainder') ? 'control'
      : text[i + w.length] === '(' ? 'call'
      : isName(w, after) ? '' : 'words';
    if (role === 'control' && w === 'in') joined = true;
    last = w; if (role) add(i, w, role);
  }
  if (end < text.length) list.push([text.slice(end)]);
  return comment.length ? [...list, [`//${comment.join('//')}`, 'comment']] : list;
}

/** What people type on a keyboard → the symbols. [pattern, symbol, what the message says] */
const SYMBOLS = [
  [/<->/g, '↔', 'Write ↔ to exchange two values'],
  [/:=/g, '←', 'Write ← to assign, and not :='],
  [/<-(?!\d)/g, '←', 'Write ← to assign, and not <-'],
  [/!==?|<>|=\/=/g, '≠', 'Write ≠ for “different”'],
  [/<=/g, '≤', 'Write ≤ for “less than or equal to”'],
  [/>=/g, '≥', 'Write ≥ for “greater than or equal to”'],
  [/===?/g, '=', 'Write a single = to compare. There is no confusion, because ← assigns'],
  [/\s*&&\s*/g, ' and ', 'Write the word and'],
  [/\s*\|\|\s*/g, ' or ', 'Write the word or'],
  [/!(?=[\w(])/g, 'not ', 'Write the word not'],
  [/([\w.[\]]+) *(?:%| mod ) *([\w.[\]]+)/gi, 'remainder of $1 / $2', 'Write the remainder with words: remainder of a / b'],
  [/ +div +/gi, ' / ', 'Write / for the division. Between whole numbers, it rounds down'],
  [/(?:Math\.floor\(|⌊)([^⌊⌋]+?)(?:\)$|⌋)/g, '$1', 'Write only a / b: between whole numbers, it rounds down'],
];
const OTHERS = [
  [/(\w+)\s*(\+\+|--)/, (m) => `Write the whole operation: ${m[1]} ← ${m[1]} ${m[2] === '++' ? '+' : '−'} 1`],
  [/(\w+)\s*([+\-*/])=/, (m) => `Write the whole operation: ${m[1]} ← ${m[1]} ${m[2] === '-' ? '−' : m[2]} …`],
  [/\{\s*$|^\s*\}/, () => 'No braces: the indentation says where a block begins and ends'],
  [/;/, () => 'No semicolons: one instruction for each line'],
  [/^\s*(end\s?(if|for|while|loop|function|procedure)?|fi|od|done|next\s+\w)\s*$/i, () => 'No closing word: the indentation says where the block ends'],
  [/\b(then|do)\s*:?\s*$/i, (m) => `No “${m[1].toLowerCase()}”: the indentation says where the block begins`],
  [/^\s*(print|output|display)\b/i, () => 'Write show'],
  [/^\s*for\b/i, () => 'Every loop begins with repeat: repeat i from 0 to n − 1, or repeat each x in a'],
  [/^\s*while\b/i, () => 'Every loop begins with repeat: repeat while'],
  [/\bdown ?to\b/i, () => 'Write the smaller one first, and backwards at the end: repeat i from 0 to n − 1, backwards'],
  [/^\s*(until|loop)\b/i, () => 'Every loop begins with repeat, and the condition says when it goes on: repeat while'],
  [/^\s*repeat (for|with|until)\b/i, (m) => (m[1].toLowerCase() !== 'until' ? `Without “${m[1].toLowerCase()}”: repeat i from 0 to n − 1, or repeat each x in a` : 'Write repeat while, with the opposite condition')],
  [/^\s*(else|elif|elseif|elsif)\b/i, (m) => (/^else\b(?!\s+if)/i.test(m[0].trim()) ? 'Write otherwise' : 'Write otherwise if')],
  [/(^\s*|[:;]\s*)(break|continue)\b/i, (m) => (m[2].toLowerCase() === 'break' ? 'Write stop' : 'Write skip')],
  [/^\s*(exchange|swap)\b/i, () => 'Write ↔ to exchange two values: a ↔ b'],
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
    const shout = line.match(/\b(IF|OTHERWISE|ELSE|FOR|WHILE|REPEAT|UNTIL|RETURN|THEN|DO|EACH|AND|OR|NOT)\b/);
    if (shout) say(i, `Keywords go in small letters: ${shout[1].toLowerCase()}`);
    const next = lines.slice(i + 1).map(strip).find((l) => l.trim());
    const deeper = next !== undefined && next.length - next.trimStart().length > start;
    const opens = BLOCK.test(text) || /^[A-Za-z_]\w*\([^()]*\)$/.test(text.replace(/:$/, ''));
    if (/^(repeat|if|otherwise|else|for|while)\b.*:|^\w+\([^)]*\):|:$/.test(text)) say(i, 'No colon: the block goes below, two spaces to the right, and that is enough');
    else if (BLOCK.test(text) && !deeper && !/(\band|\bor)$/.test(text) && !/^(and|or|[=≠≤≥<>])/.test((next || '').trim())) say(i, 'What depends on this line goes below, two spaces to the right');
    if (!opens && !follows && !/^(for|while|else|elif|if|repeat|otherwise)\b|:$/i.test(text) && next !== undefined && deeper && !/(\band|\bor|,|[+−*/([])$/.test(text) && !/^([=≠≤≥<>+−]|and\b|or\b)/.test(next.trim()) && (line.match(/[([]/g) || []).length === (line.match(/[)\]]/g) || []).length) say(i + 1, 'Only repeat, if, otherwise and the name of a function have a block below');
    if (/^repeat each\b/.test(text) && !/ in /.test(text)) say(i, 'Say where the elements come from: repeat each x in a');
    const equals = text.match(/^([\w.[\]]+)\s=\s/);
    if (equals && !follows) say(i, `If this gives a value to ${equals[1]}, write ←. The symbol = compares`);
  });
  return found;
}

/** The same text with the symbols of the notation. It changes only what has one possible meaning. */
export function tidy(source) {
  return String(source).split('\n').flatMap((raw) => {
    const [text, ...comment] = raw.replace(/\t/g, '  ').split('//');
    let t = text.replace(/^(\s*)(?:procedure|function|def|algorithm) +(?=\w+\()/i, '$1').replace(/^(\s*(?:if|else|for|while)\b.*?)\s*\{\s*(.+?)\s*\}\s*$/i, '$1: $2').replace(/\s*\{\s*$/, ':');
    // the loops with numbers of Java, JavaScript and Python
    t = t.replace(/^(\s*)for \((?:int|let|var) (\w+) = ([^;]+); \2 (<=?) ([^;]+); (?:\2\+\+|\+\+\2)\):?/, (_, s, i, a, op, b) => `${s}repeat ${i} from ${a} to ${b}${op === '<' ? ' − 1' : ''}:`)
      .replace(/^(\s*)for \((?:int|let|var) (\w+) = ([^;]+); \2 (>=?) ([^;]+); (?:\2--|--\2)\):?/, (_, s, i, a, op, b) => `${s}repeat ${i} from ${b}${op === '>' ? ' + 1' : ''} to ${a}, backwards:`)
      .replace(/^(\s*)for (\w+) in range\((?:([^,()]+), ?)?([^,()]+)\):/, (_, s, i, a, b) => `${s}repeat ${i} from ${a || 0} to ${b} − 1:`);
    for (const [pattern, symbol] of SYMBOLS) t = t.replace(pattern, symbol);
    t = t.replace(/(\w+)\+\+/g, '$1 ← $1 + 1').replace(/(\w+)--/g, '$1 ← $1 − 1').replace(/^(\s*)([\w.[\]]+)\s*([+*/-])=\s*/, (_, s, x, op) => `${s}${x} ← ${x} ${op === '-' ? '−' : op} `);
    t = t.replace(/ - /g, ' − ').replace(/;\s*$/, '');
    t = t.replace(/\b(IF|OTHERWISE|ELSE|FOR|WHILE|REPEAT|TIMES|UNTIL|RETURN|THEN|DO|EACH|IN|FROM|AND|OR|NOT|TO|DOWNTO|DOWN|DIV|BREAK|CONTINUE)\b/g, (w) => w.toLowerCase()).replace(/\s+(then|do)\s*:?\s*$/, ':');
    t = t.replace(/^(\s*)([\w.[\]]+) = /, '$1$2 ← ');
    // the words of the programming languages
    t = t.replace(/^(\s*)(?:repeat )?for (?:each |all )?(\w+) ?(?:←|=|from) ?(.+?) (down ?to|to) (.+)$/, (_, s, i, a, to, b) => (to === 'to' ? `${s}repeat ${i} from ${a} to ${b}` : `${s}repeat ${i} from ${b.replace(/:$/, '')} to ${a}, backwards`))
      .replace(/^(\s*)repeat with /, '$1repeat ').replace(/^(\s*)repeat (\w+) from (.+?) down ?to ([^:]+):?$/, '$1repeat $2 from $4 to $3, backwards').replace(/^(\s*)(?:repeat )?for (?:each |all )?/, '$1repeat each ').replace(/^(\s*)while\b/, '$1repeat while')
      .replace(/^(\s*)(?:elif|elseif|elsif|else if)\b/i, '$1otherwise if').replace(/^(\s*)else\b/, '$1otherwise')
      .replace(/(^\s*|[:;]\s*)break$/, '$1stop').replace(/(^\s*|[:;]\s*)continue$/, '$1skip')
      .replace(/^(\s*)(?:exchange|swap) (\S+)(?: and | with |, ?)(\S+)$/, '$1$2 ↔ $3').replace(/^(\s*)swap\((\S+), ?(\S+)\)$/, '$1$2 ↔ $3');
    t = t.replace(/^(\s*)(?:print|output|display|show|console\.log|System\.out\.println)(?:\((.*)\)| +(.+))$/i, (_, s, a, b) => `${s}show ${a ?? b}`);
    // one instruction for each line, and the blocks below
    const [, space, head, body] = t.match(/^(\s*)((?:repeat|if|otherwise|\w+\([^)]*\))\b[^:]*:|\w+\([^)]*\):)\s+(\S.*)$/) || [];
    const lines = head ? [space + head.slice(0, -1), ...body.split(/\s*;\s*/).filter((x) => x.trim()).flatMap((x) => tidy(`${space}  ${x.trim()}`).split('\n'))] : t.split(/\s*;\s*/).flatMap((x, i) => (i ? tidy(t.match(/^\s*/)[0] + x).split('\n') : [x]));
    if (comment.length) lines[0] = `${lines[0]}${lines.length > 1 ? '  ' : ''}//${comment.join('//')}`;
    return lines.map((l) => l.replace(/^((?:[^/]|\/(?!\/))*?)\s*:(\s*(?:\/\/.*)?)$/, '$1$2'));
  }).filter((l) => !/^\s*(end\s?(if|for|while|loop|function|procedure)|\})\s*$/i.test(l)).join('\n');
}
