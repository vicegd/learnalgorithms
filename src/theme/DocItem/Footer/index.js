import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import Footer from '@theme-original/DocItem/Footer';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {usePluginData} from '@docusaurus/useGlobalData';
import {normalizePermalink, useStudyProgress} from '@site/src/utils/studyProgress';
import {trackEvent} from '@site/src/telemetry';
import PageFeedback from '@site/src/components/PageFeedback';
import AskForm from '@site/src/components/Questions/AskForm';
import LessonPractice from '@site/src/components/Practice/LessonPractice';
import LessonLaterNote from '@site/src/components/Later/LessonLaterNote';
import styles from './styles.module.css';

const REPO = 'https://github.com/vicegd/learnalgorithms';

/** Link to a GitHub issue form with the current page already filled in. */
function issueUrl(template, prefix, title, pageUrl) {
  const params = new URLSearchParams({
    template,
    title: `${prefix} ${title}`,
    page: pageUrl,
  });
  return `${REPO}/issues/new?${params.toString()}`;
}

function isTrackableLesson(permalink) {
  const normalized = normalizePermalink(permalink);
  if (!normalized.startsWith('/concepts/')) return false;
  return normalized !== '/concepts/glossary';
}

export default function FooterWrapper(props) {
  const {metadata} = useDoc();
  const {siteConfig} = useDocusaurusContext();
  const siteData = usePluginData('docusaurus-plugin-site-data');
  const {isCompleted, toggleCompleted} = useStudyProgress();
  const pageUrl = `${siteConfig.url}${metadata.permalink}`;
  const title = metadata.title;
  const trackable = isTrackableLesson(metadata.permalink);
  const completed = trackable && isCompleted(metadata.permalink);
  const currentNorm = normalizePermalink(metadata.permalink);
  const conceptMeta = (siteData?.concepts || []).find(
    (c) => normalizePermalink(c.url) === currentNorm,
  );
  const relatedLessons = conceptMeta?.relatedLessons || [];
  const [askOpen, setAskOpen] = useState(false);
  const tags = metadata.tags || [];

  return (
    <>
      <LessonPractice permalink={metadata.permalink} />
      {trackable && (
        <section className={styles.card} aria-label="Finish this lesson">
          <div className={styles.cardRow}>
            <div className={styles.progressGroup}>
              <button
                type="button"
                onClick={() => {
                  toggleCompleted(metadata.permalink);
                  trackEvent(
                    completed ? 'lesson_uncomplete' : 'lesson_complete',
                    null,
                    metadata.permalink,
                  );
                }}
                className={`${styles.progressBtn} ${completed ? styles.progressBtnDone : ''}`}
                aria-pressed={completed}>
                <span className={styles.progressIcon} aria-hidden="true">
                  {completed ? '✓' : '○'}
                </span>
                <span>{completed ? 'Lesson completed' : 'Mark lesson as completed'}</span>
              </button>
              <span className={styles.progressHint}>Saved only in your browser</span>
              <LessonLaterNote page={currentNorm} />
            </div>
            <PageFeedback permalink={metadata.permalink} embedded />
          </div>
          {tags.length > 0 && (
            <div className={styles.related}>
              <span className={styles.relatedTitle}>Tags</span>
              {tags.map((tag) => (
                <Link key={tag.permalink} to={tag.permalink} className={styles.tagPill}>
                  {tag.label}
                </Link>
              ))}
            </div>
          )}
          {relatedLessons.length > 0 && (
            <div className={styles.related}>
              <span
                className={styles.relatedTitle}
                title="Suggested by content similarity between lessons (TF-IDF)">
                Related lessons
              </span>
              {relatedLessons.map((rel) => (
                <Link key={rel.url} to={rel.url} className={styles.relatedPill}>
                  <span>{rel.title}</span>
                  <span className={styles.relatedScore}>{Math.round(rel.score * 100)}%</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
      {!trackable && tags.length > 0 && (
        <section className={styles.card} aria-label="Tags">
          <div className={styles.relatedFirst}>
            <span className={styles.relatedTitle}>Tags</span>
            {tags.map((tag) => (
              <Link key={tag.permalink} to={tag.permalink} className={styles.tagPill}>
                {tag.label}
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className={styles.card} aria-label="Questions and feedback">
        <div className={styles.cardTitle}>Questions, or something wrong?</div>
        <div className={styles.helpActions}>
          {trackable && (
            <button
              type="button"
              className={`${styles.helpBtn} ${styles.helpBtnPrimary}`}
              aria-expanded={askOpen}
              onClick={() => setAskOpen(!askOpen)}>
              🙋 Ask a question <span className={styles.helpBtnNote}>private &amp; anonymous</span>
            </button>
          )}
          <a className={styles.helpBtn} href={issueUrl('3-ask-question.yml', '[Question]', title, pageUrl)}
             target="_blank" rel="noopener noreferrer">💬 Ask in public <span className={styles.helpBtnNote}>GitHub</span></a>
          <a className={styles.helpBtn} href={issueUrl('1-report-error.yml', '[Error]', title, pageUrl)}
             target="_blank" rel="noopener noreferrer">🐞 Report an error</a>
          <a className={styles.helpBtn} href={issueUrl('2-suggest-improvement.yml', '[Suggestion]', title, pageUrl)}
             target="_blank" rel="noopener noreferrer">💡 Suggest an improvement</a>
        </div>
        {trackable && askOpen && (
          <div className={styles.askPanel}>
            <AskForm page={currentNorm} pageTitle={title} autoFocus />
          </div>
        )}
        <p className={styles.helpNote}>
          Errors, suggestions and public questions open a form on GitHub, visible to everyone.
        </p>
      </section>
      <Footer {...props} />
    </>
  );
}
