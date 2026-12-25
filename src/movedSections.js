/**
 * A link to a section that is now in another lesson (a long lesson that was split) goes to it.
 */
import {currentSectionPage} from './data/movedPages.js';

export function onRouteDidUpdate({location, previousLocation}) {
  if (!location.hash || (previousLocation && previousLocation.pathname === location.pathname && previousLocation.hash === location.hash)) return;
  const page = location.pathname.replace(/\/+$/, '');
  const section = decodeURIComponent(location.hash.slice(1));
  const now = currentSectionPage(page, section);
  if (now !== page) window.location.replace(`${now}#${section}`);
}
