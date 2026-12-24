"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

interface ScratchRevealProps {
  width: number;
  height: number;
  onComplete: () => void;
  children: ReactNode;
}

/**
 * Tactile frosted metallic foil scratch layer for secret / goofy blind-box badge reveals.
 * Rubbing >= 36% of the circular foil (or tapping the fallback button) softly dissolves it.
 */
export function ScratchReveal({
  width,
  height,
  onComplete,
  children,
}: ScratchRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scratchingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const doneRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Draw champagne-silver metallic foil coat
    const cx = width / 2;
    const cy = height / 2;
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#d7d4c8");
    grad.addColorStop(0.32, "#f3eee3");
    grad.addColorStop(0.55, "#c9b38c");
    grad.addColorStop(0.8, "#e6e3da");
    grad.addColorStop(1, "#b8b4aa");

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(width, height) / 2 - 2, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle shimmer streaks
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(width * 0.1, height * 0.35);
    ctx.lineTo(width * 0.72, -10);
    ctx.stroke();

    ctx.fillStyle = "rgba(29,29,31,0.58)";
    ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦ 轻刮揭晓隐藏款 ✦", cx, cy);
    ctx.restore();
  }, [width, height]);

  function finishReveal() {
    if (doneRef.current) return;
    doneRef.current = true;
    setRevealed(true);
    onComplete();
  }

  function scratchAt(clientX: number, clientY: number) {
    if (doneRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (lastPointRef.current) {
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    lastPointRef.current = { x, y };
  }

  function checkProgress() {
    if (doneRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width: cw, height: ch } = canvas;
    const pixels = ctx.getImageData(0, 0, cw, ch).data;
    let cleared = 0;
    const step = 16;
    let sampled = 0;
    for (let i = 3; i < pixels.length; i += 4 * step) {
      sampled += 1;
      if (pixels[i] < 32) cleared += 1;
    }
    if (sampled > 0 && cleared / sampled >= 0.36) {
      finishReveal();
    }
  }

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width, height }}
    >
      <motion.div
        initial={false}
        animate={
          revealed
            ? { filter: "blur(0px)", scale: 1, opacity: 1 }
            : { filter: "blur(6px)", scale: 0.94, opacity: 0.9 }
        }
        transition={{ duration: 0.48, ease: [0.32, 0.72, 0, 1] }}
      >
        {children}
      </motion.div>

      <motion.canvas
        ref={canvasRef}
        aria-label="刮开涂层揭晓隐藏徽章"
        initial={false}
        animate={
          revealed
            ? { opacity: 0, scale: 1.06, filter: "blur(8px)" }
            : { opacity: 1, scale: 1, filter: "blur(0px)" }
        }
        transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
        onPointerDown={(e) => {
          scratchingRef.current = true;
          lastPointRef.current = null;
          e.currentTarget.setPointerCapture(e.pointerId);
          scratchAt(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!scratchingRef.current) return;
          scratchAt(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          scratchingRef.current = false;
          lastPointRef.current = null;
          checkProgress();
        }}
        onPointerCancel={() => {
          scratchingRef.current = false;
          lastPointRef.current = null;
        }}
        className={`absolute inset-0 touch-none rounded-full ${
          revealed ? "pointer-events-none" : "cursor-crosshair"
        }`}
        style={{ width, height }}
      />

      {!revealed ? (
        <button
          type="button"
          onClick={finishReveal}
          className="absolute -bottom-7 rounded-full px-3 py-1 text-[11px] font-medium text-ink-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink"
        >
          轻点直接揭晓
        </button>
      ) : null}
    </div>
  );
}
