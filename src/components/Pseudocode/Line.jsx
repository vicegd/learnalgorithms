/** One line of Llano with its five colors. They are only a help: without them, it reads the same. */
import React from 'react';
import {parts} from '@site/src/visual/pseudocode';
import styles from './styles.module.css';

const TAG = {control: 'b', call: 'span', change: 'mark', words: 'span', comment: 'i'};
/** `names`: the ones of the whole algorithm (namesOf). Without them, only those of the line. */
export default function Llano({text, names}) {
  return parts(text, names).map(([t, role], i) => { const Tag = TAG[role]; return Tag ? <Tag key={i} className={styles[role]}>{t}</Tag> : t; });
}
