import {usePluginData} from '@docusaurus/useGlobalData';

/** Map from lesson URL (without trailing slash) to its title. */
export default function useLessonTitles() {
  const data = usePluginData('docusaurus-plugin-site-data');
  const titles = {};
  for (const c of data?.concepts || []) {
    if (c.url) titles[c.url.replace(/\/$/, '')] = c.title;
  }
  return titles;
}
