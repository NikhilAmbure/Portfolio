import React, { useState, useEffect } from 'react';
import { BLOG_POSTS } from '../../data/portfolioData';

/**
 * Editorial Index + Article Reader for Writing / Blogs
 */
export function BlogsPage({ isDark, onClose, sounds }) {
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [selectedPost]);

  if (selectedPost) {
    return (
      <article
        key={`post-${selectedPost.id}`}
        className={`relative z-10 w-full max-w-[500px] mx-auto pt-28 pb-24 px-6 text-[15px] sm:text-[15.5px] leading-[1.8] space-y-4 animate-[fadeIn_340ms_cubic-bezier(0.16,1,0.3,1)_both] ${
          isDark ? 'text-zinc-300' : 'text-neutral-700'
        }`}
      >
        <div className={`flex items-center gap-2 text-[12.5px] sm:text-[13px] ${isDark ? 'text-zinc-500' : 'text-neutral-400'}`}>
          <span>{selectedPost.date}</span>
          <span>·</span>
          <span>{selectedPost.readTime}</span>
          <span>·</span>
          <span>{selectedPost.tag}</span>
        </div>

        <h2
          className={`text-[20px] sm:text-[21px] font-medium leading-[1.35] tracking-[-0.02em] ${
            isDark ? 'text-zinc-100' : 'text-neutral-900'
          }`}
        >
          {selectedPost.title}
        </h2>

        <div className="pt-1 space-y-4">
          {selectedPost.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="pt-5 flex items-center gap-5 text-[13.5px]">
          <button
            type="button"
            onMouseEnter={() => sounds?.playHover?.(1)}
            onClick={() => {
              sounds?.playClick?.();
              setSelectedPost(null);
            }}
            className={`transition-colors cursor-pointer ${
              isDark ? 'text-zinc-400 hover:text-zinc-100' : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            ← all writing
          </button>

          <button
            type="button"
            onMouseEnter={() => sounds?.playHover?.(0)}
            onClick={onClose}
            className={`transition-colors cursor-pointer ${
              isDark ? 'text-zinc-500 hover:text-zinc-200' : 'text-neutral-400 hover:text-neutral-800'
            }`}
          >
            home
          </button>
        </div>
      </article>
    );
  }

  return (
    <section
      key="blogs-index"
      className={`relative z-10 w-full max-w-[500px] mx-auto pt-28 pb-24 px-6 animate-[fadeIn_360ms_cubic-bezier(0.16,1,0.3,1)_both] ${
        isDark ? 'text-zinc-300' : 'text-neutral-700'
      }`}
    >
      <div className="space-y-1.5 mb-8">
        <h2
          className={`text-[17px] sm:text-[18px] font-medium tracking-[-0.015em] ${
            isDark ? 'text-zinc-100' : 'text-neutral-900'
          }`}
        >
          Writing
        </h2>
        <p className={`text-[14px] leading-[1.6] ${isDark ? 'text-zinc-400' : 'text-neutral-500'}`}>
          Short essays on backend engineering, applied AI, and building fast software.
        </p>
      </div>

      <div className={`divide-y ${isDark ? 'divide-zinc-900' : 'divide-black/[0.06]'}`}>
        {BLOG_POSTS.map((post, idx) => (
          <button
            key={post.id}
            type="button"
            onMouseEnter={() => sounds?.playHover?.(idx)}
            onClick={() => {
              sounds?.playClick?.();
              setSelectedPost(post);
            }}
            className="group w-full text-left py-4 first:pt-0 transition-transform duration-200 ease-out hover:translate-x-1 cursor-pointer focus:outline-none"
          >
            <div className="flex items-baseline justify-between gap-4">
              <span
                className={`text-[15px] sm:text-[15.5px] font-medium tracking-[-0.01em] transition-colors ${
                  isDark
                    ? 'text-zinc-200 group-hover:text-white'
                    : 'text-neutral-900 group-hover:text-black'
                }`}
              >
                {post.title}
              </span>
              <span
                className={`text-[12px] sm:text-[12.5px] shrink-0 ${
                  isDark ? 'text-zinc-500' : 'text-neutral-400'
                }`}
              >
                {post.date}
              </span>
            </div>

            <p
              className={`mt-1 text-[13.5px] sm:text-[14px] leading-[1.6] ${
                isDark ? 'text-zinc-400' : 'text-neutral-500'
              }`}
            >
              {post.excerpt}
            </p>

            <div
              className={`mt-1.5 flex items-center gap-2 text-[12px] sm:text-[12.5px] ${
                isDark ? 'text-zinc-500' : 'text-neutral-400'
              }`}
            >
              <span>{post.tag}</span>
              <span>·</span>
              <span>{post.readTime}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="pt-6 text-[13.5px]">
        <button
          type="button"
          onMouseEnter={() => sounds?.playHover?.(0)}
          onClick={onClose}
          className={`transition-colors cursor-pointer ${
            isDark ? 'text-zinc-400 hover:text-zinc-100' : 'text-neutral-500 hover:text-neutral-900'
          }`}
        >
          ← back
        </button>
      </div>
    </section>
  );
}
