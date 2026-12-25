import React, {useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {trackEvent} from '@site/src/telemetry';
import styles from './YoutubeEmbed.module.css';

function PlayIcon({size = 30}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

/** Extract an 11-character YouTube video ID from a URL or bare ID. */
function extractYoutubeId(value) {
  const m = String(value || '').trim().match(
    /^(?:https:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=))?([a-zA-Z0-9_-]{11})(?:[?&].*)?$/,
  );
  return m ? m[1] : null;
}

/**
 * YouTube video inside a lesson. The cover is an image of this website ("cover"),
 * and youtube-nocookie.com is loaded only after the learner clicks Play, so opening
 * the page sends nothing to Google.
 */
export default function YoutubeEmbed({video, cover, title = 'YouTube video', caption}) {
  const coverUrl = useBaseUrl(cover);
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
              src={coverUrl}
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
