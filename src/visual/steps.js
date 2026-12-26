/** What the player of /visualizer needs to know about the frames, without drawing them. */

/** The question of a frame, if it has one. In the tables, the value of the cell that is filled. */
export const askOf = (f) => f?.ask || (f?.cells && f.at ? {q: 'Which number goes in the marked cell?', number: f.cells[f.at[0]][f.at[1]], cell: f.at} : null);

/** Is it the right answer? `given`: a node, an option, or what was written in the box. */
export const isRight = (ask, given) => {
  if (ask.node !== undefined) return given === ask.node;
  if (ask.number !== undefined) return String(given).trim().replace(/^[−–]/, '-') === String(ask.number);
  return given === ask.answer;
};

/**
 * Which element is in each position of each frame, so that the picture can move
 * them: ids[frame][position]. Between two frames, the array is always the same
 * elements in another order.
 */
export function identities(frames) {
  let ids = frames[0].a.map((_, i) => i);
  return frames.map((f, k) => {
    if (k === 0) return ids;
    const before = frames[k - 1].a; const now = f.a;
    const moved = now.map((x, i) => i).filter((i) => before[i] !== now[i]);
    if (moved.length) {
      const free = moved.map((i) => ({id: ids[i], x: before[i]}));
      const next = [...ids];
      moved.forEach((i) => { next[i] = free.splice(free.findIndex((e) => e.x === now[i]), 1)[0].id; });
      ids = next;
    }
    return ids;
  });
}
