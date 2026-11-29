import React, { useState, useEffect, useCallback } from 'react';
import {
  ABOUT_TIMELINE,
  GITHUB_URL,
  LINKEDIN_URL,
} from '../../data/portfolioData';

/**
 * Animated About View (Typewriter + typing audio + click anywhere to skip)
 */
export function AboutView({
  isDark,
  sounds,
  linkClass,
  onOpenProject,
  onOpenBlogs,
  onCopyEmail,
}) {
  const [typedCount, setTypedCount] = useState(0);
  const [skippedBoom, setSkippedBoom] = useState(false);

  const isDone = typedCount >= ABOUT_TIMELINE.totalChars;

  // Typewriter progression with natural pacing and soft keystroke audio
  useEffect(() => {
    if (isDone) return;

    const currentChar = ABOUT_TIMELINE.flatText[typedCount] || '';
    const isParagraphBreak = ABOUT_TIMELINE.paragraphs.some(
      (p) => p.end === typedCount && typedCount > 0
    );

    const delay = isParagraphBreak
      ? 180
      : currentChar === '.' || currentChar === ',' || currentChar === '—'
      ? 65
      : currentChar === ' '
      ? 16
      : 22;

    const timer = setTimeout(() => {
      if (currentChar && currentChar !== ' ') {
        sounds?.playTypeKey?.();
      }
      setTypedCount((c) => Math.min(ABOUT_TIMELINE.totalChars, c + 1));
    }, delay);

    return () => clearTimeout(timer);
  }, [typedCount, isDone, sounds]);

  const handleSkip = useCallback(() => {
    if (isDone) return;
    sounds?.playRevealAll?.();
    setSkippedBoom(true);
    setTypedCount(ABOUT_TIMELINE.totalChars);
  }, [isDone, sounds]);

  // Allow clicking anywhere on the viewport (outside nav/buttons) or pressing Space/Enter to skip
  useEffect(() => {
    if (isDone) return;

    const onGlobalClick = (e) => {
      if (e.target?.closest?.('header, nav, a, button')) return;
      handleSkip();
    };
    const onKeyDown = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleSkip();
      }
    };

    window.addEventListener('click', onGlobalClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('click', onGlobalClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isDone, handleSkip]);

  return (
    <article
      key="about-view"
      className={`w-full max-w-[480px] mx-auto pt-28 pb-24 px-6 text-[15px] sm:text-[15.5px] leading-[1.75] space-y-4 ${
        skippedBoom ? 'animate-[boomReveal_260ms_cubic-bezier(0.16,1,0.3,1)_both]' : ''
      } ${isDark ? 'text-zinc-300' : 'text-neutral-700'}`}
    >
      {ABOUT_TIMELINE.paragraphs.map((p) => {
        if (typedCount <= p.start && typedCount > 0) return null;
        if (typedCount === 0 && p.start > 0) return null;

        const isActiveParagraph = !isDone && typedCount >= p.start && typedCount <= p.end;

        return (
          <p
            key={p.id}
            className={p.emphasis ? (isDark ? 'text-zinc-100' : 'text-neutral-900') : undefined}
          >
            {p.segments.map((seg, sIdx) => {
              if (typedCount <= seg.start) return null;
              const visibleText = seg.text.slice(0, Math.max(0, typedCount - seg.start));
              if (!visibleText) return null;

              if (seg.type === 'project') {
                return (
                  <button
                    key={sIdx}
                    type="button"
                    onMouseEnter={() => sounds?.playHover?.(seg.hoverIdx)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenProject(seg.projectId);
                    }}
                    className={linkClass}
                  >
                    {visibleText}
                  </button>
                );
              }

              if (seg.type === 'blogs') {
                return (
                  <button
                    key={sIdx}
                    type="button"
                    onMouseEnter={() => sounds?.playHover?.(seg.hoverIdx)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenBlogs();
                    }}
                    className={linkClass}
                  >
                    {visibleText}
                  </button>
                );
              }

              return <React.Fragment key={sIdx}>{visibleText}</React.Fragment>;
            })}
            {isActiveParagraph && (
              <span
                aria-hidden="true"
                className={`inline-block w-[1.5px] h-[1em] align-[-0.14em] ml-0.5 animate-pulse ${
                  isDark ? 'bg-zinc-200' : 'bg-neutral-800'
                }`}
              />
            )}
          </p>
        );
      })}

      {/* Footer Links (appear smoothly once typing finishes or is skipped) */}
      {isDone ? (
        <div
          className={`pt-1 flex items-center gap-5 text-[13.5px] animate-[fadeIn_280ms_cubic-bezier(0.16,1,0.3,1)_both] ${
            isDark ? 'text-zinc-400' : 'text-neutral-500'
          }`}
        >
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => sounds?.playHover?.(1)}
            onClick={() => sounds?.playClick?.()}
            className={`transition-colors ${
              isDark ? 'hover:text-zinc-100' : 'hover:text-neutral-900'
            }`}
          >
            GitHub
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => sounds?.playHover?.(2)}
            onClick={() => sounds?.playClick?.()}
            className={`transition-colors ${
              isDark ? 'hover:text-zinc-100' : 'hover:text-neutral-900'
            }`}
          >
            LinkedIn
          </a>
          <button
            type="button"
            onMouseEnter={() => sounds?.playHover?.(3)}
            onClick={onCopyEmail}
            className={`transition-colors cursor-pointer ${
              isDark ? 'hover:text-zinc-100' : 'hover:text-neutral-900'
            }`}
          >
            Email
          </button>
        </div>
      ) : (
        <p
          className={`pt-4 text-[12px] sm:text-[12.5px] select-none transition-opacity ${
            isDark ? 'text-zinc-600' : 'text-neutral-400'
          }`}
        >
          click anywhere to skip
        </p>
      )}
    </article>
  );
}
