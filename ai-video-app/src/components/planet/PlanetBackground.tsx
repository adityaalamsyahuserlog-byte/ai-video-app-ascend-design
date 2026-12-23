"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { createPlanetScene, DEFAULT_ASSET_BASE, type PlanetScene, type ProgressSource } from "./scene";

// Halaman yang menampilkan planet. "/" mengikuti scroll; halaman auth memakai
// posisi tetap (planet di tengah, di belakang kartu kaca).
const AUTH_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"];

function modeFor(pathname: string): "scroll" | number | null {
  if (pathname === "/") return "scroll";
  if (AUTH_PATHS.includes(pathname)) return 1;
  return null; // dashboard/admin/account: tanpa WebGL (hemat GPU)
}

export function PlanetBackground() {
  const pathname = usePathname();
  const mode = modeFor(pathname);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PlanetScene | null>(null);
  const sourceRef = useRef<ProgressSource>({ current: 0 });
  const [failed, setFailed] = useState(false);

  // Perbarui sumber progres tanpa membuat ulang scene.
  useEffect(() => {
    if (mode !== null) sourceRef.current.current = mode;
    sceneRef.current?.setActive(mode !== null);
  }, [mode]);

  // Buat scene sekali, saat pertama kali halaman yang butuh planet dibuka.
  const needsScene = mode !== null;
  useEffect(() => {
    if (!needsScene || sceneRef.current || failed || !canvasRef.current) return;
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      sceneRef.current = createPlanetScene(canvasRef.current, sourceRef.current, {
        assetBase: process.env.NEXT_PUBLIC_PLANET_ASSET_BASE || DEFAULT_ASSET_BASE,
        reducedMotion: reduced,
      });
    } catch (e) {
      console.warn("[planet] WebGL tidak tersedia, memakai latar polos:", e);
      setFailed(true); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [needsScene, failed]);

  useEffect(() => () => { sceneRef.current?.dispose(); sceneRef.current = null; }, []);

  return (
    <canvas
      ref={canvasRef}
      className="planet-canvas"
      aria-hidden="true"
      style={{ display: needsScene && !failed ? "block" : "none" }}
    />
  );
}
