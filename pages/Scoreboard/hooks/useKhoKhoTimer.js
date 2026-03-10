import { useState, useEffect, useRef, useMemo, useCallback } from 'react';

export function useKhoKhoTimer(matchDurationSec, hasBatches) {
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | running | paused | ended
  const timerRef = useRef(null);

  // 🔥 PERFECT TIMER CLEANUP
  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // 🔥 START/RESUME
  const start = useCallback(() => {
    if (status === 'paused') {
      setStatus('running');
      return;
    }
    // New timer
    setTimeElapsed(0);
    setStatus('running');
  }, [status]);

  // 🔥 PAUSE
  const pause = useCallback(() => {
    if (status === 'running') {
      setStatus('paused');
    }
  }, [status]);

  // 🔥 RESET
  const reset = useCallback(() => {
    clearTimer();
    setTimeElapsed(0);
    setStatus('idle');
  }, [clearTimer]);

  // 🔥 END
  const end = useCallback(() => {
    clearTimer();
    setStatus('ended');
  }, [clearTimer]);

  // 🔥 MAIN TIMER EFFECT - PERFECT!
  useEffect(() => {
    if (status !== 'running') {
      clearTimer();
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeElapsed((prev) => {
        if (prev >= matchDurationSec - 1) {
          // 🔥 TIME UP!
          setStatus('ended');
          clearTimer();
          console.log(`⏰ TIME UP! ${matchDurationSec / 60}:00 - Press SAVE!`);
          return matchDurationSec;
        }
        return prev + 1;
      });
    }, 1000);

    // 🔥 CLEANUP
    return () => clearTimer();
  }, [status, matchDurationSec, clearTimer]);

  // 🔥 FORMAT TIME MM:SS
  const mmss = useMemo(() => {
    const minutes = Math.floor(timeElapsed / 60);
    const seconds = timeElapsed % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, [timeElapsed]);

  // 🔥 HELPERS
  const canStart = hasBatches;
  const isRunning = status === 'running';

  return {
    mmss,
    status,
    timeElapsed,
    matchDurationSec,
    canStart,
    isRunning,
    start,
    pause,
    reset,
    end,
  };
}
