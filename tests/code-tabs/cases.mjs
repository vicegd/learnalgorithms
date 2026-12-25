// How the <CodeTabs id="..."> blocks of the site are tested (tests/code-tabs.test.mjs).
//
// Every Python and JavaScript version is checked to be valid code, whether it
// has a case here or not. A case adds a real test:
//
//   run       `blocks` are joined into a program per language (inside `wrap`,
//             if given, and with `support`: code the lesson does not show),
//             followed by `main`, which prints results; the three programs
//             must print exactly the same text. With `statements: true`, the
//             blocks are statements that run after `before` (which declares
//             their variables) and before `main`. When the languages must
//             not print the same, `expected` gives the output of each one, and
//             `match` a pattern for the three (random data, times). `nested`
//             keeps a class of the lesson inside class Main in Java
//   sort      a sorting algorithm: `blocks` go inside a class that implements
//             SortingAlgorithm (plus `extra` methods), and the three versions
//             must sort the same inputs to the same result
//   stress    the stress test of the sorting chapter: silent with a correct
//             algorithm, it must report a failure with a wrong one
//   support   code that other cases use (utility classes, interfaces)
//   part      a piece that is tested inside another case
//   fragment  code with "..." placeholders: not even its syntax is checked
//
// Every id here must exist in the site. Cases are grouped by chapter.

import {BASICS} from './basics.mjs';
import {SORTING} from './sorting.mjs';
import {PRINCIPLES} from './principles.mjs';
import {DIVIDE_AND_CONQUER} from './divide-and-conquer.mjs';
import {GREEDY_AND_DP} from './greedy-and-dp.mjs';
import {BACKTRACKING} from './backtracking.mjs';
import {ADVANCED} from './advanced.mjs';

export const CASES = {...BASICS, ...PRINCIPLES, ...SORTING, ...DIVIDE_AND_CONQUER, ...GREEDY_AND_DP, ...BACKTRACKING, ...ADVANCED};
