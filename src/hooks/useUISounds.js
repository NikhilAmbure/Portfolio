import { useRef, useCallback } from 'react';
import { getSharedAudioContext, unlockAudio } from './audioContext';

/**
 * Tactile UI Web Audio Sound Effects
 * Balanced, warm, resonant frequencies with clean tactile feedback
 */
export function useUISounds() {
  const lastHoverRef = useRef(0);
  const lastTypeRef = useRef(0);

  // Warm crystal pentatonic glass chime on hover
  const playHover = useCallback((index = 0) => {
    const nowMs = performance.now();
    if (nowMs - lastHoverRef.current < 45) return;
    lastHoverRef.current = nowMs;

    unlockAudio();
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const triggerTone = () => {
      try {
        const now = ctx.currentTime + 0.005;
        // Warm, pleasant pentatonic scale (D5 to E6)
        const scale = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51];
        const freq = scale[Math.abs(index) % scale.length];

        // Fundamental tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.01, now + 0.09);

        // Warm, well-balanced gain
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.007);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.165);

        // Warm harmonic overtone
        const harm = ctx.createOscillator();
        const harmGain = ctx.createGain();
        harm.type = 'triangle';
        harm.frequency.setValueAtTime(freq * 2, now);
        harm.frequency.exponentialRampToValueAtTime(freq * 2.015, now + 0.07);

        harmGain.gain.setValueAtTime(0.0001, now);
        harmGain.gain.linearRampToValueAtTime(0.07, now + 0.005);
        harmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

        harm.connect(harmGain);
        harmGain.connect(ctx.destination);
        harm.start(now);
        harm.stop(now + 0.115);

        // Subtle air luster
        const air = ctx.createOscillator();
        const airGain = ctx.createGain();
        air.type = 'sine';
        air.frequency.setValueAtTime(freq * 3, now);
        airGain.gain.setValueAtTime(0.0001, now);
        airGain.gain.linearRampToValueAtTime(0.025, now + 0.004);
        airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

        air.connect(airGain);
        airGain.connect(ctx.destination);
        air.start(now);
        air.stop(now + 0.085);
      } catch {}
    };

    if (ctx.state === 'running') {
      triggerTone();
    } else {
      ctx.resume().then(triggerTone).catch(() => triggerTone());
    }
  }, []);

  // Crisp physical switch snap + tactile bottom-out
  const playClick = useCallback(() => {
    unlockAudio();
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const triggerClick = () => {
      try {
        const now = ctx.currentTime + 0.005;

        // 1. Sharp micro-transient: plastic switch actuation snap
        const snapLen = Math.max(1, Math.floor(ctx.sampleRate * 0.006));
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
        snapFilter.frequency.setValueAtTime(3200, now);
        snapFilter.Q.setValueAtTime(1.5, now);

        const snapGain = ctx.createGain();
        snapGain.gain.setValueAtTime(0.30, now);
        snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.009);

        snapSrc.connect(snapFilter);
        snapFilter.connect(snapGain);
        snapGain.connect(ctx.destination);
        snapSrc.start(now);

        // 2. Mechanical bottom-out click
        const t2 = now + 0.008;
        const bodyLen = Math.max(1, Math.floor(ctx.sampleRate * 0.012));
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
        bodyFilter.frequency.setValueAtTime(1450, t2);
        bodyFilter.Q.setValueAtTime(1.6, t2);

        const bodyGain = ctx.createGain();
        bodyGain.gain.setValueAtTime(0.22, t2);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.015);

        bodySrc.connect(bodyFilter);
        bodyFilter.connect(bodyGain);
        bodyGain.connect(ctx.destination);
        bodySrc.start(t2);

        // Housing knock tone
        const knock = ctx.createOscillator();
        const knockGain = ctx.createGain();
        knock.type = 'triangle';
        knock.frequency.setValueAtTime(360, t2);
        knock.frequency.exponentialRampToValueAtTime(140, t2 + 0.016);

        knockGain.gain.setValueAtTime(0.14, t2);
        knockGain.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.018);

        knock.connect(knockGain);
        knockGain.connect(ctx.destination);
        knock.start(t2);
        knock.stop(t2 + 0.02);
      } catch {}
    };

    if (ctx.state === 'running') {
      triggerClick();
    } else {
      ctx.resume().then(triggerClick).catch(() => triggerClick());
    }
  }, []);

  // Distinct rocker switch flip for dark/light mode
  const playToggle = useCallback((turningDark) => {
    unlockAudio();
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const triggerToggle = () => {
      try {
        const now = ctx.currentTime + 0.005;
        const clickLen = Math.max(1, Math.floor(ctx.sampleRate * 0.009));
        const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
        const clickData = clickBuf.getChannelData(0);
        for (let i = 0; i < clickLen; i++) {
          clickData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / clickLen, 2.6);
        }

        const src = ctx.createBufferSource();
        src.buffer = clickBuf;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(turningDark ? 2100 : 3100, now);
        bp.Q.setValueAtTime(1.5, now);

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.26, now);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);

        const body = ctx.createOscillator();
        const bGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(turningDark ? 280 : 420, now + 0.005);
        body.frequency.exponentialRampToValueAtTime(turningDark ? 130 : 190, now + 0.022);

        bGain.gain.setValueAtTime(0.16, now + 0.005);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(ctx.destination);

        body.connect(bGain);
        bGain.connect(ctx.destination);

        src.start(now);
        body.start(now + 0.005);
        body.stop(now + 0.028);
      } catch {}
    };

    if (ctx.state === 'running') {
      triggerToggle();
    } else {
      ctx.resume().then(triggerToggle).catch(() => triggerToggle());
    }
  }, []);

  // Mechanical keystroke sound for About typewriter animation
  const playTypeKey = useCallback(() => {
    const nowMs = performance.now();
    if (nowMs - lastTypeRef.current < 38) return;
    lastTypeRef.current = nowMs;

    unlockAudio();
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const triggerKey = () => {
      try {
        const now = ctx.currentTime + 0.004;
        const jitter = 0.9 + Math.random() * 0.2;

        const bufferSize = Math.floor(ctx.sampleRate * 0.018);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.26));
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1600 * jitter, now);
        filter.Q.setValueAtTime(1.7, now);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.15, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

        // Warm keycap body
        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(260 * jitter, now);
        body.frequency.exponentialRampToValueAtTime(120, now + 0.022);
        bodyGain.gain.setValueAtTime(0.09, now);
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
  }, []);

  // Warm uplifting chord when skipping the typing animation ("boom" reveal)
  const playRevealAll = useCallback(() => {
    unlockAudio();
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const trigger = () => {
      try {
        const now = ctx.currentTime + 0.005;
        // Warm chord (C5, E5, G5, C6)
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.018);
          gain.gain.setValueAtTime(0.0001, now + i * 0.018);
          gain.gain.linearRampToValueAtTime(0.15, now + i * 0.018 + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.018 + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.018);
          osc.stop(now + i * 0.018 + 0.24);
        });
      } catch {}
    };

    if (ctx.state === 'running') {
      trigger();
    } else {
      ctx.resume().then(trigger).catch(() => trigger());
    }
  }, []);

  // Ascending glass triad on opening project/blog page
  const playPageOpen = useCallback(() => {
    unlockAudio();
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const trigger = () => {
      try {
        const now = ctx.currentTime + 0.005;
        // Ascending triad (D5, G5, B5)
        [587.33, 783.99, 987.77].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.035);
          gain.gain.setValueAtTime(0.0001, now + i * 0.035);
          gain.gain.linearRampToValueAtTime(0.16, now + i * 0.035 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.035 + 0.26);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.035);
          osc.stop(now + i * 0.035 + 0.28);
        });
      } catch {}
    };

    if (ctx.state === 'running') {
      trigger();
    } else {
      ctx.resume().then(trigger).catch(() => trigger());
    }
  }, []);

  // Soft descending tone on closing page
  const playPageClose = useCallback(() => {
    unlockAudio();
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const trigger = () => {
      try {
        const now = ctx.currentTime + 0.005;
        // Descending chime (B5, G5)
        [987.77, 783.99].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.03);
          gain.gain.setValueAtTime(0.0001, now + i * 0.03);
          gain.gain.linearRampToValueAtTime(0.14, now + i * 0.03 + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.03 + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.03);
          osc.stop(now + i * 0.03 + 0.2);
        });
      } catch {}
    };

    if (ctx.state === 'running') {
      trigger();
    } else {
      ctx.resume().then(trigger).catch(() => trigger());
    }
  }, []);

  // Soft chirp on sticker burst
  const playStickerPop = useCallback(() => {
    unlockAudio();
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const trigger = () => {
      try {
        const now = ctx.currentTime + 0.005;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(460, now);
        osc.frequency.exponentialRampToValueAtTime(1080, now + 0.065);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
      } catch {}
    };

    if (ctx.state === 'running') {
      trigger();
    } else {
      ctx.resume().then(trigger).catch(() => trigger());
    }
  }, []);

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
