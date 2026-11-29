import { useEffect, useRef, useCallback } from 'react';

/**
 * Tactile UI Web Audio Sound Effects (Hover chime, click snap, toggle, mechanical keypress)
 */
export function useUISounds() {
  const ctxRef = useRef(null);
  const lastHoverRef = useRef(0);
  const lastTypeRef = useRef(0);

  const getCtx = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume().catch(() => {});
      }
      return ctxRef.current;
    } catch {
      return null;
    }
  }, []);

  // Proactively unlock Web Audio on mount, pointer/mouse movement, scroll, or gesture
  useEffect(() => {
    const unlock = () => {
      const ctx = getCtx();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    };

    unlock();
    const events = [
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

    events.forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, unlock));
    };
  }, [getCtx]);

  // Crisp, radiant pentatonic glass chime on hover with increased volume and rich tone
  const playHover = useCallback(
    (index = 0) => {
      const nowMs = performance.now();
      if (nowMs - lastHoverRef.current < 45) return;
      lastHoverRef.current = nowMs;

      const ctx = getCtx();
      if (!ctx) return;

      const triggerTone = () => {
        try {
          const now = ctx.currentTime;
          const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
          const freq = scale[Math.abs(index) % scale.length];

          // Fundamental tone
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.012, now + 0.08);

          // Clear audible level (previously ~0.018, now 0.14)
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.145);

          // Subtle warm overtone (adds harmonic presence)
          const harm = ctx.createOscillator();
          const harmGain = ctx.createGain();
          harm.type = 'triangle';
          harm.frequency.setValueAtTime(freq * 2, now);
          harmGain.gain.setValueAtTime(0.0001, now);
          harmGain.gain.linearRampToValueAtTime(0.04, now + 0.006);
          harmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

          harm.connect(harmGain);
          harmGain.connect(ctx.destination);
          harm.start(now);
          harm.stop(now + 0.095);
        } catch {}
      };

      if (ctx.state === 'running') {
        triggerTone();
      } else {
        ctx.resume().then(triggerTone).catch(() => triggerTone());
      }
    },
    [getCtx]
  );

  // Crisp, dry physical tactile switch press (contact snap + clean bottom-out)
  const playClick = useCallback(() => {
    const ctx = getCtx();
    if (!ctx) return;

    const triggerClick = () => {
      try {
        const now = ctx.currentTime;

        // 1. Sharp micro-transient: plastic switch actuation snap (4ms)
        const snapLen = Math.max(1, Math.floor(ctx.sampleRate * 0.005));
        const snapBuf = ctx.createBuffer(1, snapLen, ctx.sampleRate);
        const snapData = snapBuf.getChannelData(0);
        for (let i = 0; i < snapLen; i++) {
          const env = Math.pow(1 - i / snapLen, 3.2);
          snapData[i] = (Math.random() * 2 - 1) * env;
        }

        const snapSrc = ctx.createBufferSource();
        snapSrc.buffer = snapBuf;

        const snapFilter = ctx.createBiquadFilter();
        snapFilter.type = 'bandpass';
        snapFilter.frequency.setValueAtTime(3400, now);
        snapFilter.Q.setValueAtTime(1.4, now);

        const snapGain = ctx.createGain();
        snapGain.gain.setValueAtTime(0.18, now);
        snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.007);

        snapSrc.connect(snapFilter);
        snapFilter.connect(snapGain);
        snapGain.connect(ctx.destination);
        snapSrc.start(now);

        // 2. Dry mechanical bottom-out click (~9ms later)
        const t2 = now + 0.009;
        const bodyLen = Math.max(1, Math.floor(ctx.sampleRate * 0.01));
        const bodyBuf = ctx.createBuffer(1, bodyLen, ctx.sampleRate);
        const bodyData = bodyBuf.getChannelData(0);
        for (let i = 0; i < bodyLen; i++) {
          const env = Math.exp(-i / (bodyLen * 0.22));
          bodyData[i] = (Math.random() * 2 - 1) * env;
        }

        const bodySrc = ctx.createBufferSource();
        bodySrc.buffer = bodyBuf;

        const bodyFilter = ctx.createBiquadFilter();
        bodyFilter.type = 'bandpass';
        bodyFilter.frequency.setValueAtTime(1250, t2);
        bodyFilter.Q.setValueAtTime(1.6, t2);

        const bodyGain = ctx.createGain();
        bodyGain.gain.setValueAtTime(0.14, t2);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.012);

        bodySrc.connect(bodyFilter);
        bodyFilter.connect(bodyGain);
        bodyGain.connect(ctx.destination);
        bodySrc.start(t2);

        // Subtle damped housing knock
        const knock = ctx.createOscillator();
        const knockGain = ctx.createGain();
        knock.type = 'triangle';
        knock.frequency.setValueAtTime(280, t2);
        knock.frequency.exponentialRampToValueAtTime(110, t2 + 0.014);

        knockGain.gain.setValueAtTime(0.08, t2);
        knockGain.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.015);

        knock.connect(knockGain);
        knockGain.connect(ctx.destination);
        knock.start(t2);
        knock.stop(t2 + 0.017);
      } catch {}
    };

    if (ctx.state === 'running') {
      triggerClick();
    } else {
      ctx.resume().then(triggerClick).catch(() => triggerClick());
    }
  }, [getCtx]);

  // Distinct rocker switch flip for dark/light mode
  const playToggle = useCallback(
    (turningDark) => {
      const ctx = getCtx();
      if (!ctx) return;

      const triggerToggle = () => {
        try {
          const now = ctx.currentTime;
          const clickLen = Math.max(1, Math.floor(ctx.sampleRate * 0.008));
          const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
          const clickData = clickBuf.getChannelData(0);
          for (let i = 0; i < clickLen; i++) {
            clickData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / clickLen, 2.8);
          }

          const src = ctx.createBufferSource();
          src.buffer = clickBuf;

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(turningDark ? 1900 : 3100, now);
          bp.Q.setValueAtTime(1.5, now);

          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.16, now);
          nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.01);

          const body = ctx.createOscillator();
          const bGain = ctx.createGain();
          body.type = 'triangle';
          body.frequency.setValueAtTime(turningDark ? 220 : 320, now + 0.006);
          body.frequency.exponentialRampToValueAtTime(turningDark ? 95 : 145, now + 0.02);

          bGain.gain.setValueAtTime(0.09, now + 0.006);
          bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

          src.connect(bp);
          bp.connect(nGain);
          nGain.connect(ctx.destination);

          body.connect(bGain);
          bGain.connect(ctx.destination);

          src.start(now);
          body.start(now + 0.006);
          body.stop(now + 0.026);
        } catch {}
      };

      if (ctx.state === 'running') {
        triggerToggle();
      } else {
        ctx.resume().then(triggerToggle).catch(() => triggerToggle());
      }
    },
    [getCtx]
  );

  // Realistic soft mechanical keystroke tick for About typing animation
  const playTypeKey = useCallback(() => {
    const nowMs = performance.now();
    if (nowMs - lastTypeRef.current < 42) return;
    lastTypeRef.current = nowMs;

    const ctx = getCtx();
    if (!ctx) return;

    const triggerKey = () => {
      try {
        const now = ctx.currentTime;
        const jitter = 0.88 + Math.random() * 0.24;

        // Short filtered noise burst for keycap thock
        const bufferSize = Math.floor(ctx.sampleRate * 0.016);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1350 * jitter, now);
        filter.Q.setValueAtTime(1.8, now);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.075, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

        // Subtle low body thump
        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(210 * jitter, now);
        body.frequency.exponentialRampToValueAtTime(95, now + 0.022);
        bodyGain.gain.setValueAtTime(0.045, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);

        body.connect(bodyGain);
        bodyGain.connect(ctx.destination);

        noise.start(now);
        body.start(now);
        body.stop(now + 0.028);
      } catch {}
    };

    if (ctx.state === 'running') {
      triggerKey();
    } else {
      ctx.resume().then(triggerKey).catch(() => triggerKey());
    }
  }, [getCtx]);

  // Crisp uplifting chord when skipping the typing animation ("boom" reveal)
  const playRevealAll = useCallback(() => {
    const ctx = getCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [329.63, 440.0, 587.33, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.018);
        gain.gain.setValueAtTime(0.0001, now + i * 0.018);
        gain.gain.linearRampToValueAtTime(0.045, now + i * 0.018 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.018 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.018);
        osc.stop(now + i * 0.018 + 0.2);
      });
    } catch {}
  }, [getCtx]);

  const playPageOpen = useCallback(() => {
    const ctx = getCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [392.0, 523.25, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.035);
        gain.gain.setValueAtTime(0.0001, now + i * 0.035);
        gain.gain.linearRampToValueAtTime(0.055, now + i * 0.035 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.035 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.035);
        osc.stop(now + i * 0.035 + 0.26);
      });
    } catch {}
  }, [getCtx]);

  const playPageClose = useCallback(() => {
    const ctx = getCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [523.25, 392.0].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.03);
        gain.gain.setValueAtTime(0.0001, now + i * 0.03);
        gain.gain.linearRampToValueAtTime(0.048, now + i * 0.03 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.03 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.03);
        osc.stop(now + i * 0.03 + 0.18);
      });
    } catch {}
  }, [getCtx]);

  const playStickerPop = useCallback(() => {
    const ctx = getCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch {}
  }, [getCtx]);

  return {
    playHover,
    playClick,
    playToggle,
    playTypeKey,
    playRevealAll,
    playPageOpen,
    playPageClose,
    playStickerPop,
  };
}
