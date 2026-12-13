import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import {DEFAULT_SITE, SITES} from '@site/src/components/adminSites';
import styles from './pending.module.css';

const API_BASE = 'https://api.learnalgorithms.dev';
const TOKEN_KEY = 'learnalgorithms:admin-token:v1'; // same as /admin
const SITE_KEY = 'learnalgorithms:admin-pending-site:v1';
const PRIORITY = {1: 'High', 2: 'Medium', 3: 'Low'};
const EMPTY = {title: '', description: '', due: '', priority: 2, site: DEFAULT_SITE};

function compare(a, b, key) {
  if (key === 'priority') return a.priority - b.priority;
  if (key === 'created') return (a.created || '').localeCompare(b.created || '');
  if (key === 'due') {
    if (!a.due && !b.due) return 0;
    if (!a.due) return 1; // tasks without date at the end
    if (!b.due) return -1;
    return a.due.localeCompare(b.due);
  }
  return (a[key] || '').localeCompare(b[key] || '', 'es', {sensitivity: 'base'});
}

function TaskForm({initial, onSave, onCancel, submitLabel}) {
  const [t, setT] = useState(initial);
  const set = (k) => (e) => setT({...t, [k]: k === 'priority' ? Number(e.target.value) : e.target.value});
  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        if (t.title.trim()) onSave(t);
      }}>
      <input className={styles.input} placeholder="Title" value={t.title} onChange={set('title')} maxLength={200} required autoFocus />
      <textarea className={styles.input} placeholder="Description (optional)" rows={2} value={t.description || ''} onChange={set('description')} />
      <div className={styles.formRow}>
        <label>Deadline (optional) <input type="date" className={styles.input} value={t.due || ''} onChange={set('due')} /></label>
        <label>Site{' '}
          <select className={styles.input} value={t.site || DEFAULT_SITE} onChange={set('site')}>
            {SITES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>Priority{' '}
          <select className={styles.input} value={t.priority} onChange={set('priority')}>
            <option value={1}>High</option>
            <option value={2}>Medium</option>
            <option value={3}>Low</option>
          </select>
        </label>
        <button type="submit" className={styles.primary}>{submitLabel}</button>
        {onCancel && <button type="button" className={styles.secondary} onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

export default function PendingPage() {
  const [token, setToken] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState('');
  const [sort, setSort] = useState({key: 'priority', dir: 1});
  // Ties: earliest deadline first, then oldest entry.
  const [showDone, setShowDone] = useState(false);
  const [siteFilter, setSiteFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    try {
      setToken(window.localStorage.getItem(TOKEN_KEY) || '');
      const savedSite = window.localStorage.getItem(SITE_KEY);
      if (savedSite === 'all' || SITES.includes(savedSite)) setSiteFilter(savedSite);
    } catch {
      /* ignore */
    }
  }, []);

  function chooseSite(next) {
    setSiteFilter(next);
    try {
      window.localStorage.setItem(SITE_KEY, next);
    } catch {
      /* ignore */
    }
  }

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
        try { window.localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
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
      const data = await api('GET', '/admin/tasks');
      setTasks(data.tasks || []);
    } catch (err) {
      setError(`Could not load the tasks (${err.message}). Is the API updated?`);
      setTasks([]);
    }
  }, [api]);

  useEffect(() => {
    if (token) load();
  }, [token, load]);

  async function run(fn) {
    setError('');
    try {
      await fn();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const clean = (t) => ({
    title: t.title.trim(),
    description: (t.description || '').trim() || null,
    due: t.due || null,
    priority: t.priority,
    site: t.site || DEFAULT_SITE,
  });

  const visible = useMemo(() => {
    const list = (tasks || []).filter((t) => (showDone || !t.done) && (siteFilter === 'all' || (t.site || DEFAULT_SITE) === siteFilter));
    return [...list].sort((a, b) => compare(a, b, sort.key) * sort.dir || compare(a, b, 'due') || compare(a, b, 'created'));
  }, [tasks, showDone, siteFilter, sort]);

  function header(key, label) {
    const active = sort.key === key;
    return (
      <th aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
        <button type="button" className={styles.sortBtn}
          onClick={() => setSort({key, dir: active ? -sort.dir : 1})}>
          {label} {active ? (sort.dir === 1 ? '▲' : '▼') : '↕'}
        </button>
      </th>
    );
  }

  async function onImport(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    run(async () => {
      const data = JSON.parse(await file.text());
      const list = Array.isArray(data) ? data : data.tasks;
      if (!Array.isArray(list)) throw new Error('The file must contain a list of tasks');
      await api('POST', '/admin/tasks', {tasks: list});
    });
  }

  if (!token) {
    return (
      <Layout title="Tasks">
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        <main className="container margin-vert--lg" style={{maxWidth: 520}}>
          <h1>📝 Tasks</h1>
          <form onSubmit={(e) => {
            e.preventDefault();
            const t = tokenInput.trim();
            try { window.localStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ }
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

  const pending = (tasks || []).filter((t) => !t.done).length;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <Layout title="Tasks">
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <main className="container margin-vert--lg" style={{maxWidth: 1000}}>
        <div className={styles.top}>
          <h1>📝 Tasks {tasks && <span className={styles.count}>{pending} pending</span>}</h1>
          <a href="/admin">← Back to admin</a>
        </div>
        <div className={styles.toolbar}>
          <button type="button" className={styles.primary} onClick={() => setAdding(!adding)}>+ New task</button>
          <label className={styles.check}>
            Site{' '}
            <select className={styles.input} value={siteFilter} onChange={(e) => chooseSite(e.target.value)} aria-label="Filter by site">
              <option value="all">All sites</option>
              {SITES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className={styles.check}>
            <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> Show done
          </label>
          <span className={styles.hint}>Done tasks are deleted for good 10 days after being ticked.</span>
          <button type="button" className={styles.secondary} onClick={() => fileRef.current?.click()}
            title='JSON file: a list of tasks, or {"tasks": [...]}, each with title, description, due (deadline, YYYY-MM-DD, optional), priority (1 high, 2 medium, 3 low) and site (optional, learnalgorithms.dev by default)'>
            Import JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
        </div>
        {adding && (
          <TaskForm initial={{...EMPTY, site: siteFilter === 'all' ? DEFAULT_SITE : siteFilter}} submitLabel="Add" onCancel={() => setAdding(false)}
            onSave={(t) => run(async () => { await api('POST', '/admin/tasks', clean(t)); setAdding(false); })} />
        )}
        {error && <p className={styles.error} role="alert">{error}</p>}
        {tasks === null ? <p>Loading…</p> : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th aria-label="Done" />
                  {header('title', 'Title')}
                  {header('description', 'Description')}
                  {header('site', 'Site')}
                  {header('created', 'Date')}
                  {header('due', 'Deadline')}
                  {header('priority', 'Priority')}
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 && (
                  <tr><td colSpan={8} className={styles.empty}>Nothing pending. 🎉</td></tr>
                )}
                {visible.map((t) => editing === t.id ? (
                  <tr key={t.id}>
                    <td colSpan={8}>
                      <TaskForm initial={{...t, description: t.description || '', due: t.due || ''}} submitLabel="Save"
                        onCancel={() => setEditing(null)}
                        onSave={(nt) => run(async () => { await api('POST', `/admin/tasks/${t.id}`, clean(nt)); setEditing(null); })} />
                    </td>
                  </tr>
                ) : (
                  <tr key={t.id} className={t.done ? styles.doneRow : ''}>
                    <td>
                      <input type="checkbox" checked={t.done} aria-label={`Mark "${t.title}" as done`}
                        onChange={() => run(() => api('POST', `/admin/tasks/${t.id}`, {done: !t.done}))} />
                    </td>
                    <td className={styles.title}>{t.title}</td>
                    <td className={styles.desc}>{t.description}</td>
                    <td>
                      <select className={styles.siteSelect} value={t.site || DEFAULT_SITE} aria-label={`Site of "${t.title}"`}
                        onChange={(e) => run(() => api('POST', `/admin/tasks/${t.id}`, {site: e.target.value}))}>
                        {SITES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className={styles.nowrap}>{(t.created || '').slice(0, 10)}</td>
                    <td className={`${styles.nowrap} ${t.due && !t.done && t.due < today ? styles.overdue : ''}`}>
                      {t.due || '—'}
                    </td>
                    <td><span className={styles[`p${t.priority}`]}>{PRIORITY[t.priority]}</span></td>
                    <td className={styles.nowrap}>
                      <button type="button" className={styles.link} onClick={() => setEditing(t.id)}>Edit</button>{' '}
                      <button type="button" className={styles.linkDanger}
                        onClick={() => window.confirm(`Delete "${t.title}"?`) && run(() => api('DELETE', `/admin/tasks/${t.id}`))}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </Layout>
  );
}
