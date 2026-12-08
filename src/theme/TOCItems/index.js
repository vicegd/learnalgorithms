import React, {useMemo} from 'react';
import TOCItems from '@theme-original/TOCItems';

/**
 * Docusaurus builds the table of contents from the raw text of each heading, so a
 * heading with inline math such as "Guaranteeing $O(n \log n)$" appears as
 * "Guaranteeing O(n \log n)". This wrapper turns the simple LaTeX used in our
 * headings into readable text (both the side TOC and the mobile one use it).
 */
const COMMANDS = {
  log: 'log', lg: 'lg', ln: 'ln', cdot: '·', times: '×', le: '≤', leq: '≤', ge: '≥', geq: '≥',
  infty: '∞', sqrt: '√', ldots: '…', dots: '…', to: '→', alpha: 'α', beta: 'β', phi: 'φ', theta: 'θ',
  Theta: 'Θ', Omega: 'Ω', omega: 'ω', pi: 'π', sum: '∑',
};

export function prettyMath(html) {
  if (!/[\\^]/.test(html)) return html;
  return html
    .replace(/\\([A-Za-z]+)/g, (m, cmd) => (cmd in COMMANDS ? COMMANDS[cmd] : cmd))
    .replace(/\\[,;! ]/g, ' ')
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>')
    .replace(/\^([A-Za-z0-9])/g, '<sup>$1</sup>')
    .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>')
    .replace(/[{}]/g, '');
}

function prettyTree(items) {
  return items.map((item) => ({...item, value: prettyMath(item.value), children: prettyTree(item.children || [])}));
}

export default function TOCItemsWrapper(props) {
  const toc = useMemo(() => prettyTree(props.toc || []), [props.toc]);
  return <TOCItems {...props} toc={toc} />;
}
