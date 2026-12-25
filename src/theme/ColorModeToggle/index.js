/**
 * Every click changes the colors. The original goes through three modes (system, light, dark),
 * and one of the three steps changes nothing that the reader can see. Here each click goes to the
 * opposite of what is on the screen; when that is what the system uses, it follows the system again.
 */
import React from 'react';
import ColorModeToggle from '@theme-original/ColorModeToggle';

export default function ColorModeToggleWrapper({value, onChange, ...props}) {
  const change = () => {
    const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const next = (value ?? system) === 'dark' ? 'light' : 'dark';
    onChange(next === system ? null : next);
  };
  return <ColorModeToggle {...props} value={value} onChange={change} />;
}
