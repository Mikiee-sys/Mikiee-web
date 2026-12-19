"use client";

import { useEffect, useRef, useState } from "react";
import { HomeHeroScene } from "../lib/hero-scene";
import { computeWindFlowState, type WindFlowState } from "../lib/hero-timeline";

export function HeroLabStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<HomeHeroScene | null>(null);

  const [ready, setReady] = useState(false);
  const [hudOpen, setHudOpen] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [flowState, setFlowState] = useState<WindFlowState>(() =>
    computeWindFlowState(0),
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const scene = new HomeHeroScene(canvas, {
      onReady: () => {
        setReady(true);
        if (prefersReduced) {
          scene.setPlaying(false);
          setPlaying(false);
        }
      },
      onStateChange: (next) => setFlowState(next),
    });
    sceneRef.current = scene;

    const handleResize = () => scene.resize();
    const handlePointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = -((event.clientY / window.innerHeight) * 2 - 1);
      scene.setPointer(nx, ny);
    };
    const handleVisibility = () => {
      scene.setPaused(document.hidden);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  const handleReplay = () => {
    setPlaying(true);
    sceneRef.current?.replay();
  };

  const handleTogglePlay = () => {
    setPlaying((prev) => {
      const next = !prev;
      sceneRef.current?.setPlaying(next);
      return next;
    });
  };

  return (
    <main
      className="relative h-[100svh] w-full overflow-hidden bg-home-linen text-home-ink"
      aria-label="晨风花露 5 秒自动开场纯动画舞台"
    >
      <canvas
        ref={canvasRef}
        className={`pointer-events-none block h-full w-full transition-opacity duration-500 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside className="fixed bottom-4 left-4 z-40">
        {hudOpen ? (
          <div className="flex items-center gap-3 rounded-full border border-home-hairline bg-home-linen/90 px-4 py-2 shadow-soft backdrop-blur-md">
            <span className="text-xs font-medium text-home-ink">
              {flowState.actLabel}
            </span>
            <span className="font-mono text-xs text-home-azure">
              {Math.round(flowState.progress * 100)}%
            </span>
            <button
              type="button"
              onClick={handleReplay}
              className="rounded-full bg-home-azure px-3 py-1 text-[11px] font-medium text-home-linen transition-opacity hover:opacity-90"
            >
              重播开场
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="rounded-full border border-home-hairline bg-home-linen px-2.5 py-1 text-[11px] text-home-muted hover:border-home-azure hover:text-home-ink"
            >
              {playing ? "暂停" : "继续"}
            </button>
            <button
              type="button"
              onClick={() => setHudOpen(false)}
              className="px-1.5 py-1 text-[11px] text-home-muted hover:text-home-ink"
              aria-label="隐藏控制条"
            >
              隐藏
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setHudOpen(true)}
            className="rounded-full border border-home-hairline bg-home-linen/85 px-3 py-1.5 text-[11px] text-home-muted shadow-soft backdrop-blur-md hover:text-home-ink"
          >
            重播 / 控制
          </button>
        )}
      </aside>
    </main>
  );
}
