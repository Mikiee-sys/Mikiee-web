"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useId, useState, type CSSProperties } from "react";
import { primaryButtonClass, trackOpticalGlare } from "@/shared/content/ui";
import type { SkinBadgeDef } from "../lib/badges";
import { ScratchReveal } from "./scratch-reveal";

const CONFETTI_SPECS = [
  { tx: "-150px", ty: "-90px", rot: "-140deg", delay: "40ms", color: "bg-primary", size: "w-2 h-2 rounded-full" },
  { tx: "-115px", ty: "-135px", rot: "120deg", delay: "90ms", color: "bg-accent", size: "w-2.5 h-1.5 rounded-full" },
  { tx: "-65px", ty: "-150px", rot: "-90deg", delay: "20ms", color: "bg-[var(--medal-gold-mid)]", size: "w-2 h-2 rounded-sm" },
  { tx: "0px", ty: "-165px", rot: "180deg", delay: "60ms", color: "bg-primary/70", size: "w-1.5 h-3 rounded-full" },
  { tx: "70px", ty: "-148px", rot: "145deg", delay: "30ms", color: "bg-[var(--medal-gold-mid)]", size: "w-2.5 h-1.5 rounded-full" },
  { tx: "125px", ty: "-125px", rot: "-160deg", delay: "100ms", color: "bg-accent", size: "w-2 h-2 rounded-full" },
  { tx: "158px", ty: "-78px", rot: "110deg", delay: "50ms", color: "bg-primary", size: "w-2 h-2 rounded-sm" },
  { tx: "-168px", ty: "-15px", rot: "95deg", delay: "120ms", color: "bg-[var(--medal-gold-mid)]", size: "w-2.5 h-1.5 rounded-full" },
  { tx: "172px", ty: "-10px", rot: "-115deg", delay: "80ms", color: "bg-accent/80", size: "w-2 h-2 rounded-full" },
  { tx: "-145px", ty: "65px", rot: "-170deg", delay: "110ms", color: "bg-primary/75", size: "w-2 h-2 rounded-sm" },
  { tx: "148px", ty: "72px", rot: "155deg", delay: "140ms", color: "bg-[var(--medal-gold-mid)]", size: "w-2.5 h-1.5 rounded-full" },
  { tx: "-92px", ty: "112px", rot: "130deg", delay: "70ms", color: "bg-accent", size: "w-1.5 h-2.5 rounded-full" },
  { tx: "95px", ty: "118px", rot: "-135deg", delay: "130ms", color: "bg-primary", size: "w-2 h-2 rounded-full" },
  { tx: "-35px", ty: "135px", rot: "90deg", delay: "160ms", color: "bg-[var(--medal-gold-mid)]", size: "w-2 h-2 rounded-sm" },
  { tx: "38px", ty: "132px", rot: "-80deg", delay: "150ms", color: "bg-accent/70", size: "w-2.5 h-1.5 rounded-full" },
];

function GoofyEnamelPin({ badge, size }: { badge: SkinBadgeDef; size: number }) {
  const uid = useId().replace(/:/g, "");
  const rimId = `goofy-rim-${uid}`;
  const enamelId = `goofy-enamel-${uid}`;
  const glossId = `goofy-gloss-${uid}`;

  const rimStops: [string, string, string] =
    badge.metal === "rose"
      ? ["var(--medal-rose-light)", "var(--medal-rose-mid)", "var(--medal-rose-dark)"]
      : badge.metal === "silver"
        ? ["var(--medal-silver-light)", "var(--medal-silver-mid)", "var(--medal-silver-dark)"]
        : ["var(--medal-gold-light)", "var(--medal-gold-mid)", "var(--medal-gold-dark)"];

  const enamelStops: [string, string] =
    badge.enamel === "coral"
      ? ["var(--enamel-coral-light)", "var(--enamel-coral-dark)"]
      : badge.enamel === "jade"
        ? ["var(--enamel-jade-light)", "var(--enamel-jade-dark)"]
        : badge.enamel === "twilight"
          ? ["var(--enamel-twilight-light)", "var(--enamel-twilight-dark)"]
          : ["var(--enamel-amber-light)", "var(--enamel-amber-dark)"];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="block overflow-visible drop-shadow-[0_10px_18px_rgba(29,29,31,0.16)]"
    >
      <defs>
        <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={rimStops[0]} />
          <stop offset="45%" stopColor={rimStops[1]} />
          <stop offset="100%" stopColor={rimStops[2]} />
        </linearGradient>
        <linearGradient id={enamelId} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor={enamelStops[0]} />
          <stop offset="100%" stopColor={enamelStops[1]} />
        </linearGradient>
        <linearGradient id={glossId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="54" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="47.5" fill="rgba(0,0,0,0.22)" />
      <circle cx="60" cy="60" r="45.5" fill={`url(#${enamelId})`} />
      <circle cx="60" cy="60" r="41" fill="none" stroke={`url(#${rimId})`} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
      <ellipse cx="60" cy="37" rx="31" ry="17" fill={`url(#${glossId})`} />

      {badge.id === "poke-addict" ? (
        <g transform="rotate(-24 60 60)">
          <rect x="28" y="47" width="64" height="26" rx="13" fill="rgba(0,0,0,0.25)" transform="translate(0,2.5)" />
          <rect x="28" y="47" width="64" height="26" rx="13" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.8)" strokeWidth="1.2" />
          <rect x="48" y="49" width="24" height="22" rx="4" fill="rgba(255,255,255,0.45)" />
          <circle cx="38" cy="56" r="1.8" fill={rimStops[2]} />
          <circle cx="38" cy="64" r="1.8" fill={rimStops[2]} />
          <circle cx="82" cy="56" r="1.8" fill={rimStops[2]} />
          <circle cx="82" cy="64" r="1.8" fill={rimStops[2]} />
          <path d="M55 55l10 10M65 55l-10 10" stroke={rimStops[2]} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ) : badge.id === "indecisive-master" ? (
        <g>
          <g fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" transform="translate(0,2)">
            <path d="M40 48h38l-8-8M80 72H42l8 8" />
          </g>
          <g fill="none" stroke={`url(#${rimId})`} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 48h38l-8-8M80 72H42l8 8" />
          </g>
          <circle cx="60" cy="60" r="4.5" fill={`url(#${rimId})`} />
        </g>
      ) : badge.id === "slacker-artist" ? (
        <g>
          <ellipse cx="60" cy="70" rx="25" ry="15" fill="rgba(0,0,0,0.24)" transform="translate(0,2.5)" />
          <ellipse cx="60" cy="70" rx="25" ry="15" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" />
          <path d="M47 54l4-12 9 7 9-7 4 12z" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.8)" strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="52" cy="68" r="2.2" fill={rimStops[2]} />
          <circle cx="68" cy="68" r="2.2" fill={rimStops[2]} />
          <path d="M56 74q4 3 8 0" fill="none" stroke={rimStops[2]} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ) : badge.id === "first-post" ? (
        <g>
          {/* Folded letter / paper note */}
          <rect x="33" y="42" width="54" height="36" rx="6" fill="rgba(0,0,0,0.22)" transform="translate(0,2.5)" />
          <rect x="33" y="42" width="54" height="36" rx="6" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />
          <path d="M35 45l25 18 25-18" fill="none" stroke={rimStops[2]} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : badge.id === "first-photo-post" ? (
        <g>
          {/* Minimal camera lens / unretouched frame */}
          <rect x="32" y="42" width="56" height="40" rx="10" fill="rgba(0,0,0,0.22)" transform="translate(0,2.5)" />
          <rect x="32" y="42" width="56" height="40" rx="10" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.8)" strokeWidth="1.2" />
          <circle cx="60" cy="62" r="13" fill="rgba(255,255,255,0.35)" stroke={rimStops[2]} strokeWidth="2.4" />
          <circle cx="60" cy="62" r="6" fill="#ffffff" />
          <circle cx="75" cy="51" r="2.4" fill={rimStops[2]} />
        </g>
      ) : badge.id === "first-reply" ? (
        <g>
          {/* Warm lighthouse lantern */}
          <path d="M51 82l4-34h10l4 34z" fill="rgba(0,0,0,0.22)" transform="translate(0,2)" />
          <path d="M51 82l4-34h10l4 34z" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.8)" strokeWidth="1.1" />
          <rect x="52" y="40" width="16" height="10" rx="2" fill="#ffffff" stroke={`url(#${rimId})`} strokeWidth="2" />
          <path d="M50 40l10-8 10 8z" fill={`url(#${rimId})`} />
          <path d="M48 45L28 38M72 45l20-7" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        </g>
      ) : badge.id === "anonymous-treehole" ? (
        <g>
          {/* Quiet treehole arch with crescent moon */}
          <path d="M36 82V56a24 24 0 0 1 48 0v26z" fill="rgba(0,0,0,0.24)" transform="translate(0,2)" />
          <path d="M36 82V56a24 24 0 0 1 48 0v26z" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
          <ellipse cx="60" cy="65" rx="14" ry="17" fill="rgba(20,40,34,0.68)" />
          <path d="M62 56a7 7 0 1 0 6 10 5.5 5.5 0 1 1-6-10z" fill="#ffffff" />
        </g>
      ) : (
        <g>
          <g transform="translate(0,2)" opacity="0.25">
            <circle cx="54" cy="54" r="18" fill="none" stroke="#000" strokeWidth="6" />
            <path d="M68 68l16 16" stroke="#000" strokeWidth="7" strokeLinecap="round" />
          </g>
          <circle cx="54" cy="54" r="18" fill="rgba(255,255,255,0.22)" stroke={`url(#${rimId})`} strokeWidth="5.2" />
          <path d="M68 68l16 16" stroke={`url(#${rimId})`} strokeWidth="6.2" strokeLinecap="round" />
          <path d="M54 44l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
}

export function EnamelMedal({
  badge,
  unlocked,
  size = 112,
}: {
  badge: SkinBadgeDef;
  unlocked: boolean;
  size?: number;
}) {
  if (!badge.imageSrc) {
    return (
      <div
        style={{ width: size, height: size }}
        className="relative flex items-center justify-center select-none"
      >
        <GoofyEnamelPin badge={badge} size={size} />
      </div>
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center select-none"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={badge.imageSrc}
        alt={badge.title}
        width={size}
        height={size}
        draggable={false}
        className={`h-full w-full object-contain mix-blend-multiply transition-all duration-300 ${
          unlocked
            ? "contrast-[1.03] saturate-[1.05]"
            : "grayscale opacity-45 contrast-[0.92] brightness-[1.04]"
        }`}
      />
    </div>
  );
}

export function BadgeCelebrationModal({
  badge,
  unlockedDate,
  onClose,
}: {
  badge: SkinBadgeDef;
  unlockedDate: string;
  onClose: () => void;
}) {
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const springRx = useSpring(rawRx, { stiffness: 280, damping: 22, mass: 0.7 });
  const springRy = useSpring(rawRy, { stiffness: 280, damping: 22, mass: 0.7 });
  const [scratchDone, setScratchDone] = useState(!badge.isSecret);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    trackOpticalGlare(e);
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRx.set(-py * 24);
    rawRy.set(px * 24);
  }

  function handlePointerLeave() {
    rawRx.set(0);
    rawRy.set(0);
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
      className="fixed inset-0 z-[130] flex items-center justify-center bg-canvas/80 p-5 backdrop-blur-2xl backdrop-saturate-180 sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ type: "spring", stiffness: 360, damping: 30, mass: 0.8 }}
        className={`relative flex max-h-[calc(100vh-3rem)] w-full max-w-lg flex-col items-center overflow-y-auto rounded-[32px] bg-surface/92 px-8 py-8 text-center ring-1 ring-black/[0.06] shadow-[0_28px_84px_rgba(29,29,31,0.18),inset_0_1px_0_rgba(255,255,255,0.96)] sm:max-w-xl sm:px-12 sm:py-10 ${
          badge.isSecret ? "shine-border-card shine-border-card--secret" : "shine-border-card"
        }`}
      >
        {scratchDone ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[32px]"
          >
            {CONFETTI_SPECS.map((c, idx) => (
              <span
                key={idx}
                className={`confetti-piece ${c.color} ${c.size}`}
                style={
                  {
                    "--tx": c.tx,
                    "--ty": c.ty,
                    "--rot": c.rot,
                    animationDelay: c.delay,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ) : null}

        <span
          className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium sm:text-sm ${
            badge.isSecret
              ? "bg-ink text-[var(--medal-gold-light)] shadow-[0_4px_14px_rgba(29,29,31,0.18)]"
              : "bg-mist text-primary"
          }`}
        >
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${
              badge.isSecret ? "bg-[var(--medal-gold-mid)]" : "bg-primary"
            }`}
          />
          {badge.isSecret
            ? scratchDone
              ? "✦ 隐藏款已揭晓 ✦"
              : "✦ 神秘盲盒 · 轻刮开启 ✦"
            : "新收藏已点亮"}
        </span>

        <div
          className="badge-stage relative z-10 my-7 flex items-center justify-center sm:my-8"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <span
            aria-hidden="true"
            className="medal-aura-pulse pointer-events-none absolute size-56 rounded-full bg-[radial-gradient(circle,rgba(230,184,92,0.28)_0%,rgba(0,113,227,0.14)_50%,transparent_72%)] sm:size-64"
          />
          {badge.isSecret ? (
            <ScratchReveal
              width={232}
              height={232}
              onComplete={() => setScratchDone(true)}
            >
              <motion.div
                layoutId={scratchDone ? `badge-medal-${badge.id}` : undefined}
                className="enamel-medal-wrap cursor-grab active:cursor-grabbing"
                style={{ rotateX: springRx, rotateY: springRy }}
              >
                <EnamelMedal badge={badge} unlocked size={224} />
                <span aria-hidden="true" className="enamel-sheen" />
              </motion.div>
            </ScratchReveal>
          ) : (
            <motion.div
              layoutId={`badge-medal-${badge.id}`}
              transition={{ type: "spring", stiffness: 320, damping: 28, mass: 0.75 }}
              className="enamel-medal-wrap cursor-grab active:cursor-grabbing"
              style={{ rotateX: springRx, rotateY: springRy }}
            >
              <EnamelMedal badge={badge} unlocked size={224} />
              <span aria-hidden="true" className="enamel-sheen" />
            </motion.div>
          )}
        </div>

        <motion.div
          initial={false}
          animate={
            scratchDone
              ? { opacity: 1, filter: "blur(0px)", y: 0 }
              : { opacity: 0.45, filter: "blur(7px)", y: 4 }
          }
          transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
          className="relative z-10 flex flex-col items-center"
        >
          <h2
            id="celebration-title"
            className="font-sans text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl"
          >
            {scratchDone ? `获得「${badge.title}」奖牌` : "神秘隐藏奖牌"}
          </h2>
          <p className="mt-1.5 text-xs font-medium tabular-nums text-ink-muted sm:text-sm">
            {badge.subtitle} · {unlockedDate}
          </p>

          <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-ink sm:text-base">
            “{badge.backQuote}”
          </p>
        </motion.div>

        <p className="relative z-10 mt-2.5 text-xs text-ink-muted">
          {scratchDone ? "滑动上方奖牌可欣赏金属珐琅光泽" : "用鼠标或手指轻刮上方涂层即可揭晓"}
        </p>

        <div className="relative z-10 mt-7 w-full max-w-xs">
          <button
            type="button"
            className={`${primaryButtonClass} w-full`}
            onClick={onClose}
          >
            收入陈列柜
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
