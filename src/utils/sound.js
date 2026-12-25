let audioCtx = null;

function getAudioContext() {
  if (!audioCtx && typeof window !== 'undefined') {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(ctx, frequency, startOffset, duration, gainPeak, type = 'sine') {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, gainPeak), now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playAlertSound(soundType = 'chime', volume = 0.6) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const level = Math.min(1, Math.max(0, volume)) * 0.35;
  if (level <= 0) return;

  if (soundType === 'bell') {
    playTone(ctx, 880, 0, 1.1, level, 'sine');
    playTone(ctx, 1760, 0, 0.55, level * 0.3, 'triangle');
    playTone(ctx, 880, 0.6, 1.2, level * 0.7, 'sine');
    return;
  }

  if (soundType === 'digital') {
    playTone(ctx, 740, 0, 0.14, level * 0.8, 'square');
    playTone(ctx, 740, 0.2, 0.14, level * 0.8, 'square');
    playTone(ctx, 987.77, 0.4, 0.28, level * 0.8, 'square');
    return;
  }

  // Default: warm two-note chime
  playTone(ctx, 523.25, 0, 0.7, level, 'sine');
  playTone(ctx, 659.25, 0.18, 0.85, level * 0.9, 'sine');
  playTone(ctx, 783.99, 0.36, 1.1, level * 0.75, 'sine');
}
