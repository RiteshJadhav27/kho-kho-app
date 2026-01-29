import { useState, useEffect, useRef, useMemo, useCallback } from 'react';

const MATCH_DURATION_SEC = 9 * 60;

export function useKhoKhoTimer() {
  const [timeLeft, setTimeLeft] = useState(0);
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'ended'>('idle');
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const fullDurationRef = useRef(MATCH_DURATION_SEC);

  // START - Always from FULL 9:00
  const start = useCallback(() => {
    setTimeLeft(MATCH_DURATION_SEC);
    setStatus('running');
  }, []);

  // PAUSE - Save current time
  const pause = useCallback(() => {
    if (status === 'running') {
      setStatus('paused');
    }
  }, [status]);

  // RESET - Back to 00:00 + idle
  const reset = useCallback(() => {
    setTimeLeft(0);
    setStatus('idle');
    fullDurationRef.current = MATCH_DURATION_SEC;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // END - Force 00:00 + ended
  const end = useCallback(() => {
    setTimeLeft(0);
    setStatus('ended');

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Timer countdown logic
  useEffect(() => {
    if (status !== 'running') {
      // Stop timer if not running
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    // Start countdown
    timerRef.current = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          setStatus('ended');
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    // Cleanup interval
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [status]);

  // Format MM:SS
  const mmss = useMemo(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, [timeLeft]);

  return {
    mmss,
    timeLeft,
    status,
    start,
    pause,
    reset,
    end,
    isRunning: status === 'running',
  };
}
