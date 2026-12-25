import { useEffect, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { playAlertSound } from '../utils/sound';
import { isNotificationSupported, requestNotificationPermission } from '../utils/notifications';

function NumberField({ label, value, min, max, onCommit }) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  function handleChange(e) {
    const raw = e.target.value;
    setDraft(raw);
    if (raw === '') return;
    const parsed = Number(raw);
    if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
      onCommit(Math.round(parsed));
    }
  }

  function handleBlur() {
    const parsed = Number(draft);
    const clamped = Number.isNaN(parsed) || draft.trim() === ''
      ? value
      : Math.min(max, Math.max(min, Math.round(parsed)));
    setDraft(String(clamped));
    onCommit(clamped);
  }

  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        value={draft}
        onChange={handleChange}
        onBlur={handleBlur}
      />
    </label>
  );
}

export function SettingsModal({ isOpen, settings, onChange, onClose, onResetDefaults }) {
  if (!isOpen) return null;

  function updateField(key, nextValue) {
    onChange({ ...settings, [key]: nextValue });
  }

  async function handleNotificationToggle(checked) {
    if (checked && isNotificationSupported()) {
      const permission = await requestNotificationPermission();
      onChange({ ...settings, notificationsEnabled: permission === 'granted' });
      return;
    }
    onChange({ ...settings, notificationsEnabled: false });
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="settings-title">Settings</h2>
          <button type="button" className="mini-btn" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="settings-section">
          <h3>Timer durations (minutes)</h3>
          <div className="duration-grid">
            <NumberField
              label="Focus"
              value={settings.focusMinutes}
              min={1}
              max={120}
              onCommit={(val) => updateField('focusMinutes', val)}
            />
            <NumberField
              label="Short break"
              value={settings.shortBreakMinutes}
              min={1}
              max={60}
              onCommit={(val) => updateField('shortBreakMinutes', val)}
            />
            <NumberField
              label="Long break"
              value={settings.longBreakMinutes}
              min={1}
              max={90}
              onCommit={(val) => updateField('longBreakMinutes', val)}
            />
          </div>

          <div className="duration-grid two-col">
            <NumberField
              label="Long break interval"
              value={settings.longBreakInterval}
              min={2}
              max={12}
              onCommit={(val) => updateField('longBreakInterval', val)}
            />
            <NumberField
              label="Daily goal (sessions)"
              value={settings.dailyGoal}
              min={1}
              max={24}
              onCommit={(val) => updateField('dailyGoal', val)}
            />
          </div>
        </div>

        <div className="settings-section">
          <h3>Behavior</h3>
          <label className="toggle-row">
            <span>Auto-start breaks</span>
            <input
              type="checkbox"
              checked={settings.autoStartBreaks}
              onChange={(e) => onChange({ ...settings, autoStartBreaks: e.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>Auto-start focus sessions</span>
            <input
              type="checkbox"
              checked={settings.autoStartFocus}
              onChange={(e) => onChange({ ...settings, autoStartFocus: e.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>Browser notifications</span>
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              disabled={!isNotificationSupported()}
              onChange={(e) => handleNotificationToggle(e.target.checked)}
            />
          </label>
        </div>

        <div className="settings-section">
          <h3>Sound</h3>
          <label className="toggle-row">
            <span>Play alert when timer ends</span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onChange({ ...settings, soundEnabled: e.target.checked })}
            />
          </label>

          <div className="sound-controls">
            <select
              value={settings.soundType}
              onChange={(e) => onChange({ ...settings, soundType: e.target.value })}
              aria-label="Alert sound"
            >
              <option value="chime">Warm Chime</option>
              <option value="bell">Desk Bell</option>
              <option value="digital">Digital Beep</option>
            </select>

            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.soundVolume}
              onChange={(e) => onChange({ ...settings, soundVolume: Number(e.target.value) })}
              aria-label="Alert volume"
            />

            <button
              type="button"
              className="test-sound-btn"
              onClick={() => playAlertSound(settings.soundType, settings.soundVolume)}
            >
              <Volume2 size={15} />
              <span>Test</span>
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="text-btn" onClick={onResetDefaults}>
            Reset defaults
          </button>
          <button type="button" className="add-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
