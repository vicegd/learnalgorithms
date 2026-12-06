import React from 'react';
import AnswerNotice from '@site/src/components/Questions/AnswerNotice';
import ReviewBar from '@site/src/components/Later/ReviewBar';
import NewAnswersFlag from '@site/src/components/Questions/NewAnswersFlag';

// Wraps the whole site: notice for answered anonymous questions and the
// review bar for the sections marked for later.
export default function Root({children}) {
  return (
    <>
      {children}
      <AnswerNotice />
      <NewAnswersFlag />
      <ReviewBar />
    </>
  );
}
