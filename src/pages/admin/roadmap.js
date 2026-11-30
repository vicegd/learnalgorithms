import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import MarkdownView, {slugify} from '@site/src/components/MarkdownView';
import styles from './roadmap.module.css';

const API_BASE = 'https://api.learnalgorithms.dev';
const TOKEN_KEY = 'learnalgorithms:admin-token:v1'; // same as /admin
const DOC = 'roadmap';

/** Lines added and removed between two texts (multiset of lines, good enough for a summary). */
function lineDiff(oldText, newText) {
  const count = (t) => {
    const m = new Map();
    for (const l of t.split('\n')) m.set(l, (m.get(l) || 0) + 1);
    return m;
  };
  const a = count(oldText);
  const b = count(newText);
  let added = 0;
  let removed = 0;
  for (const [l, n] of b) added += Math.max(0, n - (a.get(l) || 0));
  for (const [l, n] of a) removed += Math.max(0, n - (b.get(l) || 0));
  return {added, removed};
}

function headingsOf(md) {
  const out = [];
  let inFence = false;
  for (const line of md.split('\n')) {
    if (line.trim().startsWith('```')) inFence = !inFence;
    if (inFence) continue;
    const m = line.match(/^(#{1,3})\s+(.+)$/);
    if (m) {
      const text = m[2].replace(/<[^>]+>/g, '').replace(/[*`]/g, '');
      out.push({level: m[1].length, text, id: slugify(m[2].replace(/<br\s*\/?>/gi, ' ').replace(/<\/?\w+(\s[^>]*)?>/g, ''))});
    }
  }
  return out;
}

function when(iso) {
  return iso ? iso.replace('T', ' ').replace('Z', ' UTC') : '';
}

export default function RoadmapPage() {
  const [token, setToken] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('view'); // view | edit | import | version
  const [draft, setDraft] = useState('');
  const [preview, setPreview] = useState(null); // {content, label, diff}
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    try {
      setToken(window.sessionStorage.getItem(TOKEN_KEY) || '');
    } catch {
      /* ignore */
    }
  }, []);

  const api = useCallback(
    async (method, path, body) => {
      const res = await fetch(`${API_BASE}${path}`, {
        method,
        mode: 'cors',
        headers: {Authorization: `Bearer ${token}`, ...(body ? {'Content-Type': 'application/json'} : {})},
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.status === 401) {
        setToken('');
        try { window.sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
        throw new Error('Invalid token');
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      return res.json();
    },
    [token],
  );

  const load = useCallback(async () => {
    setError('');
    try {
      setDoc(await api('GET', `/admin/docs/${DOC}`));
    } catch (err) {
      setError(`Could not load the roadmap (${err.message}). Is the API updated?`);
    }
  }, [api]);

  useEffect(() => {
    if (token) load();
  }, [token, load]);

  async function save(content) {
    setSaving(true);
    setError('');
    try {
      await api('POST', `/admin/docs/${DOC}`, {content});
      await load();
      setMode('view');
      setPreview(null);
    } catch (err) {
      setError(`Could not save (${err.message}).`);
    } finally {
      setSaving(false);
    }
  }

  async function onImport(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const content = (await file.text()).replace(/\r\n/g, '\n');
    setPreview({content, label: `File "${file.name}"`, diff: lineDiff(doc?.content || '', content)});
    setMode('import');
  }

  async function openVersion(v) {
    try {
      const data = await api('GET', `/admin/docs/${DOC}/versions/${v.id}`);
      setPreview({
        content: data.content,
        label: `Version of ${when(data.savedAt)}`,
        diff: lineDiff(doc?.content || '', data.content),
      });
      setMode('version');
    } catch (err) {
      setError(err.message);
    }
  }

  const toc = useMemo(() => headingsOf(doc?.content || ''), [doc]);

  if (!token) {
    return (
      <Layout title="Roadmap">
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        <main className="container margin-vert--lg" style={{maxWidth: 520}}>
          <h1>🗺️ Roadmap</h1>
          <form onSubmit={(e) => {
            e.preventDefault();
            const t = tokenInput.trim();
            try { window.sessionStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ }
            setToken(t);
          }}>
            <label htmlFor="tok">Admin token</label>
            <input id="tok" type="password" className={styles.input} value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)} autoComplete="off" />
            <button type="submit" className={styles.primary} style={{marginTop: '0.75rem'}}>Open</button>
          </form>
        </main>
      </Layout>
    );
  }

  return (
    <Layout title="Roadmap">
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <main className={`container margin-vert--lg ${styles.main}`}>
        <div className={styles.top}>
          <h1>🗺️ Roadmap {doc?.updated && <span className={styles.meta}>updated {when(doc.updated)}</span>}</h1>
          <a href="/admin">← Back to admin</a>
        </div>
        <div className={styles.toolbar}>
          {mode === 'view' && (
            <>
              <button type="button" className={styles.primary} onClick={() => { setDraft(doc?.content || ''); setMode('edit'); }}>
                ✏️ Edit
              </button>
              <button type="button" className={styles.secondary} onClick={() => fileRef.current?.click()}
                title="Load a .md file (for example, the ROADMAP-INNOVACION.md updated by Claude) and review it before saving">
                Import file
              </button>
              <input ref={fileRef} type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" hidden onChange={onImport} />
              <button type="button" className={styles.secondary}
                onClick={() => {
                  const blob = new Blob([doc?.content || ''], {type: 'text/markdown'});
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'ROADMAP-INNOVACION.md';
                  a.click();
                  URL.revokeObjectURL(a.href);
                }}>
                Download .md
              </button>
            </>
          )}
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}

        {mode === 'edit' && (
          <div className={styles.editor}>
            <textarea className={styles.textarea} value={draft} onChange={(e) => setDraft(e.target.value)}
              spellCheck={false} aria-label="Roadmap in Markdown" />
            <div className={styles.editorBar}>
              <span className={styles.meta}>
                {(() => { const d = lineDiff(doc?.content || '', draft); return `+${d.added} / −${d.removed} lines`; })()}
              </span>
              <button type="button" className={styles.primary} disabled={saving} onClick={() => save(draft)}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button type="button" className={styles.secondary} onClick={() => setMode('view')}>Cancel</button>
            </div>
          </div>
        )}

        {(mode === 'import' || mode === 'version') && preview && (
          <div className={styles.review}>
            <p>
              <strong>{preview.label}</strong>: +{preview.diff.added} / −{preview.diff.removed} lines compared with the
              current roadmap. Review it below and save it as the current version, or cancel.
            </p>
            <div className={styles.editorBar}>
              <button type="button" className={styles.primary} disabled={saving} onClick={() => save(preview.content)}>
                {saving ? 'Saving…' : mode === 'import' ? 'Save as current version' : 'Restore this version'}
              </button>
              <button type="button" className={styles.secondary} onClick={() => { setMode('view'); setPreview(null); }}>
                Cancel
              </button>
            </div>
            <MarkdownView content={preview.content} className={styles.doc} />
          </div>
        )}

        {mode === 'view' && doc && (
          doc.content ? (
            <div className={styles.layout}>
              <nav className={styles.toc} aria-label="Contents">
                {toc.map((h, i) => (
                  <a key={i} href={`#${h.id}`} className={styles[`toc${h.level}`]}>{h.text}</a>
                ))}
                {doc.versions.length > 0 && (
                  <details className={styles.versions}>
                    <summary>Versions ({doc.versions.length})</summary>
                    {doc.versions.map((v, i) => (
                      <button key={v.id} type="button" className={styles.versionBtn} disabled={i === 0}
                        onClick={() => openVersion(v)}>
                        {when(v.savedAt)}{i === 0 ? ' (current)' : ''}
                      </button>
                    ))}
                  </details>
                )}
              </nav>
              <MarkdownView content={doc.content} className={styles.doc} withIds />
            </div>
          ) : (
            <p>The roadmap is empty. Use <strong>Import file</strong> to load <code>ROADMAP-INNOVACION.md</code>.</p>
          )
        )}
      </main>
    </Layout>
  );
}
