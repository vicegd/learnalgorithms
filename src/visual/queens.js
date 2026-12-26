/**
 * N-queens by backtracking, until the first solution, for /visualizer. As in the
 * lesson: column by column, and the rows of each column from the first one.
 *
 * Frame: {text, queens: [row of the queen of each column], tried: [row, column],
 * attacker: column of the queen that attacks it, nodes, checks, backs, line (of the
 * pseudocode, see code.js), ask (a question for the mode "Predict")}.
 */
export function queens(n) {
  const sol = []; const frames = []; let nodes = 1; let checks = 0; let backs = 0;
  const frame = (text, marks = {}) => frames.push({text, queens: [...sol], nodes, checks, backs, ...marks});
  frame(`An empty board of ${n} × ${n}. We place one queen in each column.`);
  const free = (i, j, yes) => ({q: `Column ${j}, row ${i}. Can a queen go here?`, square: [i, j], options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No'});
  const place = (j) => {
    if (j === n) return true;
    for (let i = 0; i < n; i += 1) {
      checks += 1;
      const attacker = sol.findIndex((r, c) => r === i || Math.abs(r - i) === j - c);
      if (attacker !== -1) {
        frame(`Column ${j}, row ${i}: attacked by the queen of column ${attacker}, ${sol[attacker] === i ? 'in the same row' : 'along the diagonal'}.`, {tried: [i, j], attacker, line: 'no', ask: free(i, j, false)});
        continue;
      }
      sol.push(i); nodes += 1;
      frame(`Column ${j}, row ${i}: nobody attacks it. Place a queen, and go to the next column.`, {placed: j, line: 'put', ask: j > 0 ? free(i, j, true) : undefined});
      if (place(j + 1)) return true;
      sol.pop(); backs += 1;
      frame(`Go back to column ${j}: take away the queen of row ${i}, and try the next one.`, {tried: [i, j], back: true, line: 'back'});
    }
    return false;
  };
  const found = place(0);
  frame(found ? `Solution: (${sol.join(', ')}), the row of the queen of each column.` : `There is no solution for ${n} queens: all the options have been tried.`, {line: 'end', result: found ? [...sol] : null});
  return frames;
}

export const SIZES = [3, 4, 5, 6, 7, 8];
