import React from 'react';
import AnswerNotice from '@site/src/components/Questions/AnswerNotice';

// Wraps the whole site: adds the notice for answered anonymous questions.
export default function Root({children}) {
  return (
    <>
      {children}
      <AnswerNotice />
    </>
  );
}
