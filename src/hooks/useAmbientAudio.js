import { useState, useEffect, useRef, useCallback } from 'react';
import { unlockAudio } from './audioContext';

const AUDIO_SRC = '/audio/ambient.mp3';

/**
 * Ambient Audio Player Hook
 * Plays "Background Music For Stress Relief" with smooth fade-in/fade-out
 */
export function useAmbientAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const fadeIntervalRef = useRef(null);

  // Initialize and preload audio element
  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;

    return () => {
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
      audio.pause();
      audio.src = '';
    };
  }, []);

  const clearFade = () => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  };

  const fadeIn = (targetVol = 0.48, durationMs = 450) => {
    const audio = audioRef.current;
    if (!audio) return;
    clearFade();

    const steps = 18;
    const stepTime = durationMs / steps;
    const volIncrement = targetVol / steps;
    audio.volume = 0;

    fadeIntervalRef.current = setInterval(() => {
      if (!audioRef.current) return clearFade();
      const nextVol = Math.min(targetVol, audio.volume + volIncrement);
      audio.volume = nextVol;
      if (nextVol >= targetVol) {
        clearFade();
      }
    }, stepTime);
  };

  const fadeOut = (durationMs = 350, onComplete) => {
    const audio = audioRef.current;
    if (!audio) {
      onComplete?.();
      return;
    }
    clearFade();

    const startVol = audio.volume;
    const steps = 14;
    const stepTime = durationMs / steps;
    const volDecrement = startVol / steps;

    fadeIntervalRef.current = setInterval(() => {
      if (!audioRef.current) {
        clearFade();
        onComplete?.();
        return;
      }
      const nextVol = Math.max(0, audio.volume - volDecrement);
      audio.volume = nextVol;
      if (nextVol <= 0) {
        clearFade();
        audio.pause();
        onComplete?.();
      }
    }, stepTime);
  };

  const stopAudio = useCallback(() => {
    fadeOut(300, () => {
      setIsPlaying(false);
    });
  }, []);

  const toggleAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    unlockAudio();

    if (isPlaying) {
      fadeOut(300, () => {
        setIsPlaying(false);
      });
    } else {
      audio
        .play()
        .then(() => {
          fadeIn(0.48, 500);
          setIsPlaying(true);
        })
        .catch(() => {
          // Retry on user interaction
          setIsPlaying(false);
        });
    }
  }, [isPlaying]);

  return { isPlaying, toggleAudio, stopAudio };
}
