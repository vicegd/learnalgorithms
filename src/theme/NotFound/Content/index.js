/**
 * Custom "page not found" content: instead of a dead end, point to the
 * main entry points of the site. The search box stays in the navbar.
 */
import React, {useEffect} from 'react';
import {useLocation} from '@docusaurus/router';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';

export default function NotFoundContent({className}) {
  // "/about/" or "/About" are not pages of the site, but "/about" is.
  const {pathname, search, hash} = useLocation();
  useEffect(() => {
    const clean = pathname.toLowerCase().replace(/(.)\/+$/, '$1');
    if (clean !== pathname) window.location.replace(clean + search + hash);
  }, [pathname, search, hash]);

  return (
    <main className={`container margin-vert--xl ${className || ''}`}>
      <div className="row">
        <div className="col col--6 col--offset-3">
          <Heading as="h1">Page not found</Heading>
          <p>
            This page does not exist, or it has moved. Lessons are sometimes reorganized, so the
            content you are looking for is probably still here under another address.
          </p>
          <p>Try the search box at the top of the page, or start from one of these:</p>
          <ul>
            <li><Link to="/concepts">Course overview</Link>: every chapter and lesson</li>
            <li><Link to="/site-map">Site map</Link>: every page of the site</li>
            <li><Link to="/cheat-sheet">Big-O cheat sheet</Link></li>
            <li><Link to="/">Home page</Link></li>
          </ul>
          <p>
            If you followed a link from this site,{' '}
            <a href="https://github.com/vicegd/learnalgorithms/issues/new/choose" target="_blank" rel="noopener noreferrer">
              please report it on GitHub
            </a>{' '}
            so it can be fixed.
          </p>
        </div>
      </div>
    </main>
  );
}
