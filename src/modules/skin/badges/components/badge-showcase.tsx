"use client";

import Link from "next/link";
import { useId, useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import { useCheckinSession } from "@/modules/daily";
import { LiquidSegmentedTrack } from "@/shared/components/liquid-pagination";
import {
  primaryButtonClass,
  quietLinkClass,
  trackOpticalGlare,
} from "@/shared/content/ui";
import { useDailySkinLog } from "../../daily-log/components/daily-log-provider";
import { useRecordDraft } from "../../first-record/components/record-draft";
import { countFilledCells } from "../../first-record/lib/first-record";
import {
  DEMO_BADGES,
  DEMO_MONTH,
  DEMO_TODAY_DAY,
  DEMO_YEAR,
  INITIAL_RECORDED_DAYS,
  buildMonthCalendar,
  computeCurrentStreak,
  computeNextBadgeProgress,
  formatDemoDate,
  type BadgeId,
  type SkinBadgeDef,
} from "../lib/badges";

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"] as const;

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

function formatCompactBadgeDate(dateStr: string): string {
  const match = /^\d{4}-(\d{2}-\d{2})$/.exec(dateStr.trim());
  return match ? match[1] : dateStr;
}

function subscribeNoop() {
  return () => {};
}

function readRealTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/**
 * Sculpted Hard-Enamel Lapel Pin artwork for the 4 mischievous secret badges
 * (multi-stop metallic bezel + glossy kiln-fired enamel + bold embossed pin icon).
 */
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

      {/* Thick beveled metallic rim */}
      <circle cx="60" cy="60" r="54" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="47.5" fill="rgba(0,0,0,0.22)" />
      {/* Glossy enamel well */}
      <circle cx="60" cy="60" r="45.5" fill={`url(#${enamelId})`} />
      <circle cx="60" cy="60" r="41" fill="none" stroke={`url(#${rimId})`} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
      {/* Upper lacquer dome gloss */}
      <ellipse cx="60" cy="37" rx="31" ry="17" fill={`url(#${glossId})`} />

      {/* Playful embossed metallic lapel pin motif */}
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
          {/* Crowned lounging potato */}
          <ellipse cx="60" cy="70" rx="25" ry="15" fill="rgba(0,0,0,0.24)" transform="translate(0,2.5)" />
          <ellipse cx="60" cy="70" rx="25" ry="15" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" />
          <path d="M47 54l4-12 9 7 9-7 4 12z" fill={`url(#${rimId})`} stroke="rgba(255,255,255,0.8)" strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="52" cy="68" r="2.2" fill={rimStops[2]} />
          <circle cx="68" cy="68" r="2.2" fill={rimStops[2]} />
          <path d="M56 74q4 3 8 0" fill="none" stroke={rimStops[2]} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {/* 10x magnifying glass peeking at tiny star */}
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

/**
 * Collectible 3D Studio-Rendered Metallic Enamel Medal (or Sculpted Goofy Lapel Pin).
 */
function EnamelMedal({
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

function isWeekendInDemoMonth(day: number): boolean {
  const dow = new Date(DEMO_YEAR, DEMO_MONTH - 1, day).getDay();
  return dow === 0 || dow === 6;
}

function MedalCard({
  badge,
  unlockedDate,
  secretHintProgress,
  onCelebrate,
  onFlipRead,
  onPokeSecret,
}: {
  badge: SkinBadgeDef;
  unlockedDate: string | null;
  secretHintProgress?: string;
  onCelebrate: () => void;
  onFlipRead: () => void;
  onPokeSecret: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const unlocked = unlockedDate !== null;
  const hiddenSealed = Boolean(badge.isSecret && !unlocked);
  const isNoHint = Boolean(badge.noHint && !unlocked);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    trackOpticalGlare(e);
    if (!unlocked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 20, ry: px * 20 });
  }

  function openBack() {
    if (!unlocked) return;
    setFlipped(true);
    onFlipRead();
  }

  return (
    <article className="badge-stage flex flex-col">
      <div
        className={`badge-flipper h-full min-h-[278px] rounded-2xl ${
          flipped ? "is-flipped" : ""
        }`}
      >
        {/* Front */}
        <div
          className={`badge-face flex h-full flex-col items-center justify-between rounded-2xl p-4 text-center ring-1 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] ${
            hiddenSealed
              ? "bg-canvas/90 ring-black/[0.08]"
              : "bg-surface ring-black/[0.05]"
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2 text-[11px]">
            <span
              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 font-medium ${
                hiddenSealed
                  ? "bg-ink text-[var(--medal-gold-light)]"
                  : unlocked
                    ? badge.series === "隐藏限定"
                      ? "bg-accent-soft text-ink"
                      : "bg-mist text-primary"
                    : "bg-black/[0.045] text-ink-muted"
              }`}
            >
              {hiddenSealed ? "✦ 隐藏款" : badge.series}
            </span>
            <span className="truncate tabular-nums text-ink-muted">
              {unlocked ? formatCompactBadgeDate(unlockedDate) : hiddenSealed ? "神秘封存" : "待解锁"}
            </span>
          </div>

          <div
            className="relative my-3 flex items-center justify-center"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
          >
            {hiddenSealed ? (
              <button
                type="button"
                onClick={onPokeSecret}
                aria-label="神秘隐藏款，尚未揭晓"
                className="secret-mystery-seal grid size-[104px] cursor-pointer place-items-center transition-transform duration-150 active:scale-95"
              >
                <span className="font-sans text-3xl font-semibold text-[var(--medal-gold-light)]">
                  {isNoHint ? "???" : "?"}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openBack}
                aria-label={
                  unlocked
                    ? `${badge.title}，点击翻转看背面铭文`
                    : `${badge.title}，待解锁`
                }
                style={
                  unlocked
                    ? {
                        transform: `rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
                      }
                    : undefined
                }
                className={`enamel-medal-wrap bg-transparent p-0 ${
                  unlocked
                    ? "cursor-pointer"
                    : "enamel-medal-wrap--locked cursor-default"
                }`}
              >
                <EnamelMedal badge={badge} unlocked={unlocked} size={114} />
                {unlocked ? (
                  <span aria-hidden="true" className="enamel-sheen" />
                ) : null}
              </button>
            )}
          </div>

          <div className="w-full">
            <h3 className="font-sans text-[1rem] font-semibold tracking-[-0.015em] text-ink">
              {isNoHint ? "？？？" : hiddenSealed ? "神秘隐藏款" : badge.title}
            </h3>
            <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
              {isNoHint
                ? "无提示 · 搞怪彩蛋"
                : hiddenSealed
                  ? (secretHintProgress ?? "触发隐藏暗号即可揭晓真容")
                  : badge.subtitle}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {isNoHint
                ? "不告诉你怎么触发，随便乱点试试？"
                : hiddenSealed
                  ? badge.secretClue
                  : badge.condition}
            </p>
          </div>

          <div className="mt-3.5 w-full border-t border-black/[0.06] pt-2.5">
            {unlocked ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onPointerMove={trackOpticalGlare}
                  onClick={openBack}
                  className="optical-glass-btn inline-flex min-h-8 flex-1 cursor-pointer items-center justify-center px-2.5 text-xs font-medium text-primary"
                >
                  <span>翻转铭文</span>
                </button>
                <button
                  type="button"
                  onPointerMove={trackOpticalGlare}
                  onClick={onCelebrate}
                  className="optical-glass-btn inline-flex min-h-8 cursor-pointer items-center justify-center px-2.5 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  <span>重温</span>
                </button>
              </div>
            ) : isNoHint ? (
              <button
                type="button"
                onPointerMove={trackOpticalGlare}
                onClick={onPokeSecret}
                className="optical-glass-btn inline-flex min-h-8 w-full cursor-pointer items-center justify-center px-3 text-xs font-medium text-ink-muted hover:text-ink"
              >
                <span>别点我</span>
              </button>
            ) : (
              <button
                type="button"
                onPointerMove={trackOpticalGlare}
                onClick={onCelebrate}
                className="optical-glass-btn inline-flex min-h-8 w-full cursor-pointer items-center justify-center px-3 text-xs font-medium text-ink"
              >
                <span>{hiddenSealed ? "直接揭晓隐藏款" : "预览解锁庆祝"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Engraved Metal Back Face */}
        <div className="badge-face badge-face--back absolute inset-0 flex h-full flex-col items-center justify-between rounded-2xl bg-surface p-5 text-center ring-1 ring-black/[0.08] shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
          <div className="flex w-full items-center justify-between text-[11px] text-ink-muted">
            <span className="font-semibold text-primary">{badge.title}</span>
            <span className="tabular-nums">{unlockedDate ?? "本次访问"}</span>
          </div>

          <div className="my-auto px-1">
            <p className="text-[0.9375rem] font-medium leading-relaxed text-ink">
              “{badge.backQuote}”
            </p>
            <p className="mt-3 text-[11px] tracking-wide text-ink-muted">
              MIKEE · 理解而非焦虑
            </p>
          </div>

          <button
            type="button"
            onPointerMove={trackOpticalGlare}
            onClick={() => setFlipped(false)}
            className="optical-glass-btn inline-flex min-h-8 w-full cursor-pointer items-center justify-center px-3 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <span>翻回奖牌正面</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function BadgeCelebrationModal({
  badge,
  unlockedDate,
  onClose,
}: {
  badge: SkinBadgeDef;
  unlockedDate: string;
  onClose: () => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    trackOpticalGlare(e);
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 22, ry: px * 22 });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 p-5 backdrop-blur-2xl backdrop-saturate-180"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[calc(100vh-2.5rem)] w-full max-w-md flex-col items-center overflow-y-auto rounded-3xl bg-surface/90 px-7 py-7 text-center ring-1 ring-black/[0.06] shadow-[0_24px_70px_rgba(29,29,31,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] sm:px-9 sm:py-9">
        {/* Subtle Minimalist Confetti Drift */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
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

        <span
          className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium ${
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
          {badge.isSecret ? "✦ 隐藏款已揭晓 ✦" : "新收藏已点亮"}
        </span>

        {/* Interactive 3D Enamel Medal Zoom Stage */}
        <div
          className="badge-stage relative z-10 my-5 flex items-center justify-center"
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        >
          <span
            aria-hidden="true"
            className="medal-aura-pulse pointer-events-none absolute size-44 rounded-full bg-[radial-gradient(circle,rgba(230,184,92,0.24)_0%,rgba(0,113,227,0.12)_50%,transparent_72%)]"
          />
          <div
            className="medal-celebrate-in enamel-medal-wrap cursor-grab active:cursor-grabbing"
            style={{
              transform: `rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
            }}
          >
            <EnamelMedal badge={badge} unlocked size={188} />
            <span aria-hidden="true" className="enamel-sheen" />
          </div>
        </div>

        <h2
          id="celebration-title"
          className="relative z-10 font-sans text-2xl font-semibold tracking-[-0.025em] text-ink"
        >
          获得「{badge.title}」奖牌
        </h2>
        <p className="relative z-10 mt-1 text-xs font-medium tabular-nums text-ink-muted">
          {badge.subtitle} · {unlockedDate}
        </p>

        <p className="relative z-10 mt-5 max-w-xs text-[0.9375rem] leading-relaxed text-ink">
          “{badge.backQuote}”
        </p>
        <p className="relative z-10 mt-2 text-xs text-ink-muted">
          滑动上方奖牌可欣赏金属珐琅光泽
        </p>

        <div className="relative z-10 mt-6 w-full">
          <button
            type="button"
            className={`${primaryButtonClass} w-full`}
            onClick={onClose}
          >
            收入陈列柜
          </button>
        </div>
      </div>
    </div>
  );
}

export function BadgeShowcase() {
  const { records: checkinRecords } = useCheckinSession();
  const { daysByDate } = useDailySkinLog();
  const { draft: firstRecordDraft } = useRecordDraft();

  const realTodayIso = useSyncExternalStore(
    subscribeNoop,
    readRealTodayIso,
    () => `${DEMO_YEAR}-${String(DEMO_MONTH).padStart(2, "0")}-${String(DEMO_TODAY_DAY).padStart(2, "0")}`,
  );
  const [activeYear, activeMonth, activeTodayDay] = useMemo(() => {
    const [y, m, d] = realTodayIso.split("-").map(Number);
    return [y || DEMO_YEAR, m || DEMO_MONTH, d || DEMO_TODAY_DAY];
  }, [realTodayIso]);

  const realStats = useMemo(() => {
    const dateSet = new Set<string>();
    let hasHonestUncertain = false;

    for (const rec of checkinRecords) {
      dateSet.add(rec.localDate);
      if (rec.mood?.unclear || rec.mood?.declined) {
        hasHonestUncertain = true;
      }
      if (rec.exercise?.status === "unclear") {
        hasHonestUncertain = true;
      }
    }

    for (const [date, dayObj] of Object.entries(daysByDate)) {
      const stats = countFilledCells(dayObj.cells);
      if (stats.counted > 0 || stats.uncertain > 0 || dayObj.entries.length > 0) {
        dateSet.add(date);
      }
      if (stats.uncertain > 0) hasHonestUncertain = true;
    }

    const firstStats = countFilledCells(firstRecordDraft.cells);
    const hasFirstRecord = firstStats.counted > 0 || firstStats.uncertain > 0;
    if (firstStats.uncertain > 0) hasHonestUncertain = true;

    const monthPrefix = `${activeYear}-${String(activeMonth).padStart(2, "0")}-`;
    const monthDays = new Set<number>();
    const sortedDates = [...dateSet].sort();
    for (const date of sortedDates) {
      if (date.startsWith(monthPrefix)) {
        const dayNum = Number(date.slice(8, 10));
        if (Number.isFinite(dayNum)) monthDays.add(dayNum);
      }
    }

    return {
      hasRealData: dateSet.size > 0 || hasFirstRecord,
      sortedDates,
      monthDays,
      totalUniqueDays: dateSet.size,
      firstDate: sortedDates[0] ?? realTodayIso,
      hasHonestUncertain,
    };
  }, [checkinRecords, daysByDate, firstRecordDraft.cells, activeYear, activeMonth, realTodayIso]);

  const [demoRecordedDays, setRecordedDays] = useState<Set<number>>(
    () => new Set(INITIAL_RECORDED_DAYS),
  );
  const [manualUnlocked, setManualUnlocked] = useState<
    Partial<Record<BadgeId, string>>
  >({});
  const [filter, setFilter] = useState<"all" | "unlocked" | "locked" | "secret">("all");
  const [flippedReadIds, setFlippedReadIds] = useState<Set<BadgeId>>(() => new Set());
  const [pokeCount, setPokeCount] = useState(0);
  const [lastClickedDay, setLastClickedDay] = useState<number | null>(null);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [celebrating, setCelebrating] = useState<{
    badge: SkinBadgeDef;
    date: string;
  } | null>(null);

  const recordedDays = realStats.hasRealData ? realStats.monthDays : demoRecordedDays;
  const displayTodayDay = realStats.hasRealData ? activeTodayDay : DEMO_TODAY_DAY;
  const displayYear = realStats.hasRealData ? activeYear : DEMO_YEAR;
  const displayMonth = realStats.hasRealData ? activeMonth : DEMO_MONTH;

  const calendarCells = useMemo(
    () => buildMonthCalendar(displayYear, displayMonth, displayTodayDay),
    [displayYear, displayMonth, displayTodayDay],
  );

  const streak = useMemo(
    () => computeCurrentStreak(recordedDays, displayTodayDay),
    [recordedDays, displayTodayDay],
  );
  const totalDays = realStats.hasRealData ? realStats.totalUniqueDays : recordedDays.size;

  // Derive unlocked map from real IndexedDB records (or interactive demo days when empty)
  const unlockedMap = useMemo(() => {
    const map = {} as Record<BadgeId, string | null>;
    for (const b of DEMO_BADGES) {
      if (manualUnlocked[b.id]) {
        map[b.id] = manualUnlocked[b.id] ?? null;
      } else if (realStats.hasRealData && b.id === "first-glimpse") {
        map[b.id] = realStats.firstDate;
      } else if (realStats.hasRealData && b.id === "honest-mirror" && realStats.hasHonestUncertain) {
        map[b.id] = realTodayIso;
      } else if (!realStats.hasRealData && b.defaultUnlockedDate) {
        map[b.id] = b.defaultUnlockedDate;
      } else if (b.goalKind === "streak" && b.goalTarget && streak >= b.goalTarget) {
        map[b.id] = realStats.hasRealData ? realTodayIso : formatDemoDate(DEMO_TODAY_DAY);
      } else if (b.goalKind === "total" && b.goalTarget && totalDays >= b.goalTarget) {
        map[b.id] = realStats.hasRealData ? realTodayIso : formatDemoDate(DEMO_TODAY_DAY);
      } else {
        map[b.id] = null;
      }
    }
    return map;
  }, [manualUnlocked, realStats, realTodayIso, streak, totalDays]);

  const unlockedIds = useMemo(
    () =>
      new Set(
        (Object.entries(unlockedMap) as [BadgeId, string | null][])
          .filter(([, v]) => v !== null)
          .map(([k]) => k),
      ),
    [unlockedMap],
  );

  const nextProgress = useMemo(
    () => computeNextBadgeProgress(DEMO_BADGES, unlockedIds, streak, totalDays),
    [unlockedIds, streak, totalDays],
  );

  const weekendCount = useMemo(
    () =>
      Array.from(recordedDays).filter((d) => isWeekendInDemoMonth(d)).length,
    [recordedDays],
  );

  const secretCount = useMemo(
    () => DEMO_BADGES.filter((b) => b.isSecret).length,
    [],
  );

  const visibleBadges = useMemo(() => {
    if (filter === "unlocked") return DEMO_BADGES.filter((b) => unlockedIds.has(b.id));
    if (filter === "locked") return DEMO_BADGES.filter((b) => !unlockedIds.has(b.id));
    if (filter === "secret") return DEMO_BADGES.filter((b) => b.isSecret);
    return DEMO_BADGES;
  }, [filter, unlockedIds]);

  function unlockSecretIfNeeded(id: BadgeId, currentUnlocked: Set<BadgeId>) {
    if (currentUnlocked.has(id)) return false;
    const found = DEMO_BADGES.find((b) => b.id === id);
    if (!found) return false;
    const todayStr = formatDemoDate(DEMO_TODAY_DAY);
    setManualUnlocked((prev) => ({ ...prev, [id]: todayStr }));
    setCelebrating({ badge: found, date: todayStr });
    return true;
  }

  function checkAndCelebrate(nextDays: Set<number>, didUncheck = false) {
    const nextStreak = computeCurrentStreak(nextDays, DEMO_TODAY_DAY);
    const nextTotal = nextDays.size;
    const nextWeekends = Array.from(nextDays).filter((d) =>
      isWeekendInDemoMonth(d),
    ).length;

    // 1. Secret Easter Egg: Unchecking a day triggers "今天允许发呆"
    if (didUncheck && unlockSecretIfNeeded("soft-pause", unlockedIds)) {
      return;
    }

    // 2. Secret Easter Egg: 2 weekend days checked triggers "午夜流星"
    if (nextWeekends >= 2 && unlockSecretIfNeeded("midnight-meteor", unlockedIds)) {
      return;
    }

    // 3. Regular streak / total milestones
    for (const b of DEMO_BADGES) {
      if (unlockedIds.has(b.id)) continue;
      const reached =
        (b.goalKind === "streak" && b.goalTarget != null && nextStreak >= b.goalTarget) ||
        (b.goalKind === "total" && b.goalTarget != null && nextTotal >= b.goalTarget);
      if (reached) {
        const todayStr = formatDemoDate(DEMO_TODAY_DAY);
        setManualUnlocked((prev) => ({ ...prev, [b.id]: todayStr }));
        setCelebrating({ badge: b, date: todayStr });
        return;
      }
    }
  }

  function handleFlipRead(id: BadgeId) {
    const next = new Set(flippedReadIds);
    next.add(id);
    setFlippedReadIds(next);
    if (next.size >= 2) {
      unlockSecretIfNeeded("time-keeper", unlockedIds);
    }
  }

  function handlePokeSecret() {
    const next = pokeCount + 1;
    setPokeCount(next);
    if (next >= 3) {
      unlockSecretIfNeeded("poke-addict", unlockedIds);
    }
  }

  function handleFilterChange(nextFilter: "all" | "unlocked" | "locked" | "secret") {
    setFilter(nextFilter);
    const next = tabSwitchCount + 1;
    setTabSwitchCount(next);
    if (next >= 3) {
      unlockSecretIfNeeded("microscope-detective", unlockedIds);
    }
  }

  function toggleDay(day: number) {
    const next = new Set(recordedDays);
    const didUncheck = next.has(day);
    if (didUncheck) next.delete(day);
    else next.add(day);
    setRecordedDays(next);

    // Goofy Easter Egg: Clicking the exact same calendar day twice in a row triggers "反悔大师"
    if (lastClickedDay === day) {
      setLastClickedDay(null);
      if (unlockSecretIfNeeded("indecisive-master", unlockedIds)) return;
    } else {
      setLastClickedDay(day);
    }

    checkAndCelebrate(next, didUncheck);
  }

  function handleQuickCheckin() {
    const next = new Set(recordedDays);
    if (!next.has(DEMO_TODAY_DAY)) {
      next.add(DEMO_TODAY_DAY);
    } else {
      // Find the earliest unrecorded day directly before the current streak to extend it by +1
      let cursor = DEMO_TODAY_DAY;
      while (cursor >= 1 && next.has(cursor)) cursor -= 1;
      if (cursor >= 1) next.add(cursor);
    }
    setRecordedDays(next);
    checkAndCelebrate(next);
  }

  function handleCelebrateBadge(badge: SkinBadgeDef) {
    const date = unlockedMap[badge.id] ?? formatDemoDate(DEMO_TODAY_DAY);
    const newlyUnlocked = !unlockedMap[badge.id];
    if (newlyUnlocked) {
      setManualUnlocked((prev) => ({ ...prev, [badge.id]: date }));
      // If unlocking this badge brings total unlocked to 7, also unlock ultimate secret
      if (
        badge.id !== "thirty-days-legend" &&
        !unlockedIds.has("thirty-days-legend") &&
        unlockedIds.size + 1 >= 7
      ) {
        setManualUnlocked((prev) => ({
          ...prev,
          [badge.id]: date,
          "thirty-days-legend": date,
        }));
      }
    }
    setCelebrating({ badge, date });
  }

  function handleReset() {
    setRecordedDays(new Set(INITIAL_RECORDED_DAYS));
    setFlippedReadIds(new Set());
    setPokeCount(0);
    setLastClickedDay(null);
    setTabSwitchCount(0);
    const initial: Partial<Record<BadgeId, string>> = {};
    for (const b of DEMO_BADGES) {
      if (b.defaultUnlockedDate) initial[b.id] = b.defaultUnlockedDate;
    }
    // Goofy Easter Egg: Hitting Reset unlocks "摸鱼艺术家" and celebrates it!
    const slacker = DEMO_BADGES.find((b) => b.id === "slacker-artist");
    if (slacker && !unlockedIds.has("slacker-artist")) {
      const todayStr = formatDemoDate(DEMO_TODAY_DAY);
      initial["slacker-artist"] = todayStr;
      setManualUnlocked(initial);
      setCelebrating({ badge: slacker, date: todayStr });
      return;
    }
    setManualUnlocked(initial);
    setCelebrating(null);
  }

  function secretHintFor(badge: SkinBadgeDef): string | undefined {
    if (!badge.isSecret || badge.noHint) return undefined;
    if (badge.id === "time-keeper") {
      return `已翻阅铭文 ${Math.min(2, flippedReadIds.size)} / 2`;
    }
    if (badge.id === "midnight-meteor") {
      return `已点亮周末 ${Math.min(2, weekendCount)} / 2`;
    }
    if (badge.id === "thirty-days-legend") {
      return `已收藏 ${Math.min(7, unlockedIds.size)} / 7 枚`;
    }
    return "隐藏彩蛋 · 等待邂逅";
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-12">
      {/* Left Column: Streak + Next Medal Progress + Monthly Calendar */}
      <aside className="flex flex-col gap-5 lg:col-span-5">
        {/* Streak & Next Badge Progress Card */}
        <section className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-ink-muted">当前连续记录</p>
              <p className="mt-1 font-sans text-4xl font-semibold tabular-nums tracking-[-0.03em] text-ink">
                {streak}
                <span className="ml-1.5 text-base font-medium text-ink-muted">
                  天
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-ink-muted">本月累计</p>
              <p className="mt-1 font-sans text-2xl font-semibold tabular-nums tracking-[-0.02em] text-primary">
                {totalDays}
                <span className="ml-1 text-sm font-normal text-ink-muted">天</span>
              </p>
            </div>
          </div>

          <div className="optical-hairline my-4" />

          {nextProgress ? (
            <div className="flex items-center gap-3.5">
              <div className="shrink-0">
                <EnamelMedal badge={nextProgress.badge} unlocked={false} size={56} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">
                    距离「{nextProgress.badge.title}」
                  </span>
                  <span className="font-semibold tabular-nums text-primary">
                    还差 {nextProgress.remaining} 天
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/[0.05]">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500 ease-[cubic-bezier(0.34,1.42,0.64,1)]"
                    style={{ width: `${nextProgress.percent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] tabular-nums text-ink-muted">
                  进度 {nextProgress.current} / {nextProgress.target} 天 · 断签也不清零累计足迹
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm font-medium text-primary">
              本月里程碑奖牌已全部点亮，谢谢你温柔陪伴自己。
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2.5">
            {realStats.hasRealData ? (
              <>
                <Link href="/skin/daily" className={`${primaryButtonClass} flex-1 justify-center`}>
                  记录今日皮肤
                </Link>
                <Link href="/checkin" className={quietLinkClass}>
                  <span>日常打卡</span>
                </Link>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={`${primaryButtonClass} flex-1`}
                  onClick={handleQuickCheckin}
                >
                  {recordedDays.has(DEMO_TODAY_DAY)
                    ? "补记 1 天推进连签 (+1)"
                    : "模拟今日打卡 (+1 天)"}
                </button>
                <button
                  type="button"
                  onPointerMove={trackOpticalGlare}
                  className={quietLinkClass}
                  onClick={handleReset}
                >
                  <span>重置</span>
                </button>
              </>
            )}
          </div>
        </section>

        {/* Monthly Check-in Calendar Card */}
        <section
          aria-labelledby="month-calendar-heading"
          className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="month-calendar-heading"
              className="font-sans text-[1.0625rem] font-semibold tracking-[-0.015em] text-ink"
            >
              {displayYear} 年 {displayMonth} 月打卡日历
            </h2>
            <span className="text-xs text-ink-muted">
              {realStats.hasRealData ? "已同步本机真实记录" : "示例预览 · 点击日期可模拟补记"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAYS.map((w) => (
              <span
                key={w}
                className="pb-1 text-[11px] font-medium text-ink-muted"
              >
                {w}
              </span>
            ))}

            {calendarCells.map((cell, idx) => {
              if (cell.day === null) {
                return <span key={`blank-${idx}`} className="h-9" />;
              }
              const checked = recordedDays.has(cell.day);
              return (
                <button
                  key={cell.day}
                  type="button"
                  disabled={cell.isFuture}
                  aria-pressed={checked}
                  aria-label={`${DEMO_MONTH}月${cell.day}日${checked ? "已打卡" : "未记录"}`}
                  onClick={() => toggleDay(cell.day as number)}
                  className={`relative flex h-9 flex-col items-center justify-center rounded-xl text-xs font-medium tabular-nums transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    cell.isFuture
                      ? "cursor-default text-ink-muted/35"
                      : checked
                        ? "cursor-pointer bg-primary text-surface shadow-[0_2px_6px_rgba(0,113,227,0.22)] active:scale-95"
                        : cell.isToday
                          ? "cursor-pointer bg-mist text-primary ring-1 ring-primary/40 hover:bg-primary/10 active:scale-95"
                          : "cursor-pointer bg-black/[0.03] text-ink-muted hover:bg-black/[0.06] hover:text-ink active:scale-95"
                  }`}
                >
                  <span>{cell.day}</span>
                  {cell.isToday && !checked ? (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 size-1 rounded-full bg-primary"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-primary" />
              已记录
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-mist ring-1 ring-primary/40" />
              今天（12/19）
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-black/[0.06]" />
              自然留白
            </span>
          </div>
        </section>
      </aside>

      {/* Right Column: Enamel Medal Collection Wall */}
      <section
        aria-labelledby="medal-wall-heading"
        className="flex flex-col rounded-2xl bg-surface/75 p-5 ring-1 ring-black/[0.05] backdrop-blur-xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6 lg:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="medal-wall-heading"
              className="font-sans text-xl font-semibold tracking-[-0.02em] text-ink"
            >
              金属珐琅陈列柜
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              悬停赏玩金属镶边与光泽 · 点击翻转铭文 · 模拟连签解锁全屏庆祝
            </p>
          </div>

          <LiquidSegmentedTrack
            ariaLabel="筛选徽章状态"
            activeId={filter}
            options={[
              { id: "all", label: `全部 ${DEMO_BADGES.length}` },
              { id: "unlocked", label: `已获得 ${unlockedIds.size}` },
              { id: "locked", label: `待解锁 ${DEMO_BADGES.length - unlockedIds.size}` },
              { id: "secret", label: `隐藏款 ${secretCount}` },
            ]}
            onSelect={(id) =>
              handleFilterChange(id as "all" | "unlocked" | "locked" | "secret")
            }
          />
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleBadges.map((badge) => (
            <MedalCard
              key={badge.id}
              badge={badge}
              unlockedDate={unlockedMap[badge.id]}
              secretHintProgress={secretHintFor(badge)}
              onCelebrate={() => handleCelebrateBadge(badge)}
              onFlipRead={() => handleFlipRead(badge.id)}
              onPokeSecret={handlePokeSecret}
            />
          ))}
        </div>
      </section>

      {celebrating ? (
        <BadgeCelebrationModal
          badge={celebrating.badge}
          unlockedDate={celebrating.date}
          onClose={() => setCelebrating(null)}
        />
      ) : null}
    </div>
  );
}
