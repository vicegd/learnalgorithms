import React, {useState} from 'react';
import Heading from '@theme/Heading';
import {CHAPTER_VIDEOS, extractYoutubeId} from '@site/src/data/chapterVideos';
import {trackEvent} from '@site/src/telemetry';
import styles from './ChapterVideo.module.css';

function PlayIcon({size = 24}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

/**
 * Chapter overview video block.
 * - While `youtube` is null: renders a clean "Coming soon" placeholder.
 * - Once a YouTube URL/ID is configured: renders a privacy-first facade
 *   that loads youtube-nocookie.com only after the learner clicks Play.
 */
export default function ChapterVideo({chapter, headingAs = 'h2'}) {
  const entry = CHAPTER_VIDEOS[chapter];
  const [playing, setPlaying] = useState(false);

  if (!entry) return null;

  const videoId = extractYoutubeId(entry.youtube);
  const watchUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : null;

  function onPlay() {
    setPlaying(true);
    try {
      trackEvent('resource_click', {kind: 'video', target: chapter});
    } catch {
      /* ignore */
    }
  }

  return (
    <section className={styles.wrapper} aria-label={entry.title}>
      <div className={styles.header}>
        <Heading as={headingAs} className={styles.title}>
          {entry.title}
        </Heading>
      </div>

      {!videoId ? (
        <div className={styles.frame} role="status">
          <div className={styles.placeholder}>
            <span className={styles.playCircle} aria-hidden="true">
              <PlayIcon size={28} />
            </span>
            <span className={styles.soonPill}>Coming soon</span>
            <p className={styles.caption}>
              A short video overview of this chapter will be available here soon.
            </p>
          </div>
        </div>
      ) : playing ? (
        <div className={styles.frame}>
          <iframe
            className={styles.iframe}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={entry.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <div className={styles.frame}>
          <button
            type="button"
            className={styles.facade}
            onClick={onPlay}
            aria-label={`Play ${entry.title}`}
          >
            <img
              className={styles.thumb}
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt=""
              loading="lazy"
            />
            <span className={styles.facadeOverlay}>
              <span className={styles.playButton} aria-hidden="true">
                <PlayIcon size={30} />
              </span>
            </span>
          </button>
        </div>
      )}

      {videoId && (
        <p className={styles.meta}>
          Short chapter overview created with NotebookLM and reviewed by the author.{' '}
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              try { trackEvent('resource_click', {kind: 'video_youtube', target: chapter}); } catch { /* ignore */ }
            }}>
            Watch on YouTube ↗
          </a>
        </p>
      )}
    </section>
  );
}
