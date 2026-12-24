"use client";

import Link from "next/link";
import { useCallback, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LiquidSegmentedTrack } from "@/shared/components/liquid-pagination";
import { primaryButtonClass, quietLinkClass } from "@/shared/content/ui";
import { useDailySkinLog } from "../../daily-log/components/daily-log-provider";
import { extractRoutineEventsFromDaily } from "../../daily-log/lib/daily-log";
import { useRecordDraft } from "../../first-record/components/record-draft";
import { lesionTypes, type CellMap, type LesionId } from "../../first-record/lib/first-record";
import {
  ROUTINE_EVENT_CATEGORIES,
  TREND_AREA_OPTIONS,
  TREND_DIMENSION_OPTIONS,
  buildSynchronousObservation,
  buildTrendSeries,
  formatShortDate,
  splitLineSegments,
  type RoutineEvent,
  type RoutineEventCategory,
  type TrendAreaFilter,
  type TrendDimension,
  type TrendRangeDays,
} from "../lib/skin-trends";

function subscribeNoop() {
  return () => {};
}

function readLocalTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

const pillIdleClass =
  "optical-glass-btn inline-flex min-h-9 cursor-pointer items-center justify-center px-3.5 py-1.5 text-sm font-medium text-ink";
const pillActiveClass =
  "inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full bg-mist px-3.5 py-1.5 text-sm font-semibold text-primary ring-1 ring-primary/35 shadow-[0_2px_8px_rgba(0,102,204,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 active:scale-[0.96]";

interface XY {
  x: number;
  y: number;
}

/**
 * Monotone Cubic Hermite Spline (Fritsch-Carlson) so curves flow gently
 * without ever overshooting actual integer counts (e.g. flat 2→2 stays flat).
 */
function buildMonotoneSplinePath(pts: XY[]): string {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  if (n === 2) {
    return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
  }

  const dx: number[] = [];
  const dy: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    const dxi = pts[i + 1].x - pts[i].x;
    const dyi = pts[i + 1].y - pts[i].y;
    dx.push(dxi);
    dy.push(dyi);
    m.push(dxi === 0 ? 0 : dyi / dxi);
  }

  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = m[0];
  tangents[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i += 1) {
    if (m[i - 1] * m[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (m[i - 1] + m[i]) / 2;
    }
  }

  for (let i = 0; i < n - 1; i += 1) {
    if (Math.abs(m[i]) < 1e-6) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / m[i];
      const b = tangents[i + 1] / m[i];
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        tangents[i] = t * a * m[i];
        tangents[i + 1] = t * b * m[i];
      }
    }
  }

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const step = dx[i] / 3;
    const cp1x = pts[i].x + step;
    const cp1y = pts[i].y + tangents[i] * step;
    const cp2x = pts[i + 1].x - step;
    const cp2y = pts[i + 1].y - tangents[i + 1] * step;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
  }
  return d;
}

export function SkinTrendPanel() {
  const { draft } = useRecordDraft();
  const { daysByDate } = useDailySkinLog();
  const [rangeDays, setRangeDays] = useState<TrendRangeDays>(14);
  const [dimension, setDimension] = useState<TrendDimension>("lesion");
  const [area, setArea] = useState<TrendAreaFilter>("chin");
  const [lesion, setLesion] = useState<LesionId>("red");
  const todayIso = useSyncExternalStore(
    subscribeNoop,
    readLocalTodayIso,
    () => "2026-12-23",
  );
  const [events, setEvents] = useState<RoutineEvent[]>([]);

  // Interactive hover/focus state
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [focusedEventId, setFocusedEventId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [eventFormOpen, setEventFormOpen] = useState(false);
  const [eventDate, setEventDate] = useState(todayIso);
  const [eventCategory, setEventCategory] =
    useState<RoutineEventCategory>("start_product");
  const [eventTitle, setEventTitle] = useState("");
  const [eventError, setEventError] = useState("");

  const dateSelectId = useId();
  const titleInputId = useId();

  const dailyCellsByDate = useMemo(() => {
    const map: Record<string, CellMap> = {};
    for (const [date, day] of Object.entries(daysByDate)) {
      map[date] = day.cells;
    }
    return map;
  }, [daysByDate]);

  const dailyRoutineEvents = useMemo(
    () => extractRoutineEventsFromDaily(daysByDate),
    [daysByDate],
  );

  const series = useMemo(
    () =>
      buildTrendSeries({
        dimension,
        area,
        lesion,
        rangeDays,
        endDateIso: todayIso,
        draftCells: draft.cells,
        dailyCellsByDate,
      }),
    [dimension, area, lesion, rangeDays, todayIso, draft.cells, dailyCellsByDate],
  );

  const hasAnyData = useMemo(
    () => series.points.some((p) => p.point.kind !== "empty"),
    [series.points],
  );

  const visibleDateSet = useMemo(
    () => new Set(series.points.map((p) => p.date)),
    [series.points],
  );

  const visibleEvents = useMemo(
    () =>
      [...events, ...dailyRoutineEvents]
        .filter((ev) => visibleDateSet.has(ev.date))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [events, dailyRoutineEvents, visibleDateSet],
  );

  const segments = useMemo(
    () => splitLineSegments(series.points),
    [series.points],
  );

  const observationText = useMemo(
    () => buildSynchronousObservation(series, visibleEvents),
    [series, visibleEvents],
  );

  // Key changes whenever filters switch so draw-on & pop animations replay cleanly.
  const animKey = `${rangeDays}-${dimension}-${area}-${lesion}`;

  // SVG chart geometry
  const chartWidth = 760;
  const chartHeight = 286;
  const padLeft = dimension === "lesion" ? 44 : 96;
  const padRight = 24;
  const padTop = 52;
  const padBottom = 38;
  const plotWidth = chartWidth - padLeft - padRight;
  const plotHeight = chartHeight - padTop - padBottom;

  const pointCount = series.points.length;
  const stepX = pointCount <= 1 ? plotWidth : plotWidth / (pointCount - 1);
  const xFor = useCallback(
    (idx: number) =>
      pointCount <= 1
        ? padLeft + plotWidth / 2
        : padLeft + (idx / (pointCount - 1)) * plotWidth,
    [pointCount, padLeft, plotWidth],
  );
  const yFor = (val: number) =>
    padTop + plotHeight - (val / Math.max(1, series.yMax)) * plotHeight;
  const baselineY = padTop + plotHeight;

  const dateIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    series.points.forEach((p, i) => map.set(p.date, i));
    return map;
  }, [series.points]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, RoutineEvent[]>();
    for (const ev of visibleEvents) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [visibleEvents]);

  // Day One observation focus band range when a routine event is focused
  const focusBand = useMemo(() => {
    if (!focusedEventId) return null;
    const evIdx = visibleEvents.findIndex((e) => e.id === focusedEventId);
    if (evIdx === -1) return null;
    const ev = visibleEvents[evIdx];
    const startIdx = dateIndexMap.get(ev.date);
    if (startIdx === undefined) return null;
    const nextEv = visibleEvents[evIdx + 1];
    const nextStartIdx = nextEv ? dateIndexMap.get(nextEv.date) : undefined;
    const endIdx =
      nextStartIdx !== undefined && nextStartIdx > startIdx
        ? nextStartIdx
        : Math.min(pointCount - 1, startIdx + 5);
    return {
      event: ev,
      x1: xFor(startIdx),
      x2: Math.max(xFor(startIdx) + 18, xFor(endIdx)),
      startIdx,
      endIdx,
    };
  }, [focusedEventId, visibleEvents, dateIndexMap, pointCount, xFor]);

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg || pointCount === 0) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * chartWidth;
    if (relX < padLeft - 12 || relX > chartWidth - padRight + 12) {
      setHoverIdx(null);
      return;
    }
    const rawIdx = Math.round(((relX - padLeft) / plotWidth) * (pointCount - 1));
    const clamped = Math.max(0, Math.min(pointCount - 1, rawIdx));
    setHoverIdx(clamped);
  }

  function handleAddEvent() {
    const trimmed = eventTitle.trim();
    if (!trimmed) {
      setEventError("请填写一句简短的护肤变动名称（例如：换用温和洁面）。");
      return;
    }
    const next: RoutineEvent = {
      id: `user-evt-${Date.now()}`,
      date: eventDate,
      shortLabel: formatShortDate(eventDate),
      title: trimmed,
      category: eventCategory,
      isUserAdded: true,
    };
    setEvents((prev) => [...prev, next]);
    setFocusedEventId(next.id);
    setEventTitle("");
    setEventError("");
    setEventFormOpen(false);
  }

  function handleRemoveEvent(id: string) {
    setEvents((prev) => prev.filter((item) => item.id !== id));
    if (focusedEventId === id) setFocusedEventId(null);
  }

  const hoveredDay = hoverIdx !== null ? series.points[hoverIdx] : null;
  const hoveredEvents = hoveredDay ? (eventsByDate.get(hoveredDay.date) ?? []) : [];
  const tooltipLeftPct =
    hoverIdx !== null ? Math.min(82, Math.max(18, (xFor(hoverIdx) / chartWidth) * 100)) : 50;

  return (
    <section
      aria-labelledby="skin-trend-heading"
      data-skin-trends="ready"
      className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="skin-trend-heading" className="font-sans text-2xl font-semibold tracking-[-0.02em] leading-snug text-ink">
              单维度变化趋势与护肤变动
            </h2>
          </div>
          <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-muted">
            仅呈现观察到的同步变化，不做因果定性；未填或不确定处保留留白断线，绝不补 0。
          </p>
        </div>

        {hasAnyData ? (
          <LiquidSegmentedTrack
            ariaLabel="趋势时间范围"
            activeId={String(rangeDays)}
            options={[
              { id: "14", label: "近 14 天" },
              { id: "30", label: "近 30 天" },
            ]}
            onSelect={(id) => {
              setRangeDays(Number(id) as TrendRangeDays);
              setHoverIdx(null);
            }}
          />
        ) : null}
      </div>

      {/* Dimension tabs (hidden until user has recorded data) */}
      {hasAnyData ? (
        <div className="mt-5">
          <LiquidSegmentedTrack
            ariaLabel="选择观察维度"
            activeId={dimension}
            options={TREND_DIMENSION_OPTIONS.map((item) => ({
              id: item.id,
              label: item.label,
            }))}
            onSelect={(id) => {
              setDimension(id as TrendDimension);
              setHoverIdx(null);
            }}
          />
        </div>
      ) : null}

      {/* Area & Lesion chips when lesion dimension is active and user has data */}
      {hasAnyData && dimension === "lesion" ? (
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-2">
          <div
            role="group"
            aria-label="选择面部部位"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-sm font-medium text-ink-muted">部位：</span>
            {TREND_AREA_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={area === item.id}
                onClick={() => {
                  setArea(item.id);
                  setHoverIdx(null);
                }}
                className={area === item.id ? pillActiveClass : pillIdleClass}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label="选择皮损类型"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-sm font-medium text-ink-muted">类型：</span>
            {lesionTypes.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={lesion === item.id}
                onClick={() => {
                  setLesion(item.id);
                  setHoverIdx(null);
                }}
                className={lesion === item.id ? pillActiveClass : pillIdleClass}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Chart Frame */}
      <div className="mt-5 rounded-2xl border border-black/[0.05] bg-canvas/80 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-sans text-lg font-semibold tracking-[-0.015em] text-ink">
            {series.title}
          </h3>
          <span className="text-xs font-medium text-ink-muted tabular-nums">
            {series.unit} · 悬停滑看 · 点击事件展开观察窗
          </span>
        </div>

        <div className="relative mt-3 overflow-x-auto">
          {!hasAnyData ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-12 text-center">
              <p className="text-base font-semibold text-ink">这段时间还没有记录</p>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-muted">
                从首次记录或今日皮肤记录开始填写后，这里会按日期呈现你的真实变化曲线；未填与不确定处会保持留白断线，绝不补 0。
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link href="/skin/daily" className={primaryButtonClass}>
                  去记录今日皮肤
                </Link>
                <Link href="/first-record" className={quietLinkClass}>
                  建立首次记录
                </Link>
              </div>
            </div>
          ) : null}
          {/* Apple Health Floating Liquid Glass Tooltip */}
          {hasAnyData && hoveredDay && hoverIdx !== null ? (
            <div
              className="skin-trend-tooltip pointer-events-none absolute top-1 z-20 -translate-x-1/2 rounded-2xl px-3.5 py-2 text-xs"
              style={{ left: `${tooltipLeftPct}%` }}
            >
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="font-semibold tabular-nums text-ink">
                  {hoveredDay.shortLabel}
                </span>
                <span className="h-3 w-px bg-black/[0.12]" />
                {hoveredDay.point.kind === "value" ? (
                  <span className="font-semibold tabular-nums text-primary">
                    {hoveredDay.point.valueLabel ?? hoveredDay.point.value}
                  </span>
                ) : hoveredDay.point.kind === "uncertain" ? (
                  <span className="font-medium text-primary">不确定（留白不补 0）</span>
                ) : (
                  <span className="font-medium text-ink-muted">未填（自然留白）</span>
                )}
              </div>
              {hoveredEvents.length > 0 ? (
                <div className="mt-1 flex flex-wrap gap-1">
                  {hoveredEvents.map((ev) => (
                    <span
                      key={ev.id}
                      className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-medium text-primary"
                    >
                      {ev.title}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {hasAnyData ? (
          <svg
            ref={svgRef}
            key={animKey}
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            role="img"
            aria-label={`${series.title}，共 ${series.points.length} 天，其中 ${series.emptyCount} 天未填，${series.uncertainCount} 天不确定`}
            className="h-auto w-full min-w-[540px] touch-none select-none"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="skinTrendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.22" />
                <stop offset="70%" stopColor="var(--color-primary)" stopOpacity="0.06" />
                <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="skinFocusBandGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.11" />
                <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.025" />
              </linearGradient>
              <linearGradient id="skinCrosshairGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0" />
                <stop offset="18%" stopColor="var(--color-primary)" stopOpacity="0.55" />
                <stop offset="85%" stopColor="var(--color-primary)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Day One Focus Band (observation window when a routine event is focused) */}
            {focusBand ? (
              <g>
                <rect
                  x={focusBand.x1}
                  y={padTop - 8}
                  width={Math.max(12, focusBand.x2 - focusBand.x1)}
                  height={plotHeight + 12}
                  rx={10}
                  fill="url(#skinFocusBandGrad)"
                />
                <rect
                  x={focusBand.x1}
                  y={padTop - 8}
                  width={Math.max(12, focusBand.x2 - focusBand.x1)}
                  height={plotHeight + 12}
                  rx={10}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeOpacity="0.2"
                  strokeDasharray="3 3"
                />
              </g>
            ) : null}

            {/* Oura-style gentle vertical bands for empty / uncertain days */}
            {series.points.map((day, idx) => {
              if (day.point.kind === "value") return null;
              const x = xFor(idx);
              const bw = Math.min(34, Math.max(16, stepX * 0.62));
              return (
                <rect
                  key={`band-${day.date}`}
                  x={x - bw / 2}
                  y={padTop}
                  width={bw}
                  height={plotHeight}
                  rx={8}
                  fill={
                    day.point.kind === "uncertain"
                      ? "rgba(0, 113, 227, 0.045)"
                      : "rgba(29, 29, 31, 0.032)"
                  }
                />
              );
            })}

            {/* Horizontal hairline grid and Y ticks */}
            {series.yTicks.map((tick) => {
              const y = yFor(tick.value);
              return (
                <g key={tick.value}>
                  <line
                    x1={padLeft}
                    x2={chartWidth - padRight}
                    y1={y}
                    y2={y}
                    stroke={tick.value === 0 ? "rgba(29,29,31,0.1)" : "rgba(29,29,31,0.06)"}
                    strokeWidth="1"
                    strokeDasharray={tick.value === 0 ? undefined : "4 4"}
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11.5"
                    fill="var(--color-ink-muted)"
                    className="tabular-nums"
                  >
                    {tick.label}
                  </text>
                </g>
              );
            })}

            {/* Single-rail interactive routine event anchors */}
            {visibleEvents.map((ev) => {
              const idx = dateIndexMap.get(ev.date);
              if (idx === undefined) return null;
              const x = xFor(idx);
              const isFocused = focusedEventId === ev.id;
              const isDimmed = focusedEventId !== null && !isFocused;
              const pillWidth = Math.max(76, ev.title.length * 12 + 22);
              const clampedX = Math.max(
                padLeft + pillWidth / 2,
                Math.min(chartWidth - padRight - pillWidth / 2, x),
              );
              const badgeY = 18;
              return (
                <g
                  key={ev.id}
                  className="cursor-pointer transition-opacity duration-200"
                  style={{ opacity: isDimmed ? 0.35 : 1 }}
                  onClick={() =>
                    setFocusedEventId((prev) => (prev === ev.id ? null : ev.id))
                  }
                >
                  <line
                    x1={x}
                    x2={x}
                    y1={badgeY + 13}
                    y2={baselineY}
                    stroke="var(--color-primary)"
                    strokeWidth={isFocused ? 1.75 : 1.2}
                    strokeDasharray={isFocused ? undefined : "3 3"}
                    opacity={isFocused ? 0.85 : 0.42}
                  />
                  <circle
                    cx={x}
                    cy={badgeY + 13}
                    r={isFocused ? 3.5 : 2.5}
                    fill={isFocused ? "var(--color-primary)" : "#ffffff"}
                    stroke="var(--color-primary)"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={clampedX - pillWidth / 2}
                    y={badgeY - 11}
                    width={pillWidth}
                    height={22}
                    rx={11}
                    fill={isFocused ? "var(--color-primary)" : "rgba(238,245,255,0.92)"}
                    stroke="var(--color-primary)"
                    strokeOpacity={isFocused ? 1 : 0.38}
                    strokeWidth="1"
                  />
                  <text
                    x={clampedX}
                    y={badgeY + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill={isFocused ? "#ffffff" : "var(--color-primary)"}
                  >
                    {ev.title}
                  </text>
                </g>
              );
            })}

            {/* Magnetic crosshair vertical guide */}
            {hoverIdx !== null ? (
              <line
                x1={xFor(hoverIdx)}
                x2={xFor(hoverIdx)}
                y1={padTop - 8}
                y2={baselineY}
                stroke="url(#skinCrosshairGrad)"
                strokeWidth="1.5"
              />
            ) : null}

            {/* Smooth Monotone Spline Segments with Stroke Draw-on + Area Fade */}
            {segments.map((seg, segIdx) => {
              if (seg.length < 2) return null;
              const xyPts = seg.map((pt) => ({ x: xFor(pt.index), y: yFor(pt.value) }));
              const linePath = buildMonotoneSplinePath(xyPts);
              const areaPath = `${linePath} L ${xyPts[xyPts.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${xyPts[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
              const delayMs = segIdx * 180;
              return (
                <g key={`seg-${segIdx}`}>
                  <path
                    d={areaPath}
                    fill="url(#skinTrendAreaGrad)"
                    className="skin-trend-area"
                    style={{ animationDelay: `${delayMs + 140}ms` }}
                  />
                  <path
                    d={linePath}
                    pathLength={1}
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="skin-trend-stroke"
                    style={{ animationDelay: `${delayMs}ms` }}
                  />
                </g>
              );
            })}

            {/* Data points + Oura-style uncertain ripple & quiet empty markers */}
            {series.points.map((day, idx) => {
              const x = xFor(idx);
              const isHovered = hoverIdx === idx;
              const showXLabel =
                rangeDays === 14 || idx % 3 === 0 || idx === pointCount - 1;
              const dotDelayMs = Math.min(580, idx * 36);
              const inFocusBand =
                focusBand != null &&
                idx >= focusBand.startIdx &&
                idx <= focusBand.endIdx;
              const dimPoint = focusBand != null && !inFocusBand && !isHovered;

              return (
                <g
                  key={day.date}
                  style={{ opacity: dimPoint ? 0.45 : 1, transition: "opacity 220ms ease" }}
                >
                  {showXLabel ? (
                    <text
                      x={x}
                      y={chartHeight - 10}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight={isHovered ? 600 : 400}
                      fill={isHovered ? "var(--color-primary)" : "var(--color-ink-muted)"}
                      className="tabular-nums"
                    >
                      {day.shortLabel}
                    </text>
                  ) : null}

                  {day.point.kind === "value" ? (
                    <g
                      className="skin-trend-dot"
                      style={{ animationDelay: `${dotDelayMs}ms` }}
                    >
                      {isHovered ? (
                        <circle
                          cx={x}
                          cy={yFor(day.point.value)}
                          r="10"
                          fill="var(--color-primary)"
                          opacity="0.14"
                        />
                      ) : null}
                      <circle
                        cx={x}
                        cy={yFor(day.point.value)}
                        r={isHovered ? 5.5 : 4}
                        fill={isHovered ? "var(--color-primary)" : "#ffffff"}
                        stroke="var(--color-primary)"
                        strokeWidth={isHovered ? 2.5 : 2.2}
                      />
                    </g>
                  ) : null}

                  {day.point.kind === "uncertain" ? (
                    <g
                      className="skin-trend-dot"
                      style={{ animationDelay: `${dotDelayMs}ms` }}
                    >
                      <circle
                        cx={x}
                        cy={padTop + plotHeight * 0.42}
                        r="5.5"
                        fill="none"
                        stroke="var(--color-primary)"
                        strokeWidth="1.5"
                        className="skin-trend-ripple"
                      />
                      <circle
                        cx={x}
                        cy={padTop + plotHeight * 0.42}
                        r={isHovered ? 6 : 5}
                        fill="#ffffff"
                        stroke="var(--color-primary)"
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y={padTop + plotHeight * 0.42 - 12}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill="var(--color-primary)"
                      >
                        不确定
                      </text>
                    </g>
                  ) : null}

                  {day.point.kind === "empty" ? (
                    <g>
                      <line
                        x1={x - 7}
                        x2={x + 7}
                        y1={padTop + plotHeight * 0.56}
                        y2={padTop + plotHeight * 0.56}
                        stroke="rgba(29,29,31,0.22)"
                        strokeWidth="2"
                        strokeDasharray="2 2"
                      />
                      <text
                        x={x}
                        y={padTop + plotHeight * 0.56 - 8}
                        textAnchor="middle"
                        fontSize="11"
                        fill="var(--color-ink-muted)"
                      >
                        未填
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}
          </svg>
          ) : null}
        </div>

        {/* Chart Legend */}
        <ul
          aria-label="趋势图图例"
          className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 p-0 text-xs font-medium text-ink-muted list-none"
        >
          <li className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block size-2.5 rounded-full bg-primary"
            />
            <span>明确计数 / 记录（防过冲平滑曲线）</span>
          </li>
          <li className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block size-2.5 rounded-full border-2 border-primary bg-surface"
            />
            <span>不确定（空心呼吸环，断线不补 0）</span>
          </li>
          <li className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 rounded bg-black/[0.045]"
            />
            <span>未填（自然留白底带）</span>
          </li>
          <li className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-0.5 w-4 border-t-2 border-dashed border-primary"
            />
            <span>护肤变动锚点（点击展开观察窗）</span>
          </li>
        </ul>
      </div>

      {/* Skincare Routine Events + Synchronous Observation Footer */}
      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {visibleEvents.map((ev) => {
              const active = focusedEventId === ev.id;
              return (
                <span
                  key={ev.id}
                  className={`inline-flex items-center gap-1 rounded-full text-sm transition-all duration-200 ${
                    active
                      ? "bg-primary px-3 py-1 font-medium text-surface shadow-[0_2px_10px_rgba(0,113,227,0.28)]"
                      : "optical-glass-btn px-3 py-1 font-medium text-primary"
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setFocusedEventId((prev) => (prev === ev.id ? null : ev.id))
                    }
                    className="cursor-pointer whitespace-nowrap bg-transparent p-0 text-inherit"
                  >
                    {ev.shortLabel} {ev.title}
                  </button>
                  {ev.isUserAdded ? (
                    <button
                      type="button"
                      aria-label={`移除护肤变动 ${ev.title}`}
                      onClick={() => handleRemoveEvent(ev.id)}
                      className={`ml-1 cursor-pointer rounded-full px-1 text-xs underline ${
                        active ? "text-white/85" : "text-ink-muted hover:text-primary"
                      }`}
                    >
                      移除
                    </button>
                  ) : null}
                </span>
              );
            })}
            {focusedEventId ? (
              <button
                type="button"
                onClick={() => setFocusedEventId(null)}
                className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium text-ink-muted hover:text-ink"
              >
                清除聚焦
              </button>
            ) : null}
          </div>

          <p className="mt-3 rounded-2xl border border-black/[0.05] bg-canvas/85 px-4 py-3 text-sm font-medium leading-relaxed text-ink">
            {observationText}
          </p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            aria-expanded={eventFormOpen}
            className={primaryButtonClass}
            onClick={() => {
              setEventFormOpen((prev) => !prev);
              setEventError("");
            }}
          >
            {eventFormOpen ? "收起标记表单" : "+ 标记护肤变动"}
          </button>
        </div>
      </div>

      {/* Inline Routine Event Form */}
      {eventFormOpen ? (
        <div
          aria-label="标记护肤变动"
          className="apple-enter mt-5 rounded-2xl bg-canvas p-4 ring-1 ring-primary/20 sm:p-5"
        >
          <h3 className="font-sans text-lg font-semibold leading-snug text-ink">
            记录一次护肤变动（保存在本机浏览器）
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            只记录客观变动事实（如换洁面、停用酸类、精简保湿），方便在趋势图上同步回看。
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={dateSelectId}
                className="block text-sm font-medium text-ink"
              >
                变动日期
              </label>
              <select
                id={dateSelectId}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-black/[0.08] bg-surface px-3 py-2 text-base text-ink"
              >
                {series.points.map((day) => (
                  <option key={day.date} value={day.date}>
                    {day.date}（{day.shortLabel}）
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={titleInputId}
                className="block text-sm font-medium text-ink"
              >
                简短标题（最多 16 字）
              </label>
              <input
                id={titleInputId}
                type="text"
                maxLength={16}
                value={eventTitle}
                onChange={(e) => {
                  setEventTitle(e.target.value);
                  if (eventError) setEventError("");
                }}
                placeholder="例如：停用夜间酸类精华"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-black/[0.08] bg-surface px-3 py-2 text-base text-ink"
              />
            </div>
          </div>

          <fieldset className="mt-4 min-w-0 border-0 p-0">
            <legend className="text-sm font-medium text-ink">变动类别</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {ROUTINE_EVENT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={eventCategory === cat.id}
                  onClick={() => setEventCategory(cat.id)}
                  className={
                    eventCategory === cat.id ? pillActiveClass : pillIdleClass
                  }
                >
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {eventError ? (
            <p role="alert" className="mt-3 text-sm font-medium text-primary">
              {eventError}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              className={primaryButtonClass}
              onClick={handleAddEvent}
            >
              添加到趋势时间轴
            </button>
            <button
              type="button"
              className={quietLinkClass}
              onClick={() => {
                setEventFormOpen(false);
                setEventError("");
              }}
            >
              <span>取消</span>
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
