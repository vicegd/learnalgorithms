import React from 'react';
import PrivateDocPage from '@site/src/components/PrivateDocPage';

/** Private notes: how-tos and reference information (not tasks, not the roadmap). */
export default function NotesPage() {
  return <PrivateDocPage doc="notes" title="Notes" emoji="📒" />;
}
