import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CONTACT_EMAIL, PROJECTS } from './data/portfolioData';
import { useAmbientAudio } from './hooks/useAmbientAudio';
import { useUISounds } from './hooks/useUISounds';
import { CustomCursor } from './components/common/CustomCursor';
import { EditorialAvatar } from './components/common/EditorialAvatar';
import { LayersSparkIcon } from './components/common/Icons';
import { Navbar } from './components/navigation/Navbar';
import { InteractiveDock } from './components/navigation/InteractiveDock';
import { SkillStickerShower } from './components/home/SkillStickerShower';
import { AboutView } from './components/about/AboutView';
import { BlogsPage } from './components/content/BlogsPage';
import { ProjectPage } from './components/content/ProjectPage';

function parseRoute(pathname) {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/about') {
    return { view: 'about', activeTab: null };
  }
  if (normalized === '/blogs') {
    return { view: 'home', activeTab: { type: 'blogs', id: 'blogs' } };
  }
  if (normalized.startsWith('/projects/')) {
    const projectId = decodeURIComponent(normalized.slice('/projects/'.length));
    if (PROJECTS[projectId]) {
      return {
        view: 'home',
        activeTab: { type: 'project', id: projectId, projectId },
      };
    }
  }
  return { view: 'home', activeTab: null };
}

function buildPath(view, activeTab) {
  if (activeTab) {
    return activeTab.type === 'blogs' ? '/blogs' : `/projects/${activeTab.projectId}`;
  }
  return view === 'about' ? '/about' : '/';
}

export default function App() {
  const [initialRoute] = useState(() => parseRoute(window.location.pathname));
  const [isDark, setIsDark] = useState(false);
  const [view, setView] = useState(initialRoute.view); // 'home' | 'about'
  const [activeTab, setActiveTab] = useState(initialRoute.activeTab); // null | { type: 'blogs' | 'project', projectId?, id }
  const [tabVisible, setTabVisible] = useState(Boolean(initialRoute.activeTab));

  // Non-repeating skill sticker shower state
  const [stickersActive, setStickersActive] = useState(false);
  const [stickerOrigin, setStickerOrigin] = useState(null);

  const [toastMessage, setToastMessage] = useState('');
  const [heroIconAnimKey, setHeroIconAnimKey] = useState(0);

  const { isPlaying, toggleAudio } = useAmbientAudio();
  const sounds = useUISounds();

  const toastTimerRef = useRef(null);
  const closeTimerRef = useRef(null);

  const handleStickersDismissed = useCallback(() => {
    setStickersActive(false);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2400);
  }, []);

  const copyEmail = useCallback(() => {
    sounds.playClick();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(CONTACT_EMAIL)
        .then(() => showToast(`Copied ${CONTACT_EMAIL}`))
        .catch(() => showToast(CONTACT_EMAIL));
    } else {
      showToast(CONTACT_EMAIL);
    }
  }, [showToast, sounds]);

  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  const animateCloseTab = useCallback(
    (nextView) => {
      sounds.playPageClose();
      setTabVisible(false);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        setActiveTab(null);
        if (nextView) setView(nextView);
      }, 240);
    },
    [sounds]
  );

  const openTabPage = useCallback(
    (tabConfig) => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      const nextPath = buildPath(view, tabConfig);
      if (window.location.pathname !== nextPath) {
        window.history.pushState(
          { view, activeTab: tabConfig, inApp: true },
          '',
          nextPath
        );
      }
      sounds.playPageOpen();
      setStickersActive(false);
      setActiveTab(tabConfig);
      requestAnimationFrame(() => {
        setTabVisible(true);
      });
    },
    [sounds, view]
  );

  const closeTabPage = useCallback(() => {
    if (!activeTab) return;
    if (window.history.state?.inApp) {
      window.history.back();
      return;
    }
    const nextPath = buildPath(view, null);
    window.history.pushState({ view, activeTab: null, inApp: true }, '', nextPath);
    animateCloseTab();
  }, [activeTab, animateCloseTab, view]);

  // Sync initial history state & handle browser/device back/forward navigation
  useEffect(() => {
    const canonicalPath = buildPath(initialRoute.view, initialRoute.activeTab);
    window.history.replaceState(
      {
        view: initialRoute.view,
        activeTab: initialRoute.activeTab,
        inApp: Boolean(window.history.state?.inApp),
      },
      '',
      canonicalPath
    );

    const onPopState = (e) => {
      const nextState = e.state?.view
        ? { view: e.state.view, activeTab: e.state.activeTab ?? null }
        : parseRoute(window.location.pathname);

      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);

      if (nextState.activeTab) {
        sounds.playPageOpen();
        setStickersActive(false);
        setView(nextState.view);
        setActiveTab(nextState.activeTab);
        requestAnimationFrame(() => {
          setTabVisible(true);
        });
      } else if (activeTabRef.current) {
        animateCloseTab(nextState.view);
      } else {
        sounds.playClick();
        setStickersActive(false);
        setView(nextState.view);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [animateCloseTab, initialRoute, sounds]);

  // Reset scroll to top when switching views or opening/closing tabs
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab, view]);

  // Close active tab page on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && activeTab) {
        closeTabPage();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, closeTabPage]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleDockSelect = (item) => {
    if (item.type === 'blogs') {
      openTabPage({ type: 'blogs', id: 'blogs' });
    } else if (item.type === 'project') {
      openTabPage({ type: 'project', id: item.id, projectId: item.projectId });
    } else if (item.type === 'link' && item.href) {
      window.open(item.href, '_blank', 'noopener,noreferrer');
    } else if (item.type === 'email') {
      copyEmail();
    }
  };

  const handleHeadlineIconClick = (e) => {
    sounds.playStickerPop();
    const rect = e.currentTarget.getBoundingClientRect();
    setStickerOrigin({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    setStickersActive((prev) => !prev);
    setHeroIconAnimKey((k) => k + 1);
  };

  const openProjectFromAbout = (projectId) => {
    const project = PROJECTS[projectId];
    if (!project) return;
    openTabPage({
      type: 'project',
      id: project.id,
      projectId: project.id,
    });
  };

  const handleViewToggle = () => {
    if (activeTab) {
      closeTabPage();
    } else {
      sounds.playClick();
      setStickersActive(false);
      const nextView = view === 'home' ? 'about' : 'home';
      window.history.pushState(
        { view: nextView, activeTab: null, inApp: true },
        '',
        buildPath(nextView, null)
      );
      setView(nextView);
    }
  };

  const linkClass = `underline underline-offset-[3px] decoration-[1px] transition-colors cursor-pointer ${
    isDark
      ? 'decoration-zinc-600 text-zinc-200 hover:text-white hover:decoration-zinc-300'
      : 'decoration-neutral-300 text-neutral-800 hover:text-black hover:decoration-neutral-700'
  }`;

  return (
    <div
      data-theme={isDark ? 'dark' : 'light'}
      data-view={activeTab ? 'tab' : view}
      className="portfolio-surface custom-cursor-active relative min-h-screen w-full selection:bg-neutral-900 selection:text-white"
    >
      <CustomCursor isDark={isDark} />

      {/* Non-repeating skill sticker shower */}
      <SkillStickerShower
        active={stickersActive && !activeTab && view === 'home'}
        isDark={isDark}
        origin={stickerOrigin}
        onPopSticker={sounds.playStickerPop}
        onHoverSticker={sounds.playHover}
        onAllDismissed={handleStickersDismissed}
      />

      {/* Floating Top Navigation Pill */}
      <Navbar
        isDark={isDark}
        setIsDark={setIsDark}
        isPlaying={isPlaying}
        toggleAudio={toggleAudio}
        activeTab={activeTab}
        view={view}
        onViewToggle={handleViewToggle}
        sounds={sounds}
      />

      {/* Main Viewport */}
      <main className="relative z-10 min-h-screen w-full flex flex-col">
        {activeTab ? (
          <section
            key={`tab-${activeTab.id}`}
            className={`flex-1 w-full flex flex-col transition-opacity duration-200 ${
              tabVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {activeTab.type === 'blogs' ? (
              <BlogsPage isDark={isDark} onClose={closeTabPage} sounds={sounds} />
            ) : (
              <ProjectPage
                project={PROJECTS[activeTab.projectId]}
                isDark={isDark}
                onClose={closeTabPage}
                sounds={sounds}
              />
            )}
          </section>
        ) : view === 'home' ? (
          <section
            key="home-view"
            className="flex-1 flex flex-col items-center justify-start sm:justify-center px-6 pt-28 sm:pt-24 pb-16 sm:pb-14 text-center animate-[fadeIn_360ms_cubic-bezier(0.16,1,0.3,1)_both]"
          >
            {/* Avatar + Name */}
            <div className="flex flex-col items-center">
              <EditorialAvatar isDark={isDark} />
              <p
                className={`mt-4 text-[18px] sm:text-[20px] font-medium tracking-[-0.015em] ${
                  isDark ? 'text-zinc-200' : 'text-neutral-800'
                }`}
              >
                Nikhil Ambure
              </p>
            </div>

            {/* Display Headline with Interactive Skill-Shower Icon */}
            <h1
              className={`mt-7 text-[31px] sm:text-[54px] md:text-[60px] font-normal leading-[1.14] sm:leading-[1.12] tracking-[-0.035em] max-w-[780px] ${
                isDark ? 'text-zinc-100' : 'text-[#1c1c1c]'
              }`}
            >
              <span className="inline-flex items-center justify-center flex-wrap gap-x-2 sm:gap-x-3.5">
                <span>Full Stack</span>
                <button
                  type="button"
                  onMouseEnter={() => sounds.playHover(3)}
                  onClick={handleHeadlineIconClick}
                  title="Click to shower skill stickers"
                  aria-label="Shower skill stickers"
                  className="relative inline-flex items-center justify-center align-middle transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 active:scale-90 cursor-pointer"
                >
                  {heroIconAnimKey > 0 && (
                    <span
                      key={`ring-${heroIconAnimKey}`}
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-[-6px] rounded-full border-2 animate-[iconRipple_620ms_cubic-bezier(0.16,1,0.3,1)_forwards] ${
                        isDark ? 'border-zinc-200/70' : 'border-neutral-900/40'
                      }`}
                    />
                  )}
                  <span
                    key={`glyph-${heroIconAnimKey}`}
                    className={`inline-flex items-center justify-center ${
                      heroIconAnimKey > 0
                        ? 'animate-[iconSpringBurst_520ms_cubic-bezier(0.22,1,0.36,1)]'
                        : ''
                    }`}
                  >
                    <span className="inline-flex items-center justify-center animate-[iconBreath_2.8s_ease-in-out_infinite] will-change-transform">
                      <LayersSparkIcon className="w-8 h-8 sm:w-11 sm:h-11 md:w-12 md:h-12" />
                    </span>
                  </span>
                </button>
                <span>Engineer</span>
              </span>
              <span className="block">&amp; AI Systems Developer</span>
            </h1>

            {/* Interactive Dock (4-col app grid on mobile, horizontal dock on sm+) */}
            <div className="mt-12 sm:mt-20 w-full flex justify-center">
              <InteractiveDock
                isDark={isDark}
                onSelect={handleDockSelect}
                sounds={sounds}
              />
            </div>
          </section>
        ) : (
          <AboutView
            isDark={isDark}
            sounds={sounds}
            linkClass={linkClass}
            onOpenProject={openProjectFromAbout}
            onOpenBlogs={() => openTabPage({ type: 'blogs', id: 'blogs' })}
            onCopyEmail={copyEmail}
          />
        )}
      </main>

      {/* Floating Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-7 left-1/2 -translate-x-1/2 z-[70] pointer-events-none px-4 py-2 rounded-full text-[12.5px] font-medium backdrop-blur-md transition-all duration-200 ${
          isDark
            ? 'bg-zinc-800/90 text-zinc-100 border border-white/10 shadow-lg'
            : 'bg-neutral-900/90 text-white shadow-lg'
        } ${toastMessage ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
      >
        {toastMessage}
      </div>

      {/* Portfolio background tokens, DM Sans font & ambient aura keyframes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap');

        .portfolio-surface {
          --page-bg: #e9e9e8;
          --page-fg: #1a1a1a;
          --page-top-glow: rgba(255, 255, 255, 0.78);
          margin: 0;
          background:
            radial-gradient(circle at 50% 8%, var(--page-top-glow), rgba(255, 255, 255, 0) 34%),
            radial-gradient(circle at 20% 18%, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0) 28%),
            linear-gradient(180deg, #f4f4f3 0%, #efefee 36%, var(--page-bg) 100%);
          color: var(--page-fg);
          font-family: "DM Sans", "Helvetica Neue", "Arial Nova", sans-serif;
          text-rendering: geometricPrecision;
          -webkit-font-smoothing: antialiased;
          transition: background 420ms cubic-bezier(0.22, 1, 0.36, 1), color 320ms ease;
        }

        .portfolio-surface[data-theme="dark"] {
          --page-bg: #000000;
          --page-fg: #f4f4f5;
          background: #000000;
        }

        @media (pointer: fine) {
          .custom-cursor-active,
          .custom-cursor-active * {
            cursor: none !important;
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes boomReveal {
          0% { opacity: 0.72; transform: scale(0.985); }
          60% { opacity: 1; transform: scale(1.006); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes pageContentIn {
          from { opacity: 0; transform: translateY(14px) scale(0.988); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes dockPillEnter {
          from { opacity: 0; transform: translateY(14px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes iconSpringBurst {
          0% { transform: scale(1) rotate(0deg); }
          25% { transform: scale(0.84) rotate(-10deg); }
          55% { transform: scale(1.22) rotate(12deg); }
          80% { transform: scale(0.96) rotate(-3deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
        @keyframes iconBreath {
          0%, 100% { transform: scale(0.95); }
          50% { transform: scale(1.08); }
        }
        @keyframes iconRipple {
          0% { transform: scale(0.65); opacity: 0.75; }
          100% { transform: scale(2.15); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
