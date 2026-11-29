import React from 'react';
import styles from './styles.module.css';

/**
 * Marks extension material: content kept for curious readers that is not
 * assessed in the Algoritmia course (GII, University of Oviedo).
 *
 *   <Extension />              block note, right under a heading
 *   <Extension inline />       small tag inside a sentence or exercise
 *
 * The data-assessed="false" attribute lets future tools (for example, the
 * question generator) find and skip this material.
 */
export default function Extension({ inline = false, children }) {
  if (inline) {
    return (
      <span className={styles.tag} data-assessed="false" title="Not assessed in the Algoritmia course (University of Oviedo)">
        Extension
      </span>
    );
  }
  return (
    <div className={styles.box} role="note" data-assessed="false">
      <span className={styles.tag} aria-hidden="true">Extension</span>
      <span className={styles.text}>
        {children ?? (
          <>
            Extra material for curious readers: it is <strong>not assessed</strong> in the Algoritmia
            course (GII, University of Oviedo).
          </>
        )}
      </span>
    </div>
  );
}
