import React, { useEffect, useRef } from 'react';

/**
 * Minimalist Custom Dot Cursor (Desktop pointer: fine only)
 */
export function CustomCursor({ isDark }) {
  const dotRef = useRef(null);
  const posRef = useRef({ x: -100, y: -100 });
  const targetRef = useRef({ x: -100, y: -100 });
  const stateRef = useRef({ visible: false, hovering: false, pressed: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const onMove = (e) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      if (!stateRef.current.visible) {
        posRef.current.x = e.clientX;
        posRef.current.y = e.clientY;
        stateRef.current.visible = true;
      }
      const interactive = e.target?.closest?.('button, a, input, [role="button"]');
      stateRef.current.hovering = Boolean(interactive);
    };

    const onLeave = () => {
      stateRef.current.visible = false;
    };
    const onDown = () => {
      stateRef.current.pressed = true;
    };
    const onUp = () => {
      stateRef.current.pressed = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    let rafId;
    const tick = () => {
      posRef.current.x += (targetRef.current.x - posRef.current.x) * 0.28;
      posRef.current.y += (targetRef.current.y - posRef.current.y) * 0.28;

      if (dotRef.current) {
        const { visible, hovering, pressed } = stateRef.current;
        const scale = pressed ? 0.72 : hovering ? 1.55 : 1;
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[100] pointer-events-none w-2 h-2 rounded-full opacity-0 transition-[background-color,opacity] duration-150 ${
        isDark ? 'bg-zinc-100' : 'bg-[#1a1a1a]'
      }`}
    />
  );
}
