import React from 'react';
import Heading from '@theme-original/Heading';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {useLocation} from '@docusaurus/router';
import LaterButton from '@site/src/components/Later/LaterButton';

// Adds the "Later" bookmark to h2 and h3 headings of the lessons (/concepts/...).
// Rendered only in the browser, so it is not indexed by the search engine.
export default function HeadingWrapper(props) {
  const isBrowser = useIsBrowser();
  const {pathname} = useLocation();
  const {as, id} = props;
  const show =
    isBrowser && id && (as === 'h2' || as === 'h3') &&
    pathname.startsWith('/concepts/') && !pathname.startsWith('/concepts/tags');
  if (!show) return <Heading {...props} />;
  return (
    <Heading {...props}>
      {props.children}
      <LaterButton id={id} level={as === 'h2' ? 2 : 3} />
    </Heading>
  );
}
