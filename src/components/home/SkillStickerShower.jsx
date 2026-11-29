import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SKILL_STICKERS, STICKER_OFFSETS } from '../../data/portfolioData';

/**
 * Non-repeating skill sticker shower clustered around profile & head section
 */
export function SkillStickerShower({
  active,
  isDark,
  origin,
  onPopSticker,
  onHoverSticker,
  onAllDismissed,
}) {
  const [stickers, setStickers] = useState([]);
  const [exiting, setExiting] = useState(false);
  const stickersRef = useRef([]);
  const rafRef = useRef(null);
  const exitTimerRef = useRef(null);
  const dismissStartTimerRef = useRef(null);
  const dismissIntervalRef = useRef(null);
  const dismissFinishTimerRef = useRef(null);

  const clearDismissTimers = useCallback(() => {
    if (dismissStartTimerRef.current) {
      clearTimeout(dismissStartTimerRef.current);
      dismissStartTimerRef.current = null;
    }
    if (dismissIntervalRef.current) {
      clearInterval(dismissIntervalRef.current);
      dismissIntervalRef.current = null;
    }
    if (dismissFinishTimerRef.current) {
      clearTimeout(dismissFinishTimerRef.current);
      dismissFinishTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    clearDismissTimers();

    if (!active) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (stickersRef.current.length > 0) {
        setExiting(true);
        exitTimerRef.current = setTimeout(() => {
          stickersRef.current = [];
          setStickers([]);
          setExiting(false);
        }, 560);
      }
      return;
    }

    setExiting(false);
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const originX = origin?.x ?? vw / 2;
    const originY = origin?.y ?? vh * 0.44;
    const centerX = vw / 2;
    const centerY = originY - 12;

    // Adapt cluster radius gently on narrower viewports without overflowing edges
    const scaleX = Math.min(1, Math.max(0.42, (vw - 96) / 820));
    const scaleY = Math.min(1, Math.max(0.68, (vh - 160) / 560));
    const padX = 56;
    const padTop = 84;
    const padBottom = 42;

    // Shuffle slot assignment each burst while staying neatly framed around the head section
    const slots = [...STICKER_OFFSETS].sort(() => Math.random() - 0.5);

    const initial = SKILL_STICKERS.map((s, idx) => {
      const [dx, dy] = slots[idx % slots.length];
      const jitterX = (Math.random() - 0.5) * 10;
      const jitterY = (Math.random() - 0.5) * 8;
      const targetX = Math.max(
        padX,
        Math.min(vw - padX, centerX + dx * scaleX + jitterX)
      );
      const targetY = Math.max(
        padTop,
        Math.min(vh - padBottom, centerY + dy * scaleY + jitterY)
      );

      return {
        ...s,
        delayFrames: Math.floor(idx * 1.1),
        x: originX,
        y: originY,
        targetX,
        targetY,
        vx: (targetX - originX) * 0.14 + (Math.random() - 0.5) * 8,
        vy: (targetY - originY) * 0.14 + (Math.random() - 0.5) * 8,
        rot: (Math.random() - 0.5) * 32,
        targetRot: (Math.random() - 0.5) * 12,
        scale: 0.2,
        settled: false,
        popped: false,
        fadingOut: false,
      };
    });

    stickersRef.current = initial;
    setStickers(initial);

    let frame = 0;
    const step = () => {
      frame += 1;
      let anyMoving = false;

      const next = stickersRef.current.map((st) => {
        if (st.settled || st.popped || st.fadingOut) return st;
        if (frame < st.delayFrames) {
          anyMoving = true;
          return st;
        }

        const dx = st.targetX - st.x;
        const dy = st.targetY - st.y;

        const nvx = (st.vx + dx * 0.1) * 0.76;
        const nvy = (st.vy + dy * 0.1) * 0.76;
        const nx = st.x + nvx;
        const ny = st.y + nvy;
        const nrot = st.rot + (st.targetRot - st.rot) * 0.15;
        const nscale = st.scale + (1 - st.scale) * 0.2;

        const dist = Math.hypot(st.targetX - nx, st.targetY - ny);
        const speed = Math.hypot(nvx, nvy);

        if (dist < 0.7 && speed < 0.28 && Math.abs(1 - nscale) < 0.012) {
          return {
            ...st,
            x: st.targetX,
            y: st.targetY,
            vx: 0,
            vy: 0,
            rot: st.targetRot,
            scale: 1,
            settled: true,
          };
        }

        anyMoving = true;
        return {
          ...st,
          x: nx,
          y: ny,
          vx: nvx,
          vy: nvy,
          rot: nrot,
          scale: nscale,
        };
      });

      stickersRef.current = next;
      setStickers(next);

      if (anyMoving) {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);

    // Begin dissolving stickers smoothly one by one after ~3.2s
    const fadeOrder = [...initial.map((s) => s.id)].sort(() => Math.random() - 0.5);
    dismissStartTimerRef.current = setTimeout(() => {
      let cursor = 0;

      const fadeNext = () => {
        // Skip any stickers the user already popped manually
        while (cursor < fadeOrder.length) {
          const candidateId = fadeOrder[cursor];
          const found = stickersRef.current.find((st) => st.id === candidateId);
          if (found && !found.popped && !found.fadingOut) {
            break;
          }
          cursor += 1;
        }

        if (cursor >= fadeOrder.length) {
          if (dismissIntervalRef.current) {
            clearInterval(dismissIntervalRef.current);
            dismissIntervalRef.current = null;
          }
          dismissFinishTimerRef.current = setTimeout(() => {
            stickersRef.current = [];
            setStickers([]);
            onAllDismissed?.();
          }, 560);
          return;
        }

        const targetId = fadeOrder[cursor];
        cursor += 1;

        const updated = stickersRef.current.map((st) =>
          st.id === targetId ? { ...st, fadingOut: true } : st
        );
        stickersRef.current = updated;
        setStickers(updated);
      };

      fadeNext();
      dismissIntervalRef.current = setInterval(fadeNext, 135);
    }, 3200);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      clearDismissTimers();
    };
  }, [active, origin, clearDismissTimers, onAllDismissed]);

  const popSticker = (id) => {
    onPopSticker?.();
    const updated = stickersRef.current.map((st) =>
      st.id === id ? { ...st, popped: true } : st
    );
    stickersRef.current = updated;
    setStickers(updated);
  };

  if (stickers.length === 0) return null;

  return (
    <div className="fixed inset-0 z-30 pointer-events-none overflow-hidden">
      {stickers.map((st, idx) => {
        const isDissolving = st.fadingOut || exiting;
        const isGone = st.popped || isDissolving;
        const transformValue = st.popped
          ? `translate(-50%, -50%) rotate(${st.rot}deg) scale(0.2)`
          : isDissolving
          ? `translate(-50%, -50%) translateY(-10px) rotate(${st.rot * 0.6}deg) scale(0.84)`
          : `translate(-50%, -50%) rotate(${st.rot}deg) scale(${st.scale})`;

        return (
          <button
            key={st.id}
            type="button"
            onMouseEnter={() => !isGone && onHoverSticker?.(idx)}
            onClick={() => !isGone && popSticker(st.id)}
            title="Click to pop sticker"
            style={{
              left: `${st.x}px`,
              top: `${st.y}px`,
              transform: transformValue,
              opacity: isGone ? 0 : Math.min(1, st.scale * 1.4),
              filter: isDissolving ? 'blur(4px)' : 'blur(0px)',
              transitionDelay: exiting ? `${idx * 18}ms` : '0ms',
            }}
            className={`${
              isGone ? 'pointer-events-none' : 'pointer-events-auto'
            } absolute inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-[11px] text-[12px] sm:text-[12.5px] font-normal tracking-[-0.01em] backdrop-blur-md select-none cursor-pointer whitespace-nowrap ${
              isDark
                ? 'bg-zinc-900/85 text-zinc-200 border border-white/[0.08] shadow-[0_8px_22px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-zinc-800/90'
                : 'bg-white/85 text-neutral-700 border border-black/[0.06] shadow-[0_6px_18px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.03),inset_0_1px_0_rgba(255,255,255,0.85)] hover:bg-white'
            } ${
              st.popped
                ? 'transition-[transform,opacity] duration-[240ms] ease-out'
                : isDissolving
                ? 'transition-[transform,opacity,filter] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                : 'transition-[opacity,background-color] duration-150'
            }`}
          >
            <span
              aria-hidden="true"
              style={{ backgroundColor: st.dot }}
              className="w-1.5 h-1.5 rounded-full shrink-0 opacity-85"
            />
            <span>{st.label}</span>
          </button>
        );
      })}
    </div>
  );
}
