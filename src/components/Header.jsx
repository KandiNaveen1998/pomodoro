import { BarChart2, Moon, Settings, Sun, Timer } from 'lucide-react';

export function Header({ theme, onToggleTheme, onOpenStats, onOpenSettings }) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-icon" aria-hidden="true">
          <Timer size={20} strokeWidth={2.2} />
        </span>
        <span className="brand-name">Pomodoro</span>
      </div>

      <nav className="header-actions" aria-label="App actions">
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenStats}
          title="Statistics"
          aria-label="Open statistics"
        >
          <BarChart2 size={18} />
          <span className="btn-label">Stats</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          title="Settings"
          aria-label="Open settings"
        >
          <Settings size={18} />
          <span className="btn-label">Settings</span>
        </button>
      </nav>
    </header>
  );
}
