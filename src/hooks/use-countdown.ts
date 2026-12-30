"use client";

import * as React from "react";

export function useCountdown(durationSec: number) {
  const [remaining, setRemaining] = React.useState(durationSec);
  const [running, setRunning] = React.useState(false);
  const [prevDuration, setPrevDuration] = React.useState(durationSec);
  const deadlineRef = React.useRef<number | null>(null);

  if (durationSec !== prevDuration) {
    setPrevDuration(durationSec);
    setRemaining(durationSec);
    setRunning(false);
  }

  React.useEffect(() => {
    if (!running) return;
    const tick = () => {
      if (deadlineRef.current === null) return;
      const next = Math.ceil((deadlineRef.current - Date.now()) / 1000);
      setRemaining(next);
      if (next <= 0) setRunning(false);
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [running]);

  const start = React.useCallback(() => {
    deadlineRef.current = Date.now() + remaining * 1000;
    setRunning(true);
  }, [remaining]);

  const pause = React.useCallback(() => {
    if (deadlineRef.current !== null && running) {
      setRemaining(Math.ceil((deadlineRef.current - Date.now()) / 1000));
    }
    setRunning(false);
  }, [running]);

  const reset = React.useCallback(() => {
    setRunning(false);
    deadlineRef.current = null;
    setRemaining(durationSec);
  }, [durationSec]);

  return { remaining, running, start, pause, reset };
}
