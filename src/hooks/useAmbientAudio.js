import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Generative Ambient Sound Hook (Warm Cmaj9 ambient drone with filter sweep)
 */
export function useAmbientAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef(null);
  const gainRef = useRef(null);
  const nodesRef = useRef([]);

  const stopAudio = useCallback(() => {
    try {
      if (gainRef.current && ctxRef.current) {
        const now = ctxRef.current.currentTime;
        gainRef.current.gain.cancelScheduledValues(now);
        gainRef.current.gain.setTargetAtTime(0.0001, now, 0.25);
      }
      setTimeout(() => {
        nodesRef.current.forEach((n) => {
          try {
            n.stop?.();
            n.disconnect?.();
          } catch {}
        });
        nodesRef.current = [];
      }, 650);
    } catch {}
    setIsPlaying(false);
  }, []);

  const toggleAudio = useCallback(() => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.045, ctx.currentTime, 0.8);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, ctx.currentTime);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Warm Cmaj9 ambient drone
      const freqs = [130.81, 196.0, 246.94, 293.66];
      const createdNodes = [];

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.detune.setValueAtTime((idx - 1.5) * 4, ctx.currentTime);
        oscGain.gain.setValueAtTime(idx === 0 ? 0.35 : 0.22, ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        createdNodes.push(osc, oscGain);
      });

      createdNodes.push(filter, masterGain);
      nodesRef.current = createdNodes;
      gainRef.current = masterGain;
      setIsPlaying(true);
    } catch {}
  }, [isPlaying, stopAudio]);

  useEffect(() => () => stopAudio(), [stopAudio]);

  return { isPlaying, toggleAudio };
}
