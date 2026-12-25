import React from 'react';
import {useLocation} from '@docusaurus/router';
import BlogPostItems from '@theme-original/BlogPostItems';

// The list of posts of Docusaurus has no title: this adds one, with a short introduction.
export default function BlogPostItemsWrapper(props) {
  const {pathname} = useLocation();
  const isList = /^\/blog(\/page\/\d+)?\/?$/.test(pathname);
  return (
    <>
      {isList && (
        <header className="margin-bottom--lg">
          <h1>Blog</h1>
          <p>
            News of the site, and notes on teaching and learning algorithms (<a href="/blog/rss.xml">RSS</a>).
          </p>
        </header>
      )}
      <BlogPostItems {...props} />
    </>
  );
}
