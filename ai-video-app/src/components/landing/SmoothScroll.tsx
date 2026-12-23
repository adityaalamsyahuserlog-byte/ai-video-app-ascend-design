"use client";

import { useEffect } from "react";

/** Lenis hanya di halaman landing ("/"); dimatikan otomatis di prefers-reduced-motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis: { raf(t: number): void; destroy(): void } | null = null;
    let raf = 0;
    let cancelled = false;

    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, touchMultiplier: 1.5 });
      const loop = (t: number) => { lenis?.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    });

    return () => { cancelled = true; cancelAnimationFrame(raf); lenis?.destroy(); };
  }, []);

  return null;
}
