import React, {useState} from 'react';
import {extractYoutubeId} from '@site/src/data/chapterVideos';
import {trackEvent} from '@site/src/telemetry';
import styles from './ChapterVideo.module.css';

function PlayIcon({size = 30}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

/**
 * Privacy-first YouTube video embed for external/illustrative videos inside lessons.
 * Loads youtube-nocookie.com only after the learner clicks Play.
 */
export default function YoutubeEmbed({video, title = 'YouTube video', caption}) {
  const [playing, setPlaying] = useState(false);
  const videoId = extractYoutubeId(video);

  if (!videoId) return null;

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

  function onPlay() {
    setPlaying(true);
    try {
      trackEvent('resource_click', {kind: 'video', target: videoId});
    } catch {
      /* ignore */
    }
  }

  return (
    <figure className={styles.wrapper} aria-label={title}>
      {playing ? (
        <div className={styles.frame}>
          <iframe
            className={styles.iframe}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={title}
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
            aria-label={`Play ${title}`}
          >
            <img
              className={styles.thumb}
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt=""
              loading="lazy"
            />
            <span className={styles.facadeOverlay}>
              <span className={styles.playButton} aria-hidden="true">
                <PlayIcon />
              </span>
            </span>
          </button>
        </div>
      )}

      <figcaption className={styles.meta}>
        {caption ? `${caption} ` : ''}
        <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              try { trackEvent('resource_click', {kind: 'video_youtube', target: videoId}); } catch { /* ignore */ }
            }}>
          Watch on YouTube ↗
        </a>
      </figcaption>
    </figure>
  );
}
