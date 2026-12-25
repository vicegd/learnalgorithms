import {normalizePermalink} from './studyProgress.js';

function isLessonUrl(url) {
  return !/\/(exercises|proofs|references|summary)$/.test(url);
}

/**
 * Explainable next-lesson recommender based on the course prerequisite DAG.
 *
 * Selects uncompleted lessons whose prerequisites are all satisfied, in the
 * order of the course (the order of `concepts`), and says how many lessons
 * each one unlocks. A completed lesson also covers its own prerequisites,
 * direct or not: they no longer block other lessons, and are suggested last.
 */
export function recommendNextLessons(concepts, completedSet, limit = 3) {
  const lessons = (concepts || [])
    .map((c) => ({
      ...c,
      url: normalizePermalink(c.url),
      prerequisites: (c.prerequisites || []).map(normalizePermalink),
    }))
    .filter((c) => c.url && isLessonUrl(c.url));

  const byUrl = new Map(lessons.map((l) => [l.url, l]));
  const unlocksCount = new Map(lessons.map((l) => [l.url, 0]));

  for (const l of lessons) {
    for (const pre of l.prerequisites) {
      if (unlocksCount.has(pre)) {
        unlocksCount.set(pre, unlocksCount.get(pre) + 1);
      }
    }
  }

  const known = new Set();
  const cover = (url) => {
    if (known.has(url)) return;
    known.add(url);
    for (const pre of byUrl.get(url)?.prerequisites || []) cover(pre);
  };
  completedSet.forEach((url) => cover(normalizePermalink(url)));

  const candidates = lessons
    .filter((l) => !completedSet.has(l.url))
    .filter((l) => l.prerequisites.every((pre) => !byUrl.has(pre) || known.has(pre)))
    .map((l) => {
      const unlocks = unlocksCount.get(l.url) || 0;
      const unlockText = `unlocks ${unlocks} ${unlocks === 1 ? 'topic' : 'topics'}`;
      let prereqText;
      if (l.prerequisites.length === 0) {
        prereqText = 'Foundational lesson';
      } else if (!l.prerequisites.every((pre) => !byUrl.has(pre) || completedSet.has(pre))) {
        prereqText = 'Prerequisites covered by the lessons you completed';
      } else if (l.prerequisites.length === 1) {
        const preLesson = byUrl.get(l.prerequisites[0]);
        prereqText = preLesson?.title
          ? `Prerequisite completed (${preLesson.title})`
          : 'Prerequisite completed';
      } else {
        prereqText = `All ${l.prerequisites.length} prerequisites completed`;
      }
      const reason =
        l.prerequisites.length === 0
          ? unlocks > 0
            ? `${prereqText} · ${unlockText}`
            : `${prereqText} · no prerequisites required`
          : unlocks > 0
            ? `${prereqText} · ${unlockText}`
            : prereqText;
      return {
        ...l,
        unlocks,
        reason,
      };
    });

  // the sort is stable: within each group, the order of the course
  candidates.sort((a, b) => known.has(a.url) - known.has(b.url));
  return candidates.slice(0, limit);
}
