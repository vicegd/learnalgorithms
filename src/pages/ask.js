import React from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import AskForm from '@site/src/components/Questions/AskForm';
import MyQuestions from '@site/src/components/Questions/MyQuestions';
import useLessonTitles from '@site/src/components/Questions/useLessonTitles';

export default function AskPage() {
  const titles = useLessonTitles();
  return (
    <Layout title="Ask a question" description="Ask the teacher a private, anonymous question.">
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <main className="container margin-vert--lg" style={{maxWidth: 760}}>
        <h1>Ask a question</h1>
        <p>
          Ask the teacher anything about the course, <strong>privately and anonymously</strong>. You can also ask from
          the end of any lesson, so that the question is linked to it. Before asking, have a look at the{' '}
          <Link to="/questions">questions already answered</Link>.
        </p>
        <AskForm />
        <hr />
        <MyQuestions titles={titles} />
      </main>
    </Layout>
  );
}
