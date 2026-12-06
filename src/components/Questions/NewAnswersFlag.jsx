import {useEffect} from 'react';
import {CHANGED_EVENT, unseenAnswers} from '@site/src/utils/questions';

/**
 * Marks the page (data-new-answers on <html>) while a question asked from this
 * browser has an answer the student has not read, so that the "My study" link
 * of the navbar can show a dot (see custom.css). Renders nothing.
 */
export default function NewAnswersFlag() {
  useEffect(() => {
    const sync = () => {
      document.documentElement.toggleAttribute('data-new-answers', unseenAnswers().length > 0);
    };
    sync();
    window.addEventListener(CHANGED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return null;
}
