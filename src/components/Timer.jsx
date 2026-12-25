import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { MODES, MODE_ORDER } from '../utils/constants';
import { formatTime } from '../utils/time';

const RING_SIZE = 280;
const STROKE_WIDTH = 10;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function Timer({
  mode,
  secondsLeft,
  progress,
  isRunning,
  sessionCount,
  longBreakInterval,
  activeTask,
  onSwitchMode,
  onToggle,
  onReset,
  onSkip,
}) {
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const completedInCycle = sessionCount % longBreakInterval;

  return (
    <section className="timer-card" aria-label="Pomodoro timer">
      <div className="mode-tabs" role="tablist" aria-label="Timer modes">
        {MODE_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            className={`mode-tab ${mode === id ? 'active' : ''}`}
            onClick={() => onSwitchMode(id)}
          >
            {MODES[id].label}
          </button>
        ))}
      </div>

      <div className="ring-wrapper">
        <svg
          className="progress-ring"
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          aria-hidden="true"
        >
          <circle
            className="ring-track"
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE_WIDTH}
          />
          <circle
            className="ring-progress"
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>

        <div className="ring-center">
          <div className="time-display" aria-live="off">
            {formatTime(secondsLeft)}
          </div>
          <p className="session-label">
            {mode === 'focus'
              ? `Session ${completedInCycle + 1} of ${longBreakInterval}`
              : mode === 'shortBreak'
                ? 'Take a quick breather'
                : 'Step away and recharge'}
          </p>
        </div>
      </div>

      <div className="cycle-dots" aria-label={`${completedInCycle} of ${longBreakInterval} sessions completed before long break`}>
        {Array.from({ length: longBreakInterval }).map((_, index) => (
          <span
            key={index}
            className={`cycle-dot ${index < completedInCycle ? 'filled' : ''}`}
          />
        ))}
      </div>

      <div className="timer-controls">
        <button
          type="button"
          className="ctrl-btn secondary"
          onClick={onReset}
          title="Reset timer (R)"
          aria-label="Reset timer"
        >
          <RotateCcw size={20} />
        </button>

        <button
          type="button"
          className="ctrl-btn primary"
          onClick={onToggle}
          title={isRunning ? 'Pause timer (Space)' : 'Start timer (Space)'}
        >
          {isRunning ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
          <span>{isRunning ? 'Pause' : 'Start'}</span>
        </button>

        <button
          type="button"
          className="ctrl-btn secondary"
          onClick={onSkip}
          title="Skip to next phase (S)"
          aria-label="Skip to next phase"
        >
          <SkipForward size={20} />
        </button>
      </div>

      <div className="active-task-banner">
        {activeTask ? (
          <>
            <span className="active-task-label">Focusing on:</span>
            <span className="active-task-title">{activeTask.title}</span>
          </>
        ) : (
          <span className="active-task-empty">Select a task below to track sessions</span>
        )}
      </div>

      <p className="shortcuts-hint">
        <kbd>Space</kbd> Start/Pause · <kbd>R</kbd> Reset · <kbd>S</kbd> Skip · <kbd>1</kbd>–<kbd>3</kbd> Modes
      </p>
    </section>
  );
}
