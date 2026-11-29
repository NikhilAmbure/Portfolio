import React from 'react';

export function EditorialAvatar({ isDark }) {
  return (
    <div
      className={`relative w-[112px] h-[112px] rounded-full overflow-hidden select-none transition-colors duration-300 ${
        isDark
          ? 'bg-zinc-900 ring-2 ring-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.5)]'
          : 'bg-[#ececeb] ring-2 ring-black/[0.08] shadow-[0_8px_24px_rgba(0,0,0,0.08)]'
      }`}
    >
      <img
        src="/avatar.jpg"
        alt="Nikhil Ambure"
        className="w-full h-full object-cover select-none pointer-events-none"
      />
    </div>
  );
}
