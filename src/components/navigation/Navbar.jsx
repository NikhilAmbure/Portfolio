import React from 'react';
import { SunIcon, MoonIcon, PlayIcon, PauseIcon } from '../common/Icons';

export function Navbar({ isDark, setIsDark, isPlaying, toggleAudio, activeTab, view, onViewToggle, sounds }) {
  return (
    <header className="fixed top-9 sm:top-10 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center">
      <nav
        aria-label="Top navigation"
        className={`rounded-full backdrop-blur-md px-4 py-2 flex items-center gap-3.5 transition-colors duration-300 ${
          isDark
            ? 'bg-zinc-900/80 border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.35)]'
            : 'bg-white/75 border border-black/[0.08] shadow-[0_2px_12px_rgba(0,0,0,0.03)]'
        }`}
      >
        {/* 1. Theme Toggle */}
        <button
          type="button"
          onMouseEnter={() => sounds?.playHover?.(0)}
          onClick={() => {
            sounds?.playToggle?.(!isDark);
            setIsDark((prev) => !prev);
          }}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className={`p-0.5 rounded-full transition cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400 ${
            isDark
              ? 'text-zinc-400 hover:text-zinc-100'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          {isDark ? <MoonIcon className="w-3.5 h-3.5" /> : <SunIcon className="w-3.5 h-3.5" />}
        </button>

        <span
          className={`h-3.5 w-px ${
            isDark ? 'bg-zinc-700' : 'bg-neutral-300/90'
          }`}
        />

        {/* 2. Ambient Audio Toggle */}
        <button
          type="button"
          onMouseEnter={() => sounds?.playHover?.(2)}
          onClick={() => {
            sounds?.playClick?.();
            toggleAudio();
          }}
          aria-label={isPlaying ? 'Pause ambient sound' : 'Play ambient sound'}
          className={`relative p-0.5 rounded-full transition cursor-pointer flex items-center justify-center focus:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400 ${
            isPlaying
              ? isDark
                ? 'text-zinc-100'
                : 'text-neutral-900'
              : isDark
              ? 'text-zinc-400 hover:text-zinc-100'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          {isPlaying ? (
            <span className="relative flex items-center justify-center">
              <PauseIcon className="w-3 h-3" />
              <span
                className={`absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full animate-pulse ${
                  isDark ? 'bg-emerald-400' : 'bg-emerald-500'
                }`}
              />
            </span>
          ) : (
            <PlayIcon className="w-3 h-3 ml-0.5" />
          )}
        </button>

        <span
          className={`h-3.5 w-px ${
            isDark ? 'bg-zinc-700' : 'bg-neutral-300/90'
          }`}
        />

        {/* 3. View Switcher (about / back) */}
        <button
          type="button"
          onMouseEnter={() => sounds?.playHover?.(4)}
          onClick={onViewToggle}
          className={`text-[13px] font-normal tracking-[-0.01em] px-0.5 transition cursor-pointer ${
            isDark
              ? 'text-zinc-300 hover:text-white'
              : 'text-neutral-700 hover:text-neutral-950'
          }`}
        >
          {activeTab ? 'back' : view === 'home' ? 'about' : 'back'}
        </button>
      </nav>
    </header>
  );
}
