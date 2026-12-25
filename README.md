# Pomodoro Timer

A clean, distraction-free Pomodoro timer built with React and Vite. Everything—tasks, daily focus stats, active timer state, and preferences—is stored locally in your browser via `localStorage`.

## Features

- **Drift-free countdown timer** with Focus, Short Break, and Long Break modes backed by target timestamps (`Date.now()`).
- **Automatic session cycling** with visual progress ring and cycle indicator dots.
- **Task management** with estimated focus sessions, active task tracking, inline editing, completion toggles, and quick cleanup.
- **Focus statistics** showing today's progress, daily goal bar, 7-day history chart, and all-time totals.
- **Built-in audio alerts** powered by the Web Audio API (Warm Chime, Desk Bell, Digital Beep) with volume control and preview—no external audio files needed.
- **Browser notifications** (optional) when a focus or break phase finishes.
- **Light & dark themes** with subtle per-mode accent colors.
- **Keyboard shortcuts**: `Space` (Start/Pause), `R` (Reset), `S` (Skip phase), `1`–`3` (Switch mode).
- **Live tab title** showing the remaining time while the timer is running.

## Getting Started

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
├── components/
│   ├── Header.jsx         # Brand header and quick action buttons
│   ├── Timer.jsx          # Circular progress ring, controls, and mode tabs
│   ├── TaskList.jsx       # Task CRUD, active task selector, estimates
│   ├── StatsModal.jsx     # Daily goal and 7-day focus chart
│   └── SettingsModal.jsx  # Durations, auto-start, notifications, audio
├── hooks/
│   ├── useLocalStorage.js # Safe JSON localStorage state hook
│   └── usePomodoro.js     # Core timer state and phase cycling logic
├── styles/
│   └── app.css            # Responsive CSS with light/dark theme tokens
├── utils/
│   ├── constants.js       # Storage keys, modes, default settings
│   ├── notifications.js   # Browser Notification API wrapper
│   ├── sound.js           # Web Audio API alert chimes
│   └── time.js            # Time formatting and date helpers
├── App.jsx
└── main.jsx
```

## License

MIT
