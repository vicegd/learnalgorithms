import React, {useEffect, useState} from 'react';
import styles from './styles.module.css';

// Remembered in the browser once the visitor closes the notice. Change the
// version (v1) to show the notice again after a change in the privacy policy.
const KEY = 'learnalgorithms:privacy-notice:v1';

/**
 * Short summary of the privacy policy, shown on the first visit (suggestion of
 * the Research Ethics Committee of the University of Oviedo, 2026): what the
 * site collects, with a link to the full policy, before going on.
 */
export default function PrivacyNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(KEY)) setVisible(true);
    } catch {
      /* storage blocked: show nothing rather than show it on every page */
    }
  }, []);

  if (!visible) return null;

  const close = () => {
    try {
      window.localStorage.setItem(KEY, new Date().toISOString().slice(0, 10));
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  return (
    <div className={styles.notice} role="region" aria-label="Privacy notice">
      <p className={styles.text}>
        <strong>Only anonymous usage data.</strong> No accounts, no identifying cookies and no personal data: the site
        records anonymous usage (pages visited, reading time) to improve it and for educational research. Your progress
        stays in your browser.
      </p>
      <div className={styles.actions}>
        <a href="/privacy" className={styles.link}>
          Privacy policy
        </a>
        <button type="button" className="button button--sm button--primary" onClick={close}>
          OK
        </button>
      </div>
    </div>
  );
}
