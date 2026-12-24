"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { summarizeSkinDaysByDate, useDailySkinLog } from "@/modules/skin";
import { useCheckinSession } from "../../shared/components/checkin-session";
import { useVisitToday } from "../../shared/components/visit-clock";
import {
  MOOD_LABEL,
  RANGE_OPTIONS,
  buildTrends,
  isRangeKey,
  type Comparison,
  type DayPoint,
  type RangeKey,
  type TrendsResult,
} from "../lib/analysis";
import { formatMinutes } from "../../shared/lib/date";
import { OpticalBackLink } from "@/shared/components/optical-back-link";
import { labels, quietLinkClass, trackOpticalGlare } from "@/shared/content/ui";
import {
  CycleCard,
  DietCard,
  HydrationCard,
  TriggersCard,
} from "./extra-trend-cards";
import { downloadSkinReportPdf } from "../lib/export-skin-pdf";

const RANGE_LABEL: Record<RangeKey, string> = {
  7: "近 7 天",
  14: "近 14 天",
  30: "近 30 天",
};

const cardClass =
  "rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6";

const rangeListeners = new Set<() => void>();

function subscribeRange(onStoreChange: () => void): () => void {
  rangeListeners.add(onStoreChange);
  return () => rangeListeners.delete(onStoreChange);
}

function readRange(): RangeKey {
  const value = Number(new URLSearchParams(window.location.search).get("range"));
  return isRangeKey(value) ? value : 7;
}

function chooseRange(next: RangeKey) {
  window.history.replaceState(null, "", `/trends?range=${next}`);
  rangeListeners.forEach((listener) => listener());
}

function RangeSegmented({
  range,
  onSelect,
}: {
  range: RangeKey;
  onSelect: (next: RangeKey) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const hasMountedRef = useRef(false);

  const sync = useCallback((instant: boolean) => {
    const track = trackRef.current;
    const pill = pillRef.current;
    if (!track || !pill) return;
    const activeBtn = track.querySelector<HTMLButtonElement>(
      ".liquid-pagination__btn.is-active",
    );
    if (!activeBtn) return;
    if (instant) pill.style.transition = "none";
    pill.style.width = `${activeBtn.offsetWidth}px`;
    pill.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
    if (instant) {
      pill.getBoundingClientRect();
      pill.style.transition = "";
    }
  }, []);

  useLayoutEffect(() => {
    sync(!hasMountedRef.current);
    hasMountedRef.current = true;
  }, [range, sync]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const handleResize = () => sync(true);
    window.addEventListener("resize", handleResize);
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => sync(true))
        : null;
    observer?.observe(track);
    return () => {
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [sync]);

  return (
    <div
      ref={trackRef}
      className="liquid-pagination"
      role="tablist"
      aria-label="时间范围"
    >
      <span ref={pillRef} aria-hidden="true" className="liquid-pagination__pill" />
      {RANGE_OPTIONS.map((option) => {
        const active = option === range;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={active}
            className={`liquid-pagination__btn px-4 ${active ? "is-active" : ""}`.trim()}
            onClick={() => onSelect(option)}
          >
            {RANGE_LABEL[option]}
          </button>
        );
      })}
    </div>
  );
}

export function TrendsView() {
  const { records } = useCheckinSession();
  const { daysByDate: skinDaysByDate } = useDailySkinLog();
  const today = useVisitToday();
  const range = useSyncExternalStore(subscribeRange, readRange, () => 7 as RangeKey);
  const [exporting, setExporting] = useState(false);
  const skinByDate = useMemo(
    () => summarizeSkinDaysByDate(skinDaysByDate),
    [skinDaysByDate],
  );
  const data = useMemo(
    () => (today ? buildTrends(records, { range, today, skinByDate }) : null),
    [records, range, today, skinByDate],
  );

  function handleExportPdf() {
    if (!data || exporting) return;
    setExporting(true);
    try {
      downloadSkinReportPdf(data);
    } finally {
      window.setTimeout(() => setExporting(false), 300);
    }
  }

  return (
    <>
      <a className="skip-link" href="#trends-main">
        {labels.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-canvas/75 backdrop-blur-2xl backdrop-saturate-180 shadow-[inset_0_-1px_0_rgba(255,255,255,0.6)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
          <OpticalBackLink href="/checkin" label="回去打卡" />
          <div className="flex items-center gap-2">
            {data ? (
              <button
                type="button"
                disabled={exporting}
                onClick={handleExportPdf}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-primary/25 bg-white/80 px-3.5 py-1 text-xs font-semibold text-primary shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-primary/5 disabled:cursor-wait disabled:opacity-60"
              >
                {exporting ? "生成中…" : "导出 PDF"}
              </button>
            ) : null}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3.5 py-1 text-xs font-medium text-ink ring-1 ring-black/[0.05] backdrop-blur-xl shadow-[0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.8)]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              趋势
            </span>
          </div>
        </div>
      </header>

      <main
        id="trends-main"
        tabIndex={-1}
        className="apple-enter mx-auto w-full max-w-5xl px-5 py-9 sm:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-sans text-[clamp(1.75rem,3.6vw,2.5rem)] font-semibold leading-tight tracking-[-0.025em] text-ink">
              趋势与对照
            </h1>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
              睡眠、运动、心情、饮食与饮水，以及按需补充的周期与环境记录。只看这次访问里记下的日子。
            </p>
          </div>
          <RangeSegmented range={range} onSelect={chooseRange} />
        </div>

        <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white/65 px-4 py-3 text-[0.875rem] leading-relaxed text-ink ring-1 ring-black/[0.05] backdrop-blur-xl shadow-[0_1px_4px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.85)]">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
          <p className="font-medium">
            这些记录只存在这次访问里。刷新或关闭后会消失。缺记录不是 0。
          </p>
        </div>

        {data ? (
          <>
            <p className="mt-4 text-[0.875rem] font-medium tabular-nums text-ink-muted">
              最近 {data.coverage.window} 天 · {data.coverage.recorded} 天有记录
              {data.coverage.missing > 0 ? ` · ${data.coverage.missing} 天缺记录` : ""}
              {data.coverage.partial > 0 ? ` · 其中 ${data.coverage.partial} 天只记了一部分` : ""}
            </p>

            {data.coverage.recorded === 0 ? (
              <section className={`${cardClass} mt-6`}>
                <h2 className="font-sans text-xl font-semibold tracking-[-0.02em] text-ink">
                  这段时间还没有记录
                </h2>
                <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-muted">
                  记满几天以后，这里会出现睡眠、运动、心情、饮食与饮水的分布，以及它们在同一天的对照。对照只描述数字差别，不说明谁导致了谁。
                </p>
                <div className="mt-5">
                  <Link
                    href="/checkin"
                    onPointerMove={trackOpticalGlare}
                    className={quietLinkClass}
                  >
                    <span>去打卡</span>
                  </Link>
                </div>
              </section>
            ) : (
              <div key={`trends-${range}`} className="apple-enter mt-6 grid gap-6">
                <SummaryMetrics data={data} />
                <SleepCard data={data} />
                <ExerciseCard data={data} />
                <MoodCard data={data} />
                <DietCard data={data} />
                <HydrationCard data={data} />
                <CycleCard data={data} />
                <TriggersCard data={data} />
                <section>
                  <div className="px-1">
                    <h2 className="font-sans text-[1.25rem] font-semibold tracking-[-0.02em] text-ink">
                      与皮肤情况相关的对照
                    </h2>
                    <p className="mt-1 text-[0.875rem] leading-relaxed text-ink-muted">
                      仅基于本次生活记录整理出值得留意的同步线索，供结合当下皮肤状态参考，不代表因果，也不是诊断。
                    </p>
                  </div>
                  <div className="mt-3.5 grid gap-4 md:grid-cols-2">
                    {data.skinComparisons.map((comparison) => (
                      <CompareCard key={comparison.id} comparison={comparison} />
                    ))}
                  </div>
                </section>
              </div>
            )}
          </>
        ) : (
          <p className="mt-4 text-[0.9375rem] text-ink-muted">
            正在按上海时区整理这几天。
          </p>
        )}
      </main>
    </>
  );
}

function SummaryMetrics({ data }: { data: TrendsResult }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className={cardClass}>
        <p className="text-xs font-medium text-ink-muted">已记录天数 · 允许留白</p>
        <p className="mt-2 font-sans text-2xl font-semibold tabular-nums tracking-[-0.02em] text-ink">
          {data.coverage.recorded} 天
          <span className="ml-1.5 text-sm font-normal text-ink-muted">
            / 近 {data.coverage.window} 天
          </span>
        </p>
      </div>
      <div className={cardClass}>
        <p className="text-xs font-medium text-ink-muted">平均睡眠 · 基于已记夜晚</p>
        <p className="mt-2 font-sans text-2xl font-semibold tabular-nums tracking-[-0.02em] text-primary">
          {data.sleep.avgDisplay}
          <span className="ml-1.5 text-sm font-normal text-ink-muted">
            ({data.sleep.nights} 晚)
          </span>
        </p>
      </div>
      <div className={cardClass}>
        <p className="text-xs font-medium text-ink-muted">运动明确记录</p>
        <p className="mt-2 font-sans text-2xl font-semibold tabular-nums tracking-[-0.02em] text-ink">
          {data.exercise.activeDays + data.exercise.restDays} 天
          <span className="ml-1.5 text-sm font-normal text-ink-muted">
            ({data.exercise.activeDays} 天动 / {data.exercise.restDays} 天休)
          </span>
        </p>
      </div>
    </div>
  );
}

interface SplinePoint {
  x: number;
  y: number;
  day: DayPoint;
}

function buildSmoothPath(points: SplinePoint[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function SleepCard({ data }: { data: TrendsResult }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const values = data.days
    .map((day) => day.sleepMinutes)
    .filter((value): value is number => value != null);
  const scale = Math.max(600, ...values);

  const W = 640;
  const H = 190;
  const padL = 36;
  const padR = 14;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const n = data.days.length;

  const xAt = (idx: number) =>
    n <= 1 ? padL + plotW / 2 : padL + (idx / (n - 1)) * plotW;
  const yAt = (mins: number) =>
    padT + plotH - Math.max(0.04, mins / scale) * plotH;

  const segments: SplinePoint[][] = [];
  let current: SplinePoint[] = [];
  data.days.forEach((day, idx) => {
    if (day.sleepMinutes != null) {
      current.push({ x: xAt(idx), y: yAt(day.sleepMinutes), day });
    } else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  });
  if (current.length > 0) segments.push(current);

  const refLines = [480, 360].filter((m) => m <= scale);
  const activeDay = activeIndex != null ? data.days[activeIndex] : null;
  const labelStep = n > 14 ? 5 : n > 7 ? 2 : 1;

  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-sans text-[1.125rem] font-semibold tracking-[-0.015em] text-ink">
            睡眠曲线
          </h2>
          <p className="mt-1 text-[0.875rem] tabular-nums text-ink-muted">
            {data.sleep.nights} 晚 · 平均 {data.sleep.avgDisplay}
            {data.sleep.minMinutes != null && data.sleep.maxMinutes != null
              ? ` · 最短 ${formatMinutes(data.sleep.minMinutes)} · 最长 ${formatMinutes(data.sleep.maxMinutes)}`
              : ""}
          </p>
        </div>

        <div className="min-h-7">
          {activeDay ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1 text-xs font-medium tabular-nums text-primary ring-1 ring-primary/15">
              <span>{activeDay.monthDay}</span>
              <span>·</span>
              <span>
                {activeDay.sleepMinutes != null
                  ? formatMinutes(activeDay.sleepMinutes)
                  : "未记录留白"}
              </span>
            </span>
          ) : (
            <span className="text-xs text-ink-muted">悬停或点击节点查看当天</span>
          )}
        </div>
      </div>

      <div className="mt-4">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-48 w-full overflow-visible"
          role="img"
          aria-label="每天的实际睡眠时长曲线"
          onMouseLeave={() => setActiveIndex(null)}
        >
          <defs>
            <linearGradient id="sleepAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {refLines.map((mins) => {
            const y = yAt(mins);
            return (
              <g key={mins}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="rgba(29,29,31,0.08)"
                  strokeDasharray="4 4"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-ink-muted text-[11px] tabular-nums"
                >
                  {mins / 60}h
                </text>
              </g>
            );
          })}

          <line
            x1={padL}
            y1={padT + plotH}
            x2={W - padR}
            y2={padT + plotH}
            stroke="rgba(29,29,31,0.08)"
          />

          {segments.map((seg, segIdx) => {
            const linePath = buildSmoothPath(seg);
            const baselineY = (padT + plotH).toFixed(1);
            const areaPath =
              seg.length > 1
                ? `${linePath} L ${seg[seg.length - 1].x.toFixed(1)} ${baselineY} L ${seg[0].x.toFixed(1)} ${baselineY} Z`
                : "";
            return (
              <g key={segIdx}>
                {areaPath ? <path d={areaPath} fill="url(#sleepAreaGrad)" /> : null}
                {seg.length > 1 ? (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                ) : null}
              </g>
            );
          })}

          {data.days.map((day, idx) => {
            const x = xAt(idx);
            const isActive = activeIndex === idx;
            const y = day.sleepMinutes != null ? yAt(day.sleepMinutes) : null;
            const hitWidth = Math.max(12, plotW / Math.max(1, n));
            return (
              <g
                key={day.date}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
              >
                {isActive ? (
                  <line
                    x1={x}
                    y1={padT}
                    x2={x}
                    y2={padT + plotH}
                    stroke="var(--color-primary)"
                    strokeOpacity="0.28"
                    strokeWidth="1.5"
                  />
                ) : null}

                {y != null ? (
                  <circle
                    cx={x}
                    cy={y}
                    r={isActive ? 5.5 : 3.5}
                    fill={isActive ? "var(--color-primary)" : "var(--color-surface)"}
                    stroke="var(--color-primary)"
                    strokeWidth="2.2"
                  />
                ) : (
                  <circle
                    cx={x}
                    cy={padT + plotH - 4}
                    r={isActive ? 3.5 : 2.2}
                    fill="none"
                    stroke="rgba(29,29,31,0.24)"
                    strokeDasharray="2 2"
                  />
                )}

                {idx % labelStep === 0 || idx === n - 1 ? (
                  <text
                    x={x}
                    y={H - 4}
                    textAnchor="middle"
                    className={`text-[11px] tabular-nums ${
                      isActive ? "fill-primary font-semibold" : "fill-ink-muted"
                    }`}
                  >
                    {day.dayOfMonth}
                  </text>
                ) : null}

                <rect
                  x={x - hitWidth / 2}
                  y={padT}
                  width={hitWidth}
                  height={plotH + padB}
                  fill="transparent"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <p className="mt-2 text-[0.8125rem] text-ink-muted">
        空心虚线点为未记录留白，不按 0 分钟算，也不会与相邻日期强行连线。
      </p>
    </section>
  );
}

function ExerciseCard({ data }: { data: TrendsResult }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const values = data.days
    .map((day) => day.exerciseMinutes)
    .filter((value): value is number => value != null);
  const scale = Math.max(60, ...values);
  const activeDay = activeIndex != null ? data.days[activeIndex] : null;
  const labelStep = data.days.length > 14 ? 5 : data.days.length > 7 ? 2 : 1;

  function describeExercise(day: DayPoint): string {
    if (day.exerciseStatus === "missing") return "未记录留白";
    if (day.exerciseStatus === "unclear") return "记不清";
    if (day.exerciseStatus === "no") return "明确没有运动（0 分钟）";
    return `${day.exerciseMinutes ?? 0} 分钟`;
  }

  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-sans text-[1.125rem] font-semibold tracking-[-0.015em] text-ink">
            运动柱状图
          </h2>
          <p className="mt-1 text-[0.875rem] tabular-nums text-ink-muted">
            {data.exercise.activeDays} 天有运动 · 共 {data.exercise.totalMinutes} 分钟 · 没有运动{" "}
            {data.exercise.restDays} 天
            {data.exercise.unclearDays > 0 ? ` · 记不清 ${data.exercise.unclearDays} 天` : ""}
          </p>
        </div>

        <div className="min-h-7">
          {activeDay ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1 text-xs font-medium tabular-nums text-primary ring-1 ring-primary/15">
              <span>{activeDay.monthDay}</span>
              <span>·</span>
              <span>{describeExercise(activeDay)}</span>
            </span>
          ) : (
            <span className="text-xs text-ink-muted">悬停或点击柱条查看当天</span>
          )}
        </div>
      </div>

      <div
        className="mt-5 flex h-44 items-end gap-1.5"
        role="img"
        aria-label="每天的运动分钟数柱状图"
        onMouseLeave={() => setActiveIndex(null)}
      >
        {data.days.map((day, idx) => {
          const isActive = activeIndex === idx;
          const isValue = day.exerciseStatus === "yes";
          const isRest = day.exerciseStatus === "no";
          const isUnclear = day.exerciseStatus === "unclear";
          const percent = isValue
            ? Math.max(14, Math.round(((day.exerciseMinutes ?? 0) / scale) * 100))
            : 0;
          const showLabel = idx % labelStep === 0 || idx === data.days.length - 1;

          return (
            <button
              key={day.date}
              type="button"
              className="group flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end focus-visible:outline-primary"
              title={`${day.monthDay} ${describeExercise(day)}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
            >
              <div className="flex w-full flex-1 items-end justify-center px-0.5">
                {isValue ? (
                  <div
                    className={`w-full max-w-6 rounded-full transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                      isActive
                        ? "bg-primary shadow-[0_2px_10px_rgba(0,102,204,0.3)] scale-x-105"
                        : "bg-primary/80 group-hover:bg-primary"
                    }`}
                    style={{ height: `${percent}%` }}
                  />
                ) : isRest ? (
                  <div
                    className={`mb-0.5 h-2 w-full max-w-4 rounded-full transition-colors ${
                      isActive ? "bg-primary" : "bg-primary/40"
                    }`}
                  />
                ) : isUnclear ? (
                  <div
                    className={`h-full w-full max-w-5 rounded-full border border-dashed border-accent/60 bg-accent-soft/50 transition-opacity ${
                      isActive ? "opacity-100" : "opacity-75"
                    }`}
                  />
                ) : (
                  <div
                    className={`h-full w-full max-w-5 rounded-full border border-dashed border-black/[0.1] bg-black/[0.02] transition-colors ${
                      isActive ? "border-black/[0.25] bg-black/[0.04]" : ""
                    }`}
                  />
                )}
              </div>
              <span
                className={`mt-2 h-4 truncate text-[11px] tabular-nums ${
                  isActive ? "font-semibold text-primary" : "text-ink-muted"
                }`}
              >
                {showLabel ? day.dayOfMonth : ""}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-primary/85" />
          有运动时长
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-3 rounded-full bg-primary/45" />
          没有运动（明确 0 分钟）
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full border border-dashed border-accent/70 bg-accent-soft" />
          记不清
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full border border-dashed border-black/[0.18]" />
          未记录留白
        </span>
      </div>
    </section>
  );
}

function MoodCard({ data }: { data: TrendsResult }) {
  const maxCount = Math.max(1, ...data.mood.counts.map((item) => item.count));
  return (
    <section className={cardClass}>
      <h2 className="font-sans text-[1.125rem] font-semibold tracking-[-0.015em] text-ink">
        心情分布
      </h2>
      <p className="mt-1 text-[0.875rem] leading-relaxed text-ink-muted">
        {data.mood.answeredDays} 天选出了感受。「说不清」和「暂不回答」不进下面的次数。
      </p>

      {data.mood.counts.length > 0 ? (
        <div className="mt-4 grid gap-3">
          {data.mood.counts.map((item) => (
            <div key={item.key}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-ink">{item.label}</span>
                <span className="font-medium tabular-nums text-primary">
                  {item.count} 天
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-black/[0.045]">
                <div
                  className="h-full rounded-full bg-primary/85 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
                  style={{ width: `${Math.max(8, Math.round((item.count / maxCount) * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 inline-flex rounded-full bg-black/[0.045] px-3 py-1 text-xs font-medium text-ink-muted">
          这段时间没有选出具体感受
        </p>
      )}

      <div className="optical-hairline my-5" />

      <ul className="grid gap-2">
        {data.days.map((day) => (
          <li
            key={day.date}
            className="flex flex-wrap items-center gap-2 text-[0.875rem]"
          >
            <span className="w-16 shrink-0 font-medium tabular-nums text-ink-muted">
              {day.monthDay}
            </span>
            {day.moodState === "answered"
              ? day.moodTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-mist px-3 py-0.5 text-xs font-medium text-primary"
                  >
                    {MOOD_LABEL[tag]}
                  </span>
                ))
              : null}
            {day.moodState === "unclear" ? (
              <span className="rounded-full bg-accent-soft px-3 py-0.5 text-xs font-medium text-ink">
                说不清
              </span>
            ) : null}
            {day.moodState === "declined" ? (
              <span className="rounded-full bg-black/[0.045] px-3 py-0.5 text-xs font-medium text-ink-muted">
                暂不回答
              </span>
            ) : null}
            {day.moodState === "missing" ? (
              <span className="text-xs text-ink-muted/70">未记录</span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function CompareCard({ comparison }: { comparison: Comparison }) {
  const max = Math.max(1, ...comparison.groups.map((group) => group.value ?? 0));
  return (
    <article className={cardClass}>
      <h3 className="font-sans text-[1.0625rem] font-semibold tracking-[-0.015em] text-ink">
        {comparison.title}
      </h3>
      {comparison.hint ? (
        <p className="mt-1.5 text-[0.875rem] leading-relaxed text-ink-muted">
          {comparison.hint}
        </p>
      ) : null}
      <div className="mt-4 grid gap-3.5">
        {comparison.groups.map((group) => (
          <div key={group.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium text-ink">
                {group.label}
                <span className="ml-2 text-xs font-normal tabular-nums text-ink-muted">
                  {group.n > 0 ? `${group.n} 天` : "无记录"}
                </span>
              </span>
              <span className="font-semibold tabular-nums text-primary">
                {group.display}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-black/[0.045]">
              <div
                className="h-full rounded-full bg-primary/85 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
                style={{
                  width:
                    group.value == null
                      ? "0%"
                      : `${Math.max(4, Math.round((group.value / max) * 100))}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="optical-hairline my-4" />
      {comparison.status === "ok" && comparison.conclusion ? (
        <p className="text-[0.875rem] leading-relaxed text-ink-muted">
          {comparison.conclusion} 这是同一批记录里的共同出现，不代表因果，也不是诊断。
        </p>
      ) : (
        <p className="text-[0.875rem] leading-relaxed text-ink-muted">
          样本还不够。{comparison.insufficientNote ?? "再多记几天就能比较。"}
        </p>
      )}
    </article>
  );
}
