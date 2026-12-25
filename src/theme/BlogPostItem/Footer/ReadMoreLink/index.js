import React from 'react';
import Link from '@docusaurus/Link';

// Link text that makes sense out of context (for screen readers), instead of "Read more".
export default function ReadMoreLink({blogPostTitle, ...props}) {
  return (
    <Link {...props}>
      <b>Read post<span className="sr-only">: {blogPostTitle}</span> →</b>
    </Link>
  );
}
