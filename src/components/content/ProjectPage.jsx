import React from 'react';
import { GITHUB_URL } from '../../data/portfolioData';
import { ArrowUpRightIcon } from '../common/Icons';

/**
 * Editorial Project View
 */
export function ProjectPage({ project, isDark, onClose, sounds }) {
  if (!project) return null;

  const linkClass = `underline underline-offset-[3px] decoration-[1px] transition-colors cursor-pointer ${
    isDark
      ? 'decoration-zinc-600 text-zinc-200 hover:text-white hover:decoration-zinc-300'
      : 'decoration-neutral-300 text-neutral-800 hover:text-black hover:decoration-neutral-700'
  }`;

  return (
    <article
      className={`relative z-10 w-full max-w-[480px] mx-auto pt-28 pb-24 px-6 text-[15px] sm:text-[15.5px] leading-[1.75] space-y-4 animate-[fadeIn_360ms_cubic-bezier(0.16,1,0.3,1)_both] ${
        isDark ? 'text-zinc-300' : 'text-neutral-700'
      }`}
    >
      <div className="flex items-center gap-2.5 flex-wrap">
        <h1 className={`text-[17px] sm:text-[18px] font-medium tracking-[-0.015em] ${isDark ? 'text-zinc-100' : 'text-neutral-900'}`}>
          {project.title}
        </h1>
        {project.badge && (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium tracking-wide ${
              isDark
                ? 'bg-amber-400/10 text-amber-300 border border-amber-400/25'
                : 'bg-amber-50 text-amber-800 border border-amber-200 shadow-sm'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse" />
            {project.badge}
          </span>
        )}
      </div>

      <p className={isDark ? 'text-zinc-400' : 'text-neutral-500'}>
        {project.tagline}
      </p>

      <p>{project.overview}</p>

      {project.highlights.map((item, idx) => (
        <p key={idx}>{item}</p>
      ))}

      <p className={isDark ? 'text-zinc-400' : 'text-neutral-500'}>
        Built with {project.stack.join(', ')}.
      </p>

      <div className="pt-3 flex items-center gap-5 text-[13.5px]">
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => sounds?.playHover?.(3)}
            onClick={() => sounds?.playClick?.()}
            className={`inline-flex items-center gap-1 ${linkClass}`}
          >
            <span>Visit live</span>
            <ArrowUpRightIcon className="w-3 h-3" />
          </a>
        )}

        <a
          href={project.githubUrl || GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => sounds?.playHover?.(5)}
          onClick={() => sounds?.playClick?.()}
          className={`inline-flex items-center gap-1 ${linkClass}`}
        >
          <span>GitHub</span>
          <ArrowUpRightIcon className="w-3 h-3" />
        </a>

        <button
          type="button"
          onMouseEnter={() => sounds?.playHover?.(0)}
          onClick={onClose}
          className={`transition-colors cursor-pointer ${
            isDark
              ? 'text-zinc-400 hover:text-zinc-100'
              : 'text-neutral-500 hover:text-neutral-900'
          }`}
        >
          ← back
        </button>
      </div>
    </article>
  );
}
