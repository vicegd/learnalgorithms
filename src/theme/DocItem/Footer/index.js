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

/** The GitHub mark, so that it is clear where a button leads. */
function GithubMark() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

/** Link to a GitHub issue form with the current page already filled in. */
function issueUrl(template, prefix, title, pageUrl) {
  const params = new URLSearchParams({
    template,
    title: `${prefix} ${title}`,
    page: pageUrl,
  });
  return `${REPO}/issues/new?${params.toString()}`;
}

const GITHUB_FORMS = [
  {template: '1-report-error.yml', prefix: '[Error]', label: 'Report an error'},
  {template: '2-suggest-improvement.yml', prefix: '[Suggestion]', label: 'Suggest an improvement'},
  {template: '3-ask-question.yml', prefix: '[Question]', label: 'Ask in public'},
];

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
        {trackable && (
          <div className={styles.helpActions}>
            <button
              type="button"
              className={`${styles.helpBtn} ${styles.helpBtnPrimary}`}
              aria-expanded={askOpen}
              onClick={() => setAskOpen(!askOpen)}>
              🙋 Ask the author
            </button>
            <span className={styles.helpNote}>Private and anonymous, here on this page.</span>
          </div>
        )}
        {trackable && askOpen && (
          <div className={styles.askPanel}>
            <AskForm page={currentNorm} pageTitle={title} autoFocus />
          </div>
        )}
        <div className={styles.github} role="group" aria-labelledby="on-github">
          <div className={styles.githubHead}>
            <span id="on-github" className={styles.githubTitle}><GithubMark /> On GitHub</span>
            <span className={styles.helpNote}>Public: everyone can read it, and you need a GitHub account.</span>
          </div>
          <div className={styles.helpActions}>
            {GITHUB_FORMS.map((f) => (
              <a key={f.template} className={styles.helpBtn} href={issueUrl(f.template, f.prefix, title, pageUrl)}
                target="_blank" rel="noopener noreferrer">{f.label} <span aria-hidden="true">↗</span></a>
            ))}
          </div>
        </div>
      </section>
      <Footer {...props} />
    </>
  );
}
