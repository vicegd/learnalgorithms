/** How the reader gives the data: boxes to write in, and examples to choose. */
import React, {useState} from 'react';
import clsx from 'clsx';
import VizIcon from './icons';
import styles from './styles.module.css';

/** Some boxes to write in, and a button. `read(values)` gives the data, or null if they are not valid. */
export function Form({fields, start, read, error, use}) {
  const [values, setValues] = useState(start);
  const [wrong, setWrong] = useState(false);
  const submit = (e) => { e.preventDefault(); const d = read(values); setWrong(!d); if (d) use(d); };
  return (
    <form className={styles.form} onSubmit={submit}>
      {fields.map(([label, placeholder, size], i) => (
        <label key={label}><span>{label}</span><input type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={placeholder} style={{width: `${size}ch`}} value={values[i]} onChange={(e) => { setValues(values.map((v, k) => (k === i ? e.target.value : v))); setWrong(false); }} /></label>
      ))}
      <button type="submit" className={styles.apply}>Use</button>
      {wrong ? <p className={styles.error} role="alert">{error}</p> : null}
    </form>
  );
}
export const Kinds = ({label, items}) => <div className={styles.kinds} role="group" aria-label={label}>{items.map(([text, onClick, extra = {}]) => <button key={text} type="button" className={clsx(extra.on && styles.on)} aria-pressed={extra.on} disabled={extra.disabled} onClick={onClick}>{extra.icon ? <VizIcon name={extra.icon} size={16} /> : null}{text}</button>)}</div>;
