import React, {useEffect, useState} from 'react';
import PrivateDocPage from '@site/src/components/PrivateDocPage';
import {DEFAULT_SITE, SITES} from '@site/src/components/adminSites';

const SITE_KEY = 'learnalgorithms:admin-notes-site:v1';

/** One private document per site; learnalgorithms.dev keeps the original "notes". */
function docFor(site) {
  if (site === DEFAULT_SITE) return 'notes';
  return `notes-${site.replace(/\.(com|dev|io)$/, '').replace(/^vicegd\.github\.io\//, '').replace(/[^a-z0-9]+/g, '-')}`;
}

/** Private notes: how-tos and reference information (not tasks, not the roadmap), one set per site. */
export default function NotesPage() {
  const [site, setSite] = useState(DEFAULT_SITE);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SITE_KEY);
      if (SITES.includes(saved)) setSite(saved);
    } catch {
      /* ignore */
    }
  }, []);

  function choose(next) {
    setSite(next);
    try {
      window.localStorage.setItem(SITE_KEY, next);
    } catch {
      /* ignore */
    }
  }

  const selector = (
    <p style={{margin: '0 0 1rem'}}>
      <label>
        Site{' '}
        <select value={site} onChange={(e) => choose(e.target.value)} aria-label="Notes of the site"
          style={{padding: '0.25rem 0.4rem', borderRadius: 6, border: '1px solid var(--ifm-color-emphasis-300)',
            background: 'var(--ifm-background-surface-color)', color: 'inherit'}}>
          {SITES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
    </p>
  );

  return <PrivateDocPage key={site} doc={docFor(site)} title="Notes" emoji="📒" headerExtra={selector} />;
}
