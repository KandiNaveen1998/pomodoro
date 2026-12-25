import { useState, useEffect, useRef, useCallback } from 'react';
import { MODES, STORAGE_KEYS } from '../utils/constants';
import { formatTime } from '../utils/time';

function getDurationSeconds(mode, settings) {
  const key = MODES[mode].settingKey;
  return Math.max(1, Number(settings[key]) || 1) * 60;
}

function readSavedTimer() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.timerState);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function usePomodoro(settings, onPhaseComplete) {
  const [mode, setMode] = useState(() => {
    const saved = readSavedTimer();
    return saved && MODES[saved.mode] ? saved.mode : 'focus';
  });

  const [sessionCount, setSessionCount] = useState(() => {
    const saved = readSavedTimer();
    return typeof saved?.sessionCount === 'number' ? saved.sessionCount : 0;
  });

  const [secondsLeft, setSecondsLeft] = useState(() => {
    const saved = readSavedTimer();
    const initialMode = saved && MODES[saved.mode] ? saved.mode : 'focus';
    if (saved && typeof saved.secondsLeft === 'number' && saved.secondsLeft > 0) {
      return saved.secondsLeft;
    }
    return getDurationSeconds(initialMode, settings);
  });

  const [isRunning, setIsRunning] = useState(false);

  // Track target timestamp so browser tab throttling doesn't make the timer drift
  const endTimeRef = useRef(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onPhaseComplete);
  onCompleteRef.current = onPhaseComplete;

  const totalSeconds = getDurationSeconds(mode, settings);

  // Keep localStorage in sync with the current mode and remaining time
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.timerState,
        JSON.stringify({ mode, secondsLeft, sessionCount })
      );
    } catch {
      // Ignore storage errors
    }
  }, [mode, secondsLeft, sessionCount]);

  // Reset countdown if the user changes duration while timer is idle and untouched
  const prevSettingsRef = useRef({
    focusMinutes: settings.focusMinutes,
    shortBreakMinutes: settings.shortBreakMinutes,
    longBreakMinutes: settings.longBreakMinutes,
  });

  useEffect(() => {
    const prev = prevSettingsRef.current;
    const key = MODES[mode].settingKey;
    if (!isRunning && prev[key] !== settings[key]) {
      setSecondsLeft(getDurationSeconds(mode, settings));
    }
    prevSettingsRef.current = {
      focusMinutes: settings.focusMinutes,
      shortBreakMinutes: settings.shortBreakMinutes,
      longBreakMinutes: settings.longBreakMinutes,
    };
  }, [settings.focusMinutes, settings.shortBreakMinutes, settings.longBreakMinutes, mode, isRunning, settings]);

  const advancePhase = useCallback(
    (completedNaturally) => {
      let nextMode = 'focus';
      let nextSessionCount = sessionCount;

      if (mode === 'focus') {
        if (completedNaturally) {
          nextSessionCount = sessionCount + 1;
          setSessionCount(nextSessionCount);
        }
        const cycleCount = completedNaturally ? nextSessionCount : sessionCount + 1;
        const interval = Math.max(1, Number(settings.longBreakInterval) || 4);
        nextMode = cycleCount % interval === 0 ? 'longBreak' : 'shortBreak';
      } else {
        nextMode = 'focus';
      }

      const shouldAutoStart =
        completedNaturally &&
        (nextMode === 'focus' ? settings.autoStartFocus : settings.autoStartBreaks);

      const nextDuration = getDurationSeconds(nextMode, settings);
      setMode(nextMode);
      setSecondsLeft(nextDuration);
      completedRef.current = false;

      if (shouldAutoStart) {
        endTimeRef.current = Date.now() + nextDuration * 1000;
        setIsRunning(true);
      } else {
        endTimeRef.current = null;
        setIsRunning(false);
      }

      if (completedNaturally && onCompleteRef.current) {
        onCompleteRef.current(mode, nextMode, settings.focusMinutes);
      }
    },
    [mode, sessionCount, settings]
  );

  useEffect(() => {
    if (!isRunning) return undefined;

    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining === 0 && !completedRef.current) {
        completedRef.current = true;
        advancePhase(true);
      }
    };

    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [isRunning, advancePhase]);

  // Update browser tab title while running
  useEffect(() => {
    if (isRunning) {
      document.title = `${formatTime(secondsLeft)} — ${MODES[mode].label} | Pomodoro`;
    } else {
      document.title = `Pomodoro — ${MODES[mode].label}`;
    }
  }, [isRunning, secondsLeft, mode]);

  const toggleTimer = useCallback(() => {
    setIsRunning((prev) => {
      if (prev) {
        endTimeRef.current = null;
        return false;
      }
      completedRef.current = false;
      endTimeRef.current = Date.now() + secondsLeft * 1000;
      return true;
    });
  }, [secondsLeft]);

  const resetTimer = useCallback(() => {
    endTimeRef.current = null;
    completedRef.current = false;
    setIsRunning(false);
    setSecondsLeft(getDurationSeconds(mode, settings));
  }, [mode, settings]);

  const switchMode = useCallback(
    (nextMode) => {
      if (!MODES[nextMode]) return;
      endTimeRef.current = null;
      completedRef.current = false;
      setIsRunning(false);
      setMode(nextMode);
      setSecondsLeft(getDurationSeconds(nextMode, settings));
    },
    [settings]
  );

  const skipPhase = useCallback(() => {
    advancePhase(false);
  }, [advancePhase]);

  const progress = totalSeconds > 0 ? Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds)) : 0;

  return {
    mode,
    secondsLeft,
    totalSeconds,
    progress,
    isRunning,
    sessionCount,
    toggleTimer,
    resetTimer,
    switchMode,
    skipPhase,
  };
}
