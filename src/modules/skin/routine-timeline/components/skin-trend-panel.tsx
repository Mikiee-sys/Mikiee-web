"use client";

import { useId, useMemo, useState } from "react";
import { primaryButtonClass, quietLinkClass } from "@/shared/content/ui";
import { useDailySkinLog } from "../../daily-log/components/daily-log-provider";
import { extractRoutineEventsFromDaily } from "../../daily-log/lib/daily-log";
import { useRecordDraft } from "../../first-record/components/record-draft";
import { lesionTypes, type CellMap, type LesionId } from "../../first-record/lib/first-record";
import {
  ROUTINE_EVENT_CATEGORIES,
  SEED_ROUTINE_EVENTS,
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

const pillIdleClass =
  "optical-glass-btn inline-flex min-h-9 cursor-pointer items-center justify-center px-3.5 py-1.5 text-sm font-medium text-ink";
const pillActiveClass =
  "inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full bg-mist px-3.5 py-1.5 text-sm font-semibold text-primary ring-1 ring-primary/35 shadow-[0_2px_8px_rgba(0,102,204,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 active:scale-[0.96]";

const dimIdleClass =
  "optical-glass-btn inline-flex min-h-10 cursor-pointer items-center justify-center px-4 py-1.5 text-sm font-medium text-ink";
const dimActiveClass =
  "inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-surface shadow-[0_2px_10px_rgba(0,102,204,0.22)] transition-all duration-200 active:scale-[0.96]";

export function SkinTrendPanel() {
  const { draft } = useRecordDraft();
  const { daysByDate } = useDailySkinLog();
  const [rangeDays, setRangeDays] = useState<TrendRangeDays>(14);
  const [dimension, setDimension] = useState<TrendDimension>("lesion");
  const [area, setArea] = useState<TrendAreaFilter>("chin");
  const [lesion, setLesion] = useState<LesionId>("red");
  const [events, setEvents] = useState<RoutineEvent[]>(SEED_ROUTINE_EVENTS);

  const [eventFormOpen, setEventFormOpen] = useState(false);
  const [eventDate, setEventDate] = useState("2026-12-05");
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
        draftCells: draft.cells,
        dailyCellsByDate,
      }),
    [dimension, area, lesion, rangeDays, draft.cells, dailyCellsByDate],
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

  // SVG chart geometry
  const chartWidth = 760;
  const chartHeight = 270;
  const padLeft = dimension === "lesion" ? 44 : 96;
  const padRight = 24;
  const padTop = 44;
  const padBottom = 38;
  const plotWidth = chartWidth - padLeft - padRight;
  const plotHeight = chartHeight - padTop - padBottom;

  const pointCount = series.points.length;
  const xFor = (idx: number) =>
    pointCount <= 1
      ? padLeft + plotWidth / 2
      : padLeft + (idx / (pointCount - 1)) * plotWidth;
  const yFor = (val: number) =>
    padTop + plotHeight - (val / Math.max(1, series.yMax)) * plotHeight;

  const dateIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    series.points.forEach((p, i) => map.set(p.date, i));
    return map;
  }, [series.points]);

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
    setEventTitle("");
    setEventError("");
    setEventFormOpen(false);
  }

  function handleRemoveEvent(id: string) {
    setEvents((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <section
      aria-labelledby="skin-trend-heading"
      data-skin-trends="ready"
      className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="skin-trend-heading" className="text-2xl leading-snug">
            单维度变化趋势与护肤变动
          </h2>
          <p className="mt-1.5 text-base leading-relaxed text-ink">
            仅呈现观察到的同步变化，不做因果定性；未填或不确定处保留断线，绝不补 0。
          </p>
        </div>

        <div
          role="group"
          aria-label="趋势时间范围"
          className="liquid-pagination"
        >
          {([14, 30] as const).map((days) => {
            const active = rangeDays === days;
            return (
              <button
                key={days}
                type="button"
                aria-pressed={active}
                onClick={() => setRangeDays(days)}
                className={
                  active
                    ? "min-h-9 cursor-pointer rounded-full bg-surface px-4 py-1 text-sm font-semibold text-ink shadow-[0_2px_8px_rgba(0,0,0,0.1)]"
                    : "min-h-9 cursor-pointer rounded-full px-4 py-1 text-sm font-medium text-ink-muted hover:text-ink"
                }
              >
                近 {days} 天
              </button>
            );
          })}
        </div>
      </div>

      {/* Dimension tabs */}
      <div
        role="group"
        aria-label="选择观察维度"
        className="mt-5 flex flex-wrap gap-2"
      >
        {TREND_DIMENSION_OPTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={dimension === item.id}
            onClick={() => setDimension(item.id)}
            className={dimension === item.id ? dimActiveClass : dimIdleClass}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Area & Lesion chips when lesion dimension is active */}
      {dimension === "lesion" ? (
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-2">
          <div
            role="group"
            aria-label="选择面部部位"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-sm font-bold text-purple">部位：</span>
            {TREND_AREA_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={area === item.id}
                onClick={() => setArea(item.id)}
                className={area === item.id ? pillActiveClass : pillIdleClass}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label="选择皮损类型"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-sm font-bold text-purple">类型：</span>
            {lesionTypes.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={lesion === item.id}
                onClick={() => setLesion(item.id)}
                className={lesion === item.id ? pillActiveClass : pillIdleClass}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Chart Frame */}
      <div className="mt-5 rounded-lg border border-line bg-cream/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-lg font-bold leading-snug">{series.title}</h3>
          <span className="text-sm font-bold text-ink/80">
            {series.unit} · 示例趋势演示
          </span>
        </div>

        <div className="mt-3 overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            role="img"
            aria-label={`${series.title}，共 ${series.points.length} 天，其中 ${series.emptyCount} 天未填，${series.uncertainCount} 天不确定`}
            className="h-auto w-full min-w-[540px]"
          >
            {/* Horizontal grid lines and Y ticks */}
            {series.yTicks.map((tick) => {
              const y = yFor(tick.value);
              return (
                <g key={tick.value}>
                  <line
                    x1={padLeft}
                    x2={chartWidth - padRight}
                    y1={y}
                    y2={y}
                    stroke="var(--color-line)"
                    strokeWidth="1"
                    strokeDasharray={tick.value === 0 ? undefined : "4 4"}
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="12"
                    fill="var(--color-ink)"
                  >
                    {tick.label}
                  </text>
                </g>
              );
            })}

            {/* Skincare Routine Event Markers (vertical dashed stems + pills) */}
            {visibleEvents.map((ev, evIdx) => {
              const idx = dateIndexMap.get(ev.date);
              if (idx === undefined) return null;
              const x = xFor(idx);
              const badgeY = evIdx % 2 === 0 ? 14 : 28;
              const pillWidth = Math.max(76, ev.title.length * 13 + 18);
              const clampedX = Math.max(
                padLeft + pillWidth / 2,
                Math.min(chartWidth - padRight - pillWidth / 2, x),
              );
              return (
                <g key={ev.id}>
                  <line
                    x1={x}
                    x2={x}
                    y1={badgeY + 12}
                    y2={padTop + plotHeight}
                    stroke="var(--color-purple)"
                    strokeWidth="1.25"
                    strokeDasharray="3 3"
                    opacity="0.45"
                  />
                  <rect
                    x={clampedX - pillWidth / 2}
                    y={badgeY - 10}
                    width={pillWidth}
                    height={22}
                    rx={11}
                    fill="var(--color-chip)"
                    stroke="var(--color-purple)"
                    strokeWidth="1"
                  />
                  <text
                    x={clampedX}
                    y={badgeY + 5}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="var(--color-purple)"
                  >
                    {ev.title}
                  </text>
                </g>
              );
            })}

            {/* Contiguous line segments (explicitly broken over empty/uncertain days) */}
            {segments.map((seg, segIdx) => {
              if (seg.length < 2) return null;
              const d = seg
                .map(
                  (pt, i) =>
                    `${i === 0 ? "M" : "L"} ${xFor(pt.index).toFixed(1)} ${yFor(pt.value).toFixed(1)}`,
                )
                .join(" ");
              return (
                <path
                  key={`seg-${segIdx}`}
                  d={d}
                  fill="none"
                  stroke="var(--color-purple)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}

            {/* Data points + explicit uncertain & empty indicators */}
            {series.points.map((day, idx) => {
              const x = xFor(idx);
              const showXLabel =
                rangeDays === 14 || idx % 3 === 0 || idx === pointCount - 1;

              return (
                <g key={day.date}>
                  {showXLabel ? (
                    <text
                      x={x}
                      y={chartHeight - 10}
                      textAnchor="middle"
                      fontSize="11"
                      fill="var(--color-ink)"
                    >
                      {day.shortLabel}
                    </text>
                  ) : null}

                  {day.point.kind === "value" ? (
                    <circle
                      cx={x}
                      cy={yFor(day.point.value)}
                      r="4.5"
                      fill="var(--color-purple)"
                      stroke="var(--color-paper)"
                      strokeWidth="1.5"
                    />
                  ) : null}

                  {day.point.kind === "uncertain" ? (
                    <g>
                      <circle
                        cx={x}
                        cy={padTop + plotHeight * 0.42}
                        r="5"
                        fill="var(--color-paper)"
                        stroke="var(--color-purple)"
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y={padTop + plotHeight * 0.42 - 10}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="var(--color-purple)"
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
                        stroke="var(--color-line)"
                        strokeWidth="2"
                        strokeDasharray="2 2"
                      />
                      <text
                        x={x}
                        y={padTop + plotHeight * 0.56 - 7}
                        textAnchor="middle"
                        fontSize="11"
                        fill="var(--color-ink)"
                      >
                        未填
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Chart Legend */}
        <ul
          aria-label="趋势图图例"
          className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 p-0 text-sm text-ink list-none"
        >
          <li className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block size-2.5 rounded-full bg-purple"
            />
            <span>明确计数 / 记录</span>
          </li>
          <li className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block size-2.5 rounded-full border-2 border-purple bg-paper"
            />
            <span>未填 / 不确定（断线不补 0）</span>
          </li>
          <li className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-0.5 w-4 border-t-2 border-dashed border-purple"
            />
            <span>护肤变动事件标记</span>
          </li>
        </ul>
      </div>

      {/* Skincare Routine Events + Synchronous Observation Footer */}
      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {visibleEvents.map((ev) => (
              <span
                key={ev.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-chip px-3 py-1 text-sm font-bold text-purple"
              >
                <span>
                  {ev.shortLabel} {ev.title}
                </span>
                {ev.isUserAdded ? (
                  <button
                    type="button"
                    aria-label={`移除护肤变动 ${ev.title}`}
                    onClick={() => handleRemoveEvent(ev.id)}
                    className="ml-1 cursor-pointer rounded-full px-1 text-xs text-ink underline hover:text-purple"
                  >
                    移除
                  </button>
                ) : null}
              </span>
            ))}
          </div>

          <p className="mt-3 rounded-md border-l-4 border-l-yellow bg-cream px-4 py-3 text-sm font-bold leading-relaxed text-ink sm:text-base">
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
          className="mt-5 rounded-lg border-2 border-purple bg-cream p-4 sm:p-5"
        >
          <h3 className="text-lg font-bold leading-snug">
            记录一次护肤变动（仅保留在本次访问）
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-ink">
            只记录客观变动事实（如换洁面、停用酸类、精简保湿），方便在趋势图上同步回看。
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={dateSelectId}
                className="block text-sm font-bold text-purple"
              >
                变动日期
              </label>
              <select
                id={dateSelectId}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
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
                className="block text-sm font-bold text-purple"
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
                className="mt-1 min-h-11 w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
              />
            </div>
          </div>

          <fieldset className="mt-4 min-w-0 border-0 p-0">
            <legend className="text-sm font-bold text-purple">变动类别</legend>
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
                  {cat.label}
                </button>
              ))}
            </div>
          </fieldset>

          {eventError ? (
            <p role="alert" className="mt-3 text-sm font-bold text-purple">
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
              取消
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
