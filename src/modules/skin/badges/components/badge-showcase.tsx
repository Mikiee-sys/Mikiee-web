"use client";

import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useMemo, useState } from "react";
import { LiquidSegmentedTrack } from "@/shared/components/liquid-pagination";
import {
  primaryButtonClass,
  quietLinkClass,
  trackOpticalGlare,
} from "@/shared/content/ui";
import {
  DEMO_BADGES,
  buildMonthCalendar,
  computeNextBadgeProgress,
  type BadgeId,
  type SkinBadgeDef,
} from "../lib/badges";
import { EnamelMedal } from "./badge-medal-ui";
import { useBadgeUnlock } from "./badge-unlock-provider";

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"] as const;

function formatCompactBadgeDate(dateStr: string): string {
  const match = /^\d{4}-(\d{2}-\d{2})$/.exec(dateStr.trim());
  return match ? match[1] : dateStr;
}

function MedalCard({
  badge,
  unlockedDate,
  secretHintProgress,
  onReplay,
  onFlipRead,
  onPokeSecret,
}: {
  badge: SkinBadgeDef;
  unlockedDate: string | null;
  secretHintProgress?: string;
  onReplay: () => void;
  onFlipRead: () => void;
  onPokeSecret: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const springRx = useSpring(rawRx, { stiffness: 320, damping: 24, mass: 0.6 });
  const springRy = useSpring(rawRy, { stiffness: 320, damping: 24, mass: 0.6 });
  const unlocked = unlockedDate !== null;
  const hiddenSealed = Boolean(badge.isSecret && !unlocked);
  const isNoHint = Boolean(badge.noHint && !unlocked);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    trackOpticalGlare(e);
    if (!unlocked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRx.set(-py * 22);
    rawRy.set(px * 22);
  }

  function handlePointerLeave() {
    rawRx.set(0);
    rawRy.set(0);
  }

  function openBack() {
    if (!unlocked) return;
    setFlipped(true);
    onFlipRead();
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.92, filter: "blur(4px)" }}
      transition={{
        layout: { type: "spring", stiffness: 360, damping: 32 },
        opacity: { duration: 0.22 },
        scale: { type: "spring", stiffness: 380, damping: 28 },
        filter: { duration: 0.24 },
      }}
      className="badge-stage flex flex-col"
    >
      <div
        className={`badge-flipper h-full min-h-[278px] rounded-2xl ${
          flipped ? "is-flipped" : ""
        }`}
      >
        {/* Front */}
        <div
          className={`badge-face flex h-full flex-col items-center justify-between rounded-2xl p-4 text-center ring-1 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] ${
            hiddenSealed
              ? "shine-border-card shine-border-card--secret bg-canvas/90 ring-black/[0.08]"
              : unlocked
                ? badge.isSecret
                  ? "shine-border-card shine-border-card--secret bg-surface ring-black/[0.05]"
                  : "shine-border-card bg-surface ring-black/[0.05]"
                : "bg-surface ring-black/[0.05]"
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2 text-[11px]">
            <span
              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 font-medium ${
                hiddenSealed
                  ? "bg-ink text-[var(--medal-gold-light)]"
                  : unlocked
                    ? badge.series === "隐藏限定" || badge.series === "搞怪隐藏"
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
            onPointerLeave={handlePointerLeave}
          >
            {hiddenSealed ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onPokeSecret}
                aria-label="神秘隐藏款，尚未揭晓"
                className="secret-mystery-seal grid size-[104px] cursor-pointer place-items-center"
              >
                <span className="font-sans text-3xl font-semibold text-[var(--medal-gold-light)]">
                  {isNoHint ? "???" : "?"}
                </span>
              </motion.button>
            ) : (
              <motion.button
                type="button"
                layoutId={unlocked ? `badge-medal-${badge.id}` : undefined}
                whileTap={unlocked ? { scale: 0.95 } : undefined}
                onClick={openBack}
                aria-label={
                  unlocked
                    ? `${badge.title}，点击翻转看背面铭文`
                    : `${badge.title}，待解锁`
                }
                style={unlocked ? { rotateX: springRx, rotateY: springRy } : undefined}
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
              </motion.button>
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
                  ? (secretHintProgress ?? "触发隐藏暗号即可自动点亮")
                  : badge.subtitle}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {isNoHint
                ? "不告诉你怎么触发，慢慢探索吧。"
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
                  onClick={onReplay}
                  className="optical-glass-btn inline-flex min-h-8 cursor-pointer items-center justify-center px-2.5 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  <span>重温</span>
                </button>
              </div>
            ) : (
              <p className="py-1 text-[11px] font-medium text-ink-muted/80">
                {hiddenSealed ? "完成对应体验后自动揭晓" : "在记录或互动中自然解锁"}
              </p>
            )}
          </div>
        </div>

        {/* Engraved Metal Back Face */}
        <div className="badge-face badge-face--back absolute inset-0 flex h-full flex-col items-center justify-between rounded-2xl bg-surface p-5 text-center ring-1 ring-black/[0.08] shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
          <div className="flex w-full items-center justify-between text-[11px] text-ink-muted">
            <span className="font-semibold text-primary">{badge.title}</span>
            <span className="tabular-nums">{unlockedDate ?? ""}</span>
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
    </motion.article>
  );
}

export function BadgeShowcase() {
  const { unlockedMap, realStats, unlockBadge, celebrateBadge } = useBadgeUnlock();

  const [filter, setFilter] = useState<"all" | "unlocked" | "locked" | "secret">("all");
  const [flippedReadIds, setFlippedReadIds] = useState<Set<BadgeId>>(() => new Set());
  const [pokeCount, setPokeCount] = useState(0);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);

  const calendarCells = useMemo(
    () => buildMonthCalendar(realStats.year, realStats.month, realStats.todayDay),
    [realStats.year, realStats.month, realStats.todayDay],
  );

  const unlockedIds = useMemo(
    () =>
      new Set(
        DEMO_BADGES.filter((b) => Boolean(unlockedMap[b.id])).map((b) => b.id),
      ),
    [unlockedMap],
  );

  const secretCount = useMemo(
    () => DEMO_BADGES.filter((b) => b.isSecret).length,
    [],
  );

  const nextProgress = useMemo(
    () =>
      computeNextBadgeProgress(
        DEMO_BADGES,
        unlockedIds,
        realStats.streak,
        realStats.totalUniqueDays,
      ),
    [unlockedIds, realStats.streak, realStats.totalUniqueDays],
  );

  const visibleBadges = useMemo(() => {
    if (filter === "unlocked") return DEMO_BADGES.filter((b) => unlockedIds.has(b.id));
    if (filter === "locked") return DEMO_BADGES.filter((b) => !unlockedIds.has(b.id));
    if (filter === "secret") return DEMO_BADGES.filter((b) => b.isSecret);
    return DEMO_BADGES;
  }, [filter, unlockedIds]);

  function handleFlipRead(badgeId: BadgeId) {
    if (flippedReadIds.has(badgeId)) return;
    const next = new Set(flippedReadIds);
    next.add(badgeId);
    setFlippedReadIds(next);
    if (next.size >= 2 && !unlockedMap["time-keeper"]) {
      unlockBadge("time-keeper");
    }
  }

  function handlePokeSecret() {
    const next = pokeCount + 1;
    setPokeCount(next);
    if (next >= 3 && !unlockedMap["poke-addict"]) {
      unlockBadge("poke-addict");
    }
  }

  function handleFilterChange(nextFilter: "all" | "unlocked" | "locked" | "secret") {
    if (nextFilter === filter) return;
    setFilter(nextFilter);
    const nextCount = tabSwitchCount + 1;
    setTabSwitchCount(nextCount);
    if (nextCount >= 3 && !unlockedMap["microscope-detective"]) {
      unlockBadge("microscope-detective");
    }
  }

  function secretHintFor(badge: SkinBadgeDef): string | undefined {
    if (!badge.isSecret || badge.noHint) return undefined;
    if (badge.id === "time-keeper") {
      return `已翻阅铭文 ${Math.min(2, flippedReadIds.size)} / 2`;
    }
    if (badge.id === "thirty-days-legend") {
      return `已点亮 ${Math.min(7, unlockedIds.size)} / 7`;
    }
    return undefined;
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left Column: Real Streak Summary + Read-only Monthly Calendar */}
      <div className="flex flex-col gap-5 lg:col-span-5">
        <section
          aria-labelledby="streak-summary-heading"
          className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="streak-summary-heading"
                className="font-sans text-xs font-medium text-ink-muted"
              >
                当前连续记录
              </h2>
              <p className="mt-1 flex items-baseline gap-1.5 text-ink">
                <span className="font-sans text-4xl font-semibold tracking-[-0.03em] tabular-nums">
                  {realStats.streak}
                </span>
                <span className="text-sm font-medium text-ink-muted">天</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-ink-muted">本月累计</p>
              <p className="mt-1 font-sans text-2xl font-semibold tabular-nums text-primary">
                {realStats.monthDays.size}
                <span className="ml-1 text-xs font-medium text-ink-muted">天</span>
              </p>
            </div>
          </div>

          {nextProgress ? (
            <div className="mt-5 flex items-center gap-3.5 rounded-xl bg-canvas p-3.5 ring-1 ring-black/[0.04]">
              <EnamelMedal badge={nextProgress.badge} unlocked={false} size={50} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-ink">
                    距离「{nextProgress.badge.title}」
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-primary">
                    还差 {nextProgress.remaining} 天
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06]">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
                    style={{ width: `${nextProgress.percent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-ink-muted tabular-nums">
                  进度 {nextProgress.current} / {nextProgress.target} 天 · 断签也不清零已获得徽章
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-mist px-3.5 py-3 text-xs font-medium text-primary">
              常规里程碑徽章已全部点亮，可以继续探索隐藏彩蛋。
            </p>
          )}

          {/* Natural record entry links (no fake simulate buttons!) */}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/skin/daily" className={`${primaryButtonClass} flex-1 text-center`}>
              去记录今日皮肤
            </Link>
            <Link href="/checkin" className={quietLinkClass}>
              日常打卡
            </Link>
          </div>
        </section>

        {/* Read-only Monthly Check-in Calendar Card */}
        <section
          aria-labelledby="month-calendar-heading"
          className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="month-calendar-heading"
              className="font-sans text-[1.0625rem] font-semibold tracking-[-0.015em] text-ink"
            >
              {realStats.year} 年 {realStats.month} 月记录足迹
            </h2>
            <span className="text-xs text-ink-muted">
              {realStats.hasRealData ? "已同步真实记录" : "暂无记录"}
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
              const checked = realStats.monthDays.has(cell.day);
              return (
                <div
                  key={cell.day}
                  aria-label={`${realStats.month}月${cell.day}日${checked ? "已记录" : "未记录"}`}
                  className={`relative flex h-9 flex-col items-center justify-center rounded-xl text-xs font-medium tabular-nums ${
                    cell.isFuture
                      ? "text-ink-muted/35"
                      : checked
                        ? "bg-primary text-surface shadow-[0_2px_6px_rgba(0,113,227,0.22)]"
                        : cell.isToday
                          ? "bg-mist text-primary ring-1 ring-primary/40"
                          : "bg-black/[0.03] text-ink-muted"
                  }`}
                >
                  <span>{cell.day}</span>
                  {cell.isToday && !checked ? (
                    <span
                      aria-hidden="true"
                      className="mt-0.5 size-1 rounded-full bg-primary"
                    />
                  ) : null}
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            这里只展示你的真实记录足迹；完成每日记录、皮肤自查或社区温和互动时，对应徽章会在当下自动点亮。
          </p>
        </section>
      </div>

      {/* Right Column: Pure Showcase Cabinet */}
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
              完成记录或互动时自动解锁 · 已获得徽章可悬停赏玩、翻转铭文或重温庆祝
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

        <motion.div
          layout
          className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleBadges.length > 0 ? (
              visibleBadges.map((badge) => (
                <MedalCard
                  key={badge.id}
                  badge={badge}
                  unlockedDate={unlockedMap[badge.id] ?? null}
                  secretHintProgress={secretHintFor(badge)}
                  onReplay={() => celebrateBadge(badge, unlockedMap[badge.id])}
                  onFlipRead={() => handleFlipRead(badge.id)}
                  onPokeSecret={handlePokeSecret}
                />
              ))
            ) : (
              <motion.div
                key="empty-cabinet"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="col-span-full rounded-2xl border border-dashed border-line bg-surface/65 px-6 py-12 text-center"
              >
                <p className="text-sm font-semibold text-ink">
                  陈列柜还空着，等你的第一枚微光
                </p>
                <p className="mt-1.5 text-xs text-ink-muted">
                  去完成一次皮肤记录、日常打卡，或在社区留下一句温和回应，徽章会当场为你点亮。
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Link href="/skin/daily" className={primaryButtonClass}>
                    去记录皮肤
                  </Link>
                  <Link href="/community" className={quietLinkClass}>
                    逛逛社区
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
}
