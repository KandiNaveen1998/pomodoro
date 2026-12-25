import { X } from 'lucide-react';
import { formatMinutes, formatSecondsCompact, formatTime, getLast7Days, getTodayKey } from '../utils/time';

export function StatsModal({
  isOpen,
  history,
  dailyGoal,
  elapsedFocusSeconds = 0,
  isFocusRunning = false,
  onClose,
  onResetHistory,
}) {
  if (!isOpen) return null;

  const todayKey = getTodayKey();
  const todayStats = history[todayKey] || { sessions: 0, minutes: 0 };
  const days = getLast7Days();

  const liveTodaySeconds = todayStats.minutes * 60 + elapsedFocusSeconds;
  const weekData = days.map((day) => ({
    ...day,
    sessions: history[day.key]?.sessions || 0,
    minutes: history[day.key]?.minutes || 0,
  }));

  const maxSessions = Math.max(dailyGoal, ...weekData.map((d) => d.sessions), 4);
  const weekSessions = weekData.reduce((sum, d) => sum + d.sessions, 0);
  const weekMinutes = weekData.reduce((sum, d) => sum + d.minutes, 0) + Math.floor(elapsedFocusSeconds / 60);

  const allEntries = Object.values(history);
  const totalSessions = allEntries.reduce((sum, d) => sum + (d?.sessions || 0), 0);
  const totalSeconds = allEntries.reduce((sum, d) => sum + (d?.minutes || 0) * 60, 0) + elapsedFocusSeconds;
  const goalProgress = Math.min(100, Math.round((todayStats.sessions / Math.max(1, dailyGoal)) * 100));

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="stats-title">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="stats-title">Focus Statistics</h2>
          <button type="button" className="mini-btn" onClick={onClose} aria-label="Close statistics">
            <X size={18} />
          </button>
        </div>

        {elapsedFocusSeconds > 0 && (
          <div className="live-session-banner">
            <span className={`live-dot ${isFocusRunning ? 'pulsing' : ''}`} aria-hidden="true" />
            <span>
              {isFocusRunning ? 'Session in progress' : 'Session paused'} ·{' '}
              <strong>{formatTime(elapsedFocusSeconds)}</strong> elapsed
            </span>
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-box">
            <span className="stat-value">{todayStats.sessions}</span>
            <span className="stat-label">Completed today</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{formatSecondsCompact(liveTodaySeconds)}</span>
            <span className="stat-label">Focused today</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{totalSessions}</span>
            <span className="stat-label">All-time sessions</span>
          </div>
        </div>

        <div className="goal-card">
          <div className="goal-header">
            <span>Daily goal</span>
            <span>
              {todayStats.sessions} / {dailyGoal} sessions ({goalProgress}%)
            </span>
          </div>
          <div className="goal-track">
            <div className="goal-fill" style={{ width: `${goalProgress}%` }} />
          </div>
        </div>

        <div className="chart-section">
          <div className="chart-header">
            <h3>Last 7 days</h3>
            <span className="chart-meta">
              {weekSessions} sessions · {formatMinutes(weekMinutes)}
            </span>
          </div>

          <div className="bar-chart" role="img" aria-label="Bar chart of focus sessions over the last 7 days">
            {weekData.map((day) => {
              const heightPct = day.sessions > 0 ? Math.max(8, (day.sessions / maxSessions) * 100) : 0;
              return (
                <div key={day.key} className="bar-col" title={`${day.dateLabel}: ${day.sessions} sessions (${formatMinutes(day.minutes)})`}>
                  <span className="bar-count">{day.sessions > 0 ? day.sessions : ''}</span>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${day.isToday ? 'today' : ''}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className={`bar-day ${day.isToday ? 'today' : ''}`}>{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <span className="footer-note">Total focused: {formatSecondsCompact(totalSeconds)}</span>
          {totalSessions > 0 && (
            <button type="button" className="text-btn danger" onClick={onResetHistory}>
              Reset history
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
