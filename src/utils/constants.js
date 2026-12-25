export const STORAGE_KEYS = {
  settings: 'pomodoro.settings',
  tasks: 'pomodoro.tasks',
  activeTaskId: 'pomodoro.activeTaskId',
  history: 'pomodoro.history',
  timerState: 'pomodoro.timerState',
};

export const MODES = {
  focus: {
    id: 'focus',
    label: 'Focus',
    settingKey: 'focusMinutes',
  },
  shortBreak: {
    id: 'shortBreak',
    label: 'Short Break',
    settingKey: 'shortBreakMinutes',
  },
  longBreak: {
    id: 'longBreak',
    label: 'Long Break',
    settingKey: 'longBreakMinutes',
  },
};

export const MODE_ORDER = ['focus', 'shortBreak', 'longBreak'];

export const DEFAULT_SETTINGS = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  dailyGoal: 8,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: true,
  soundVolume: 0.6,
  soundType: 'chime',
  notificationsEnabled: false,
  theme: 'light',
};
