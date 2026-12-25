/**
 * "Continue on another device": the export of "My study" inside a link. The
 * data go after the # of the address, a part that browsers never send to any
 * server, so nobody stores them. The export is signed, as the file is.
 *
 * An inline script in docusaurus.config.js moves the data from the address to
 * the session storage as soon as the page starts to load, before any other
 * script can read the address.
 */
const PREFIX = '#import=';
export const INCOMING_KEY = 'learnalgorithms:incoming';
/** Longest link drawn as a QR code: beyond this, the squares are too small for a phone. */
export const MAX_QR = 2000;
const MAX_BYTES = 1_000_000;

async function pipe(bytes, stream, limit = Infinity) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const parts = [];
  let size = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) { await reader.cancel(); throw new Error('too large'); }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

const toBase64Url = (bytes) => {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromBase64Url = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// Pieces that every export repeats: short marks take less room than compressing them.
const SHORT = [['~c', '"/concepts/'], ['~b', '{"box":'], ['~d', ',"due":"20']];

/** The signed export → the text that goes in the link. */
export async function pack(exported) {
  let text = JSON.stringify(exported);
  if (text.includes('~')) text = text.replace(/~/g, '~t');
  for (const [mark, long] of SHORT) text = text.replaceAll(long, mark);
  return toBase64Url(await pipe(new TextEncoder().encode(text), new CompressionStream('deflate-raw')));
}

/** The text of the link → the JSON of the export. Throws a readable error. */
export async function unpack(packed) {
  try {
    if (!/^[A-Za-z0-9_-]+$/.test(packed)) throw new Error('format');
    let text = new TextDecoder().decode(await pipe(fromBase64Url(packed), new DecompressionStream('deflate-raw'), MAX_BYTES));
    for (const [mark, long] of SHORT) text = text.replaceAll(mark, long);
    text = text.replace(/~t/g, '~');
    JSON.parse(text);
    return text;
  } catch {
    throw new Error('The link is not complete or not valid. Create a new one on the other device.');
  }
}

export const linkFor = (packed, origin) => `${origin}/my-study${PREFIX}${packed}`;

/** Data that arrived with the address of this visit, once. */
export function takeIncoming() {
  if (typeof window === 'undefined') return null;
  try {
    const packed = window.sessionStorage.getItem(INCOMING_KEY);
    window.sessionStorage.removeItem(INCOMING_KEY);
    return packed || null;
  } catch {
    return null;
  }
}

/** The inline script: see the comment at the top. */
export const HEAD_SCRIPT = `(function(){var p=${JSON.stringify(PREFIX)};if(location.hash.indexOf(p)===0){try{sessionStorage.setItem(${JSON.stringify(INCOMING_KEY)},location.hash.slice(p.length))}catch(e){}history.replaceState(null,'',location.pathname+location.search)}})()`;
