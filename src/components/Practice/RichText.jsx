import React from 'react';
import Link from '@docusaurus/Link';

/**
 * Draws the small markup of the questions (src/practice/helpers.js): **bold**,
 * `code`, ^(superscript), _(subscript), [text](/address), and one paragraph per line.
 */
const TOKEN = /\*\*(.+?)\*\*|`([^`]+)`|([\^_])\(((?:[^()]|\([^()]*\))*)\)|\[([^\]]+)\]\((\/[^)]+)\)/g;

export function inline(text) {
  const out = [];
  let at = 0;
  for (const m of String(text).matchAll(TOKEN)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    const key = m.index;
    if (m[1]) out.push(<strong key={key}>{inline(m[1])}</strong>);
    else if (m[2]) out.push(<code key={key}>{m[2]}</code>);
    else if (m[3] === '^') out.push(<sup key={key}>{inline(m[4])}</sup>);
    else if (m[3] === '_') out.push(<sub key={key}>{inline(m[4])}</sub>);
    else out.push(<Link key={key} to={m[6]}>{m[5]}</Link>);
    at = m.index + m[0].length;
  }
  if (at < String(text).length) out.push(String(text).slice(at));
  return out;
}

export default function RichText({text, className}) {
  return String(text).split('\n').map((line, i) => <p key={i} className={className}>{inline(line)}</p>);
}
