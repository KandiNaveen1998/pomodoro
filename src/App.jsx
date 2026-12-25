import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Timer } from './components/Timer';
import { TaskList } from './components/TaskList';
import { StatsModal } from './components/StatsModal';
import { SettingsModal } from './components/SettingsModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePomodoro } from './hooks/usePomodoro';
import { DEFAULT_SETTINGS, MODES, STORAGE_KEYS } from './utils/constants';
import { playAlertSound } from './utils/sound';
import { showBrowserNotification } from './utils/notifications';
import { formatSecondsCompact, getTodayKey } from './utils/time';

export default function App() {
  const [settings, setSettings] = useLocalStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEYS.tasks, []);
  const [activeTaskId, setActiveTaskId] = useLocalStorage(STORAGE_KEYS.activeTaskId, null);
  const [history, setHistory] = useLocalStorage(STORAGE_KEYS.history, {});

  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handlePhaseComplete = useCallback(
    (finishedMode, nextMode, focusMinutes) => {
      if (settings.soundEnabled) {
        playAlertSound(settings.soundType, settings.soundVolume);
      }

      if (settings.notificationsEnabled) {
        const message =
          finishedMode === 'focus'
            ? `Nice work! Time for a ${MODES[nextMode].label.toLowerCase()}.`
            : 'Break is over. Ready to focus?';
        showBrowserNotification('Pomodoro Timer', message);
      }

      if (finishedMode === 'focus') {
        const today = getTodayKey();
        setHistory((prev) => {
          const entry = prev[today] || { sessions: 0, minutes: 0 };
          return {
            ...prev,
            [today]: {
              sessions: entry.sessions + 1,
              minutes: entry.minutes + Number(focusMinutes),
            },
          };
        });

        if (activeTaskId) {
          setTasks((prev) =>
            prev.map((task) =>
              task.id === activeTaskId
                ? { ...task, completedPomodoros: task.completedPomodoros + 1 }
                : task
            )
          );
        }
      }
    },
    [
      settings.soundEnabled,
      settings.soundType,
      settings.soundVolume,
      settings.notificationsEnabled,
      activeTaskId,
      setHistory,
      setTasks,
    ]
  );

  const timer = usePomodoro(settings, handlePhaseComplete);

  // Sync theme and active mode accent to root element
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.mode = timer.mode;
  }, [settings.theme, timer.mode]);

  // Global keyboard shortcuts (ignored while typing or when a modal is open)
  useEffect(() => {
    function handleKeyDown(e) {
      if (isStatsOpen || isSettingsOpen) {
        if (e.key === 'Escape') {
          setIsStatsOpen(false);
          setIsSettingsOpen(false);
        }
        return;
      }

      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        timer.toggleTimer();
      } else if (e.key.toLowerCase() === 'r') {
        timer.resetTimer();
      } else if (e.key.toLowerCase() === 's') {
        timer.skipPhase();
      } else if (e.key === '1') {
        timer.switchMode('focus');
      } else if (e.key === '2') {
        timer.switchMode('shortBreak');
      } else if (e.key === '3') {
        timer.switchMode('longBreak');
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStatsOpen, isSettingsOpen, timer]);

  function handleAddTask(title, estimate) {
    const newTask = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title,
      estimate,
      completedPomodoros: 0,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
    if (!activeTaskId) {
      setActiveTaskId(newTask.id);
    }
  }

  function handleToggleTask(id) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
    if (activeTaskId === id) {
      setActiveTaskId(null);
    }
  }

  function handleUpdateTask(id, updates) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...updates } : task)));
  }

  function handleDeleteTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    if (activeTaskId === id) {
      setActiveTaskId(null);
    }
  }

  function handleClearCompleted() {
    setTasks((prev) => prev.filter((task) => !task.completed));
  }

  function handleToggleTheme() {
    setSettings((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }

  const activeTask = tasks.find((t) => t.id === activeTaskId && !t.completed) || null;
  const todayStats = history[getTodayKey()] || { sessions: 0, minutes: 0 };
  const elapsedFocusSeconds =
    timer.mode === 'focus' ? Math.max(0, timer.totalSeconds - timer.secondsLeft) : 0;
  const liveTodaySeconds = todayStats.minutes * 60 + elapsedFocusSeconds;

  return (
    <div className="app-shell">
      <Header
        theme={settings.theme}
        onToggleTheme={handleToggleTheme}
        onOpenStats={() => setIsStatsOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="app-main">
        <Timer
          mode={timer.mode}
          secondsLeft={timer.secondsLeft}
          progress={timer.progress}
          isRunning={timer.isRunning}
          sessionCount={timer.sessionCount}
          longBreakInterval={settings.longBreakInterval}
          activeTask={activeTask}
          onSwitchMode={timer.switchMode}
          onToggle={timer.toggleTimer}
          onReset={timer.resetTimer}
          onSkip={timer.skipPhase}
        />

        <div className="daily-strip" aria-label="Today's progress">
          <span>
            Today: <strong>{todayStats.sessions}</strong> / {settings.dailyGoal} sessions
          </span>
          <span className="dot-sep" aria-hidden="true">·</span>
          <span>
            <strong>{formatSecondsCompact(liveTodaySeconds)}</strong> focused
          </span>
        </div>

        <TaskList
          tasks={tasks}
          activeTaskId={activeTaskId}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onSelectTask={setActiveTaskId}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          onClearCompleted={handleClearCompleted}
        />
      </main>

      <footer className="app-footer">
        All tasks, stats, and preferences are saved locally in your browser.
      </footer>

      <StatsModal
        isOpen={isStatsOpen}
        history={history}
        dailyGoal={settings.dailyGoal}
        elapsedFocusSeconds={elapsedFocusSeconds}
        isFocusRunning={timer.mode === 'focus' && timer.isRunning}
        onClose={() => setIsStatsOpen(false)}
        onResetHistory={() => setHistory({})}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onChange={setSettings}
        onClose={() => setIsSettingsOpen(false)}
        onResetDefaults={() => setSettings({ ...DEFAULT_SETTINGS, theme: settings.theme })}
      />
    </div>
  );
}
