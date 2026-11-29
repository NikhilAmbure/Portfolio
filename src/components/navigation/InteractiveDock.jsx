import React, { useState } from 'react';
import {
  CHESS_URL,
  LEETCODE_URL,
  X_URL,
  LINKEDIN_URL,
  GITHUB_URL,
} from '../../data/portfolioData';

const DOCK_ITEMS = [
  {
    id: 'vocly',
    label: 'Vocly AI',
    type: 'project',
    projectId: 'vocly',
    bg: '#FBCFE8',
    icon: (
      <img
        src="/vocly-glyph.png"
        alt="Vocly AI"
        className="w-[74%] h-[74%] object-contain select-none pointer-events-none drop-shadow-sm"
      />
    ),
  },
  {
    id: 'plotter',
    label: 'Plotter',
    type: 'project',
    projectId: 'plotter',
    bg: '#241F1A',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-[66%] h-[66%]">
        <path d="M4 16h24 M16 4v24" stroke="#4A3F35" strokeWidth="1.2" strokeDasharray="2 2" />
        <rect x="7" y="7" width="8" height="8" rx="1.6" fill="#F6F1E4" />
        <rect x="17" y="17" width="8" height="8" rx="1.6" fill="#F6F1E4" />
        <rect x="17" y="7" width="8" height="8" rx="1.6" fill="#60729C" opacity="0.85" />
        <circle cx="11" cy="21" r="2.6" fill="#E05244" />
      </svg>
    ),
  },
  {
    id: 'insightdocs',
    label: 'InsightDocs AI',
    shortLabel: 'InsightDocs',
    type: 'project',
    projectId: 'insightdocs',
    bg: '#662FFE',
    icon: (
      <img
        src="/insightdocs-glyph.png"
        alt="InsightDocs AI"
        className="w-[58%] h-[58%] object-contain select-none pointer-events-none"
      />
    ),
  },
  {
    id: 'ratelimiter',
    label: 'Rate Limiter',
    type: 'project',
    projectId: 'ratelimiter',
    bg: '#0D9488',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-[58%] h-[58%]">
        <path
          d="M4.5 16.5 A 8.5 8.5 0 1 1 19.5 16.5"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path d="M12 4v2.5M6.5 7.5l1.8 1.8M17.5 7.5l-1.8 1.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
        <path d="M12 14.5 L16.2 9.2" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="12" cy="14.5" r="2.2" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 'researchassistant',
    label: 'Research Assistant',
    shortLabel: 'Research',
    type: 'project',
    projectId: 'researchassistant',
    bg: '#4F46E5',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-[58%] h-[58%]">
        <path
          d="M12 4v4m0 8v4M4 12h4m8 0h4M6.34 6.34l2.83 2.83M14.83 14.83l2.83 2.83M6.34 17.66l2.83-2.83M14.83 9.17l2.83-2.83"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.55"
        />
        <circle cx="12" cy="3.5" r="1.75" fill="#FFFFFF" />
        <circle cx="20.5" cy="12" r="1.75" fill="#FFFFFF" />
        <circle cx="12" cy="20.5" r="1.75" fill="#FFFFFF" />
        <circle cx="3.5" cy="12" r="1.75" fill="#FFFFFF" />
        <circle cx="12" cy="12" r="3.2" stroke="#FFFFFF" strokeWidth="2" fill="#4F46E5" />
        <circle cx="12" cy="12" r="1.5" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 'blogs',
    label: 'Blogs',
    type: 'blogs',
    bg: '#F5D23B',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[54%] h-[54%]">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
        <path d="M8 7h8" />
        <path d="M8 11h6" />
      </svg>
    ),
  },
  { id: 'divider', type: 'divider' },
  {
    id: 'chess',
    label: 'Chess.com',
    type: 'link',
    href: CHESS_URL,
    bg: '#7FA650',
    icon: (
      <svg viewBox="0 0 24 24" fill="#FFFFFF" className="w-[58%] h-[58%]">
        <path d="M18.5 19.5H6.5a1 1 0 0 1-1-1v-1.2c0-.7.5-1.3 1.2-1.4l1.1-.2c.4-1.8 1.5-3.4 2.7-4.5-.8.2-1.8.3-2.5.1-.8-.2-1.4-.9-1.3-1.8.1-.7.5-1.3 1.1-1.7l2.6-1.9c.2-.8.5-1.6 1-2.2.3-.4.9-.3 1.1.1l.6 1.2c2.8.5 4.9 2.9 4.9 6.2 0 1.8-.5 3.4-1.2 4.7l.9.2c.7.1 1.2.7 1.2 1.4v1.2a1 1 0 0 1-1 1Z" />
      </svg>
    ),
  },
  {
    id: 'leetcode',
    label: 'LeetCode',
    type: 'link',
    href: LEETCODE_URL,
    bg: '#FFA116',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-[58%] h-[58%]">
        <path d="M14.2 4.2 6.5 11.9a2.4 2.4 0 0 0 0 3.4l3.1 3.1a2.4 2.4 0 0 0 3.4 0l3-3" />
        <path d="M10.8 7.6 15.8 10.6" />
        <path d="M11.5 13.5h7" />
      </svg>
    ),
  },
  {
    id: 'x',
    label: 'X',
    type: 'link',
    href: X_URL,
    bg: '#111113',
    icon: (
      <svg viewBox="0 0 24 24" fill="#FFFFFF" className="w-[50%] h-[50%]">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    type: 'link',
    href: LINKEDIN_URL,
    bg: '#0A66C2',
    icon: (
      <span className="text-[20px] font-bold tracking-tight text-white leading-none select-none">
        in
      </span>
    ),
  },
  {
    id: 'github',
    label: 'GitHub',
    type: 'link',
    href: GITHUB_URL,
    bg: '#299CE8',
    icon: (
      <svg viewBox="0 0 24 24" fill="#FFFFFF" className="w-[56%] h-[56%]">
        <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.04 10.04 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
      </svg>
    ),
  },
  {
    id: 'email',
    label: 'Copy Email',
    shortLabel: 'Email',
    type: 'email',
    bg: '#1696F3',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-[58%] h-[58%]">
        <rect x="3" y="5.5" width="18" height="13" rx="2.4" fill="#FFFFFF" />
        <path d="m4.5 7 7.5 5.6L19.5 7" stroke="#1696F3" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export function InteractiveDock({ isDark, onSelect, sounds }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [pressedId, setPressedId] = useState(null);

  const mobileItems = DOCK_ITEMS.filter((item) => item.type !== 'divider');

  let interactiveIdx = -1;

  // Smooth zero-zoom magnetic parting: hovered tab glides up while neighbors shift left/right
  const getShiftStyle = (index, isDivider = false) => {
    if (hoveredIndex === null) {
      return { transform: 'translate3d(0px, 0px, 0)' };
    }
    const diff = index - hoveredIndex;
    if (diff === 0) {
      return { transform: 'translate3d(0px, -8px, 0)' };
    }
    const dir = Math.sign(diff);
    const dist = Math.abs(diff);
    const tx =
      dist === 1 ? dir * 9 : dist === 2 ? dir * 5 : dir * 2;
    const ty = !isDivider && dist === 1 ? -2 : 0;
    return { transform: `translate3d(${tx}px, ${ty}px, 0)` };
  };

  return (
    <>
      {/* Mobile 4-column iOS-style app grid */}
      <div className="grid grid-cols-4 gap-x-4 gap-y-6 w-full max-w-[356px] mx-auto sm:hidden animate-[dockPillEnter_460ms_cubic-bezier(0.16,1,0.3,1)_both]">
        {mobileItems.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            onClick={() => {
              sounds?.playClick?.();
              onSelect(item);
            }}
            className="group flex flex-col items-center focus:outline-none cursor-pointer"
          >
            <span
              style={{ backgroundColor: item.bg }}
              className="w-[62px] h-[62px] rounded-[17px] overflow-hidden flex items-center justify-center shadow-[0_8px_18px_rgba(0,0,0,0.12),0_2px_5px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-200 ease-out active:scale-92"
            >
              {item.icon}
            </span>
            <span
              className={`mt-2 text-[11.5px] font-normal tracking-[-0.01em] leading-tight text-center truncate max-w-[76px] ${
                isDark ? 'text-zinc-400' : 'text-neutral-600'
              }`}
            >
              {item.shortLabel || item.label}
            </span>
          </button>
        ))}
      </div>

      {/* Desktop & tablet horizontal frosted dock */}
      <div className="relative hidden sm:flex justify-center items-end h-[80px] w-full px-3 animate-[dockPillEnter_460ms_cubic-bezier(0.16,1,0.3,1)_both]">
        <div
          onMouseLeave={() => setHoveredIndex(null)}
          className={`relative flex items-center gap-1.5 sm:gap-2 py-2.5 rounded-[22px] backdrop-blur-xl transition-[padding,background-color,border-color,box-shadow] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-w-full overflow-visible ${
            hoveredIndex !== null ? 'px-5 sm:px-6' : 'px-3.5 sm:px-4'
          } ${
            isDark
              ? 'bg-zinc-900/75 border border-white/10 shadow-[0_18px_40px_rgba(0,0,0,0.45)]'
              : 'bg-white/70 border border-black/[0.06] shadow-[0_14px_34px_rgba(0,0,0,0.08),0_2px_6px_rgba(0,0,0,0.03)]'
          }`}
        >
          {DOCK_ITEMS.map((item, arrayIdx) => {
            if (item.type === 'divider') {
              return (
                <div
                  key={item.id}
                  aria-hidden="true"
                  style={getShiftStyle(arrayIdx, true)}
                  className={`self-center h-9 w-px mx-1 shrink-0 transition-transform duration-[360ms] ease-[cubic-bezier(0.2,1.12,0.36,1)] ${
                    isDark ? 'bg-zinc-700/80' : 'bg-neutral-300/90'
                  }`}
                />
              );
            }

            interactiveIdx += 1;
            const idx = interactiveIdx;
            const isHovered = hoveredIndex === arrayIdx;
            const isPressed = pressedId === item.id;
            const shiftStyle = getShiftStyle(arrayIdx, false);

            return (
              <div
                key={item.id}
                style={shiftStyle}
                className="relative flex flex-col items-center justify-end shrink-0 transition-transform duration-[360ms] ease-[cubic-bezier(0.2,1.12,0.36,1)] will-change-transform"
              >
                {/* Floating Tooltip */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-10 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isDark
                      ? 'bg-zinc-800 text-zinc-100 border border-white/10 shadow-lg'
                      : 'bg-neutral-900 text-white shadow-md'
                  } ${isHovered ? 'opacity-100 -translate-y-1' : 'opacity-0 translate-y-1'}`}
                >
                  {item.label}
                </span>

                <button
                  type="button"
                  aria-label={item.label}
                  onMouseEnter={() => {
                    setHoveredIndex(arrayIdx);
                    sounds?.playHover?.(idx);
                  }}
                  onMouseDown={() => setPressedId(item.id)}
                  onMouseUp={() => setPressedId(null)}
                  onMouseLeave={() => setPressedId(null)}
                  onClick={() => {
                    sounds?.playClick?.();
                    onSelect(item);
                  }}
                  style={{
                    backgroundColor: item.bg,
                  }}
                  className={`relative w-[50px] h-[50px] sm:w-[52px] sm:h-[52px] rounded-[14px] overflow-hidden flex items-center justify-center transition-[transform,box-shadow,filter] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 ${
                    isHovered
                      ? 'shadow-[0_10px_22px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.34)]'
                      : 'shadow-[0_3px_10px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.28)]'
                  } ${isPressed ? 'brightness-90 translate-y-0.5' : ''}`}
                >
                  {item.icon}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
