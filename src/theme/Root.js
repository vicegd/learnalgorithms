import React from 'react';
import AnswerNotice from '@site/src/components/Questions/AnswerNotice';
import ReviewBar from '@site/src/components/Later/ReviewBar';
import NewAnswersFlag from '@site/src/components/Questions/NewAnswersFlag';
import PathBar from '@site/src/components/StudyPath/PathBar';
import PrivacyNotice from '@site/src/components/PrivacyNotice';

// Wraps the whole site: notice for answered anonymous questions, the review
// bar for the sections marked for later, the bar of the study paths, and the first-visit privacy notice.
export default function Root({children}) {
  return (
    <>
      {children}
      <AnswerNotice />
      <NewAnswersFlag />
      <ReviewBar />
      <PathBar />
      <PrivacyNotice />
    </>
  );
}
