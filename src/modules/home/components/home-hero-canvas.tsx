"use client";

import { useEffect, useRef, useState } from "react";
import { HomeHeroScene } from "../lib/hero-scene";

interface HomeHeroCanvasProps {
  /** Ref handle so ScrollTrigger can drive 1.4x exit speed & pause/resume GPU seamlessly */
  sceneRef?: React.MutableRefObject<HomeHeroScene | null>;
}

export function HomeHeroCanvas({ sceneRef }: HomeHeroCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let scene: HomeHeroScene | null = null;
    try {
      scene = new HomeHeroScene(canvas, {
        onReady: () => {
          setReady(true);
          if (prefersReduced) {
            scene?.setPlaying(false);
          }
        },
      });
      if (sceneRef) sceneRef.current = scene;
    } catch {
      return;
    }

    const handleResize = () => scene?.resize();
    const handlePointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = -((event.clientY / window.innerHeight) * 2 - 1);
      scene?.setPointer(nx, ny);
    };
    const handleVisibility = () => {
      scene?.setPaused(document.hidden);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (sceneRef) sceneRef.current = null;
      scene?.dispose();
    };
  }, [sceneRef]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className={`block h-full w-full transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
