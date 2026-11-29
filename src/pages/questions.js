import React, {useEffect, useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {API_BASE} from '@site/src/utils/questions';
import useLessonTitles from '@site/src/components/Questions/useLessonTitles';
import styles from '@site/src/components/Questions/styles.module.css';

/** Anonymous questions that the teacher answered and chose to publish. */
export default function QuestionsPage() {
  const titles = useLessonTitles();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/questions/faq`, {mode: 'cors'})
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setItems(data.questions || []))
      .catch(() => {
        setError(true);
        setItems([]);
      });
  }, []);

  const groups = new Map();
  for (const q of items || []) {
    const key = q.page || '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(q);
  }

  return (
    <Layout title="Questions and answers" description="Questions from students, answered by the teacher.">
      <main className="container margin-vert--lg" style={{maxWidth: 760}}>
        <h1>Questions and answers</h1>
        <p>
          Questions that students asked privately and anonymously, with the teacher&apos;s answers, published because
          they may help others. Do you have a different one? <Link to="/ask">Ask it here</Link>.
        </p>
        {items === null && <p className={styles.hint}>Loading…</p>}
        {error && <p className={styles.hint}>The questions could not be loaded right now.</p>}
        {items && items.length === 0 && !error && <p className={styles.hint}>No questions have been published yet.</p>}
        {[...groups.entries()].map(([page, qs]) => (
          <section key={page || 'general'} className={styles.faqLesson}>
            <h2>{page ? <Link to={page}>{titles[page] || page}</Link> : 'General'}</h2>
            {qs.map((q) => (
              <div key={q.id} className={styles.faqItem}>
                <p className={styles.faqQuestion}>{q.question}</p>
                <div className={styles.answer}>
                  {q.answer.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
                </div>
              </div>
            ))}
          </section>
        ))}
      </main>
    </Layout>
  );
}
