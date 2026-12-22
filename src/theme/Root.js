import React from 'react';
import AnswerNotice from '@site/src/components/Questions/AnswerNotice';
import ReviewBar from '@site/src/components/Later/ReviewBar';
import NewAnswersFlag from '@site/src/components/Questions/NewAnswersFlag';
import PrivacyNotice from '@site/src/components/PrivacyNotice';

// Wraps the whole site: notice for answered anonymous questions, the review
// bar for the sections marked for later, and the first-visit privacy notice.
export default function Root({children}) {
  return (
    <>
      {children}
      <AnswerNotice />
      <NewAnswersFlag />
      <ReviewBar />
      <PrivacyNotice />
    </>
  );
}
