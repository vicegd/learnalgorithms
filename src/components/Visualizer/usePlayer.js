/**
 * Goes through a list of frames: step by step, playing, and in the mode "Predict",
 * which stops before the frames with a question until the reader answers it.
 */
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {askOf, identities, isRight} from '@site/src/visual/steps';

export const SPEEDS = [0.25, 0.5, 1, 2, 4, 8, 16];
const BASE = 900; // milliseconds of each step at normal speed

export default function usePlayer(frames, {initialStep = 0} = {}) {
  const end = frames.length - 1;
  const [step, setStep] = useState(() => Math.max(0, Math.min(end, initialStep)));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [predict, setPredict] = useState(false);
  const [pending, setPending] = useState(null); // the frame whose question is on the screen
  const [verdict, setVerdict] = useState(null); // {ok, at, answer}
  const [score, setScore] = useState({right: 0, total: 0});
  const answered = useRef(new Set());

  // other data or another algorithm: from the beginning
  const [shown, setShown] = useState(frames);
  if (shown !== frames) {
    setShown(frames); setStep(0); setPlaying(false); setPending(null); setVerdict(null); setScore({right: 0, total: 0});
    answered.current = new Set();
  }

  const at = Math.min(step, end);
  const last = at === end;
  const ask = pending === null ? null : askOf(frames[pending]);

  const advance = useCallback(() => {
    const to = Math.min(end, at + 1);
    if (predict && to !== at && askOf(frames[to]) && !answered.current.has(to)) setPending(to);
    else setStep(to);
  }, [at, end, frames, predict]);

  useEffect(() => {
    if (!playing || pending !== null) return undefined;
    if (last) { setPlaying(false); return undefined; }
    // after an answer, time to read what happened
    const t = setTimeout(advance, verdict?.at === at ? 1800 : BASE / SPEEDS[speed]);
    return () => clearTimeout(t);
  }, [playing, pending, last, advance, speed, verdict, at]);

  const go = (to) => { setPlaying(false); setPending(null); setStep(Math.max(0, Math.min(end, to))); };
  const answer = (given) => {
    if (pending === null) return;
    const ok = isRight(ask, given);
    answered.current.add(pending);
    setVerdict({ok, at: pending, answer: ask.number ?? ask.answer});
    setScore((s) => ({right: s.right + (ok ? 1 : 0), total: s.total + 1}));
    setStep(pending); setPending(null);
  };

  return {
    at, end, last, playing, speed, setSpeed, predict, score, ask, answer, go,
    delay: BASE / SPEEDS[speed],
    // what is on the screen while a question waits: the frame itself, if it does not give the answer away
    index: pending !== null && (ask.show || ask.cell) ? pending : at,
    verdict: verdict?.at === at && pending === null ? verdict : null,
    next: () => { setPlaying(false); if (pending === null) advance(); },
    play: () => { if (last) { setStep(0); answered.current = new Set(); } setPlaying(!playing); },
    togglePredict: () => { setPredict(!predict); setPending(null); setVerdict(null); setScore({right: 0, total: 0}); answered.current = new Set(); },
  };
}

export const useIdentities = (frames) => useMemo(() => identities(frames), [frames]);
