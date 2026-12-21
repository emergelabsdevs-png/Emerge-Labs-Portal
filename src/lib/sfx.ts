export type SfxKind = 'click' | 'success' | 'error' | 'notify';

const STORAGE_KEY = 'emerge_sfx';
let audioCtx: AudioContext | null = null;

export function isSfxEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSfxEnabled(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // ignore
  }
}

export function playSfx(kind: SfxKind, enabled: boolean): void {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    const tones: Record<SfxKind, [number, number][]> = {
      click: [[520, 0]],
      success: [[660, 0], [880, 0.09]],
      error: [[220, 0], [165, 0.1]],
      notify: [[587, 0], [880, 0.08]],
    };
    const notes = tones[kind] || [];
    for (const [freq, delay] of notes) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = audioCtx.currentTime + delay;
      osc.type = kind === 'error' ? 'sawtooth' : 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.045, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.15);
    }
  } catch {
    // audio not available
  }
}
