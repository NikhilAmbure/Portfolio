/**
 * Unified Shared Web Audio Context Singleton
 * Solves autoplay policy across browsers by sharing one unlocked AudioContext instance
 * for both UI sound effects and ambient generative audio.
 */

let sharedAudioCtx = null;

export function getSharedAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }

  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }

  return sharedAudioCtx;
}

/**
 * Proactively unlocks the Web Audio pipeline on first interaction.
 * Uses a silent single-sample buffer to satisfy strict browser autoplay policies.
 */
export function unlockAudio() {
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {}
    ctx.resume().catch(() => {});
  }
}

// Global capture-phase listeners on window to unlock immediately on the first gesture/pointer
if (typeof window !== 'undefined') {
  const unlockEvents = [
    'pointerdown',
    'mousedown',
    'mouseup',
    'touchstart',
    'touchend',
    'keydown',
    'pointermove',
    'mousemove',
    'mouseover',
    'mouseenter',
    'wheel',
    'focus',
  ];

  const handleUnlock = () => {
    unlockAudio();
    if (sharedAudioCtx && sharedAudioCtx.state === 'running') {
      unlockEvents.forEach((ev) => window.removeEventListener(ev, handleUnlock, true));
    }
  };

  unlockEvents.forEach((ev) => {
    window.addEventListener(ev, handleUnlock, { capture: true, passive: true });
  });

  // Attempt immediate unlock on script load
  try {
    unlockAudio();
  } catch {}
}
