"use client";

import { useMemo, useState } from "react";
import {
  recordAreas,
  lesionTypes,
  type LesionId,
} from "../first-record/lib/first-record";
import type { DailySkinEntry } from "../daily-log/lib/daily-log";
import {
  buildTrendSeries,
  type AreaFilter,
  type ObservationPoint,
  type SkincareChangeEvent,
  type TrendDimension,
  type TrendRange,
} from "./lib/observation-data";

const DIMENSION_TABS: { key: TrendDimension; label: string }[] = [
  { key: "lesion", label: "皮损计数" },
  { key: "oil", label: "出油体感" },
  { key: "sensitivity", label: "敏感表现" },
];

const AREA_CHIPS: { key: AreaFilter; label: string }[] = [
  { key: "all", label: "全部部位" },
  { key: "tzone", label: "T 区" },
  ...recordAreas.map((a) => ({ key: a.id as AreaFilter, label: a.label })),
];

const LESION_CHIPS: { key: "all" | LesionId; label: string }[] = [
  { key: "all", label: "全部类型" },
  ...lesionTypes.map((l) => ({ key: l.id, label: l.label })),
];

function buildSegments(
  points: ObservationPoint[],
  xFor: (i: number) => number,
  yFor: (v: number) => number,
): string[] {
  const paths: string[] = [];
  let current: string[] = [];
  points.forEach((pt, idx) => {
    if (pt.status === "explicit" && pt.value != null) {
      const cmd = current.length === 0 ? "M" : "L";
      current.push(`${cmd} ${xFor(idx).toFixed(1)} ${yFor(pt.value).toFixed(1)}`);
    } else if (current.length > 0) {
      paths.push(current.join(" "));
      current = [];
    }
  });
  if (current.length > 0) paths.push(current.join(" "));
  return paths;
}

export function SkinTrendChartCard({
  today,
  liveEntries,
  routineEvents,
  onAddEvent,
}: {
  today: string;
  liveEntries: DailySkinEntry[];
  routineEvents: SkincareChangeEvent[];
  onAddEvent: (event: { date: string; label: string; note?: string }) => void;
}) {
  const [range, setRange] = useState<TrendRange>(14);
  const [dimension, setDimension] = useState<TrendDimension>("lesion");
  const [area, setArea] = useState<AreaFilter>("all");
  const [lesion, setLesion] = useState<"all" | LesionId>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [evtDate, setEvtDate] = useState(today);
  const [evtLabel, setEvtLabel] = useState("");
  const [evtNote, setEvtNote] = useState("");

  const points = useMemo(
    () =>
      buildTrendSeries({
        range,
        dimension,
        area,
        lesion,
        today,
        liveEntries,
      }),
    [range, dimension, area, lesion, today, liveEntries],
  );

  const width = 760;
  const height = 240;
  const padL = 36;
  const padR = 20;
  const padT = 28;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxVal =
    dimension === "lesion"
      ? Math.max(
          8,
          ...points.map((p) => (p.value != null ? p.value + 2 : 0)),
        )
      : 3;

  const xFor = (i: number) =>
    points.length <= 1
      ? padL + innerW / 2
      : padL + (i / (points.length - 1)) * innerW;
  const yFor = (v: number) => padT + innerH - (v / maxVal) * innerH;

  const segments = buildSegments(points, xFor, yFor);

  const dateIndexMap = new Map(points.map((p, idx) => [p.date, idx]));
  const visibleEvents = routineEvents.filter((evt) => dateIndexMap.has(evt.date));

  const explicitCount = points.filter((p) => p.status === "explicit").length;
  const uncertainCount = points.filter((p) => p.status === "uncertain").length;
  const emptyCount = points.filter((p) => p.status === "empty").length;

  function handleSaveEvent() {
    const trimmed = evtLabel.trim();
    if (!trimmed) return;
    onAddEvent({
      date: evtDate || today,
      label: trimmed,
      ...(evtNote.trim() ? { note: evtNote.trim() } : {}),
    });
    setEvtLabel("");
    setEvtNote("");
    setModalOpen(false);
  }

  return (
    <section className="rounded-2xl border border-skin-line bg-skin-surface p-6 shadow-card">
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-skin-ink">
            单维度变化趋势与护肤变动
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-skin-muted">
            只展示你记录的客观变化与护肤调整节点；「不确定」与「未填」保留真实断点，不拉平也不补 0。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-skin-line bg-skin-canvas p-1">
            {([14, 30] as TrendRange[]).map((days) => (
              <button
                key={days}
                type="button"
                className={
                  range === days
                    ? "cursor-pointer rounded-lg bg-skin-primary px-3 py-1.5 text-xs font-bold text-skin-surface"
                    : "cursor-pointer rounded-lg px-3 py-1.5 text-xs text-skin-muted hover:text-skin-ink"
                }
                onClick={() => setRange(days)}
              >
                近 {days} 天
              </button>
            ))}
          </div>
          <button
            type="button"
            className="min-h-9 cursor-pointer rounded-xl border border-skin-accent/40 bg-skin-accent-soft px-3.5 text-xs font-bold text-skin-accent transition-colors hover:bg-skin-accent hover:text-skin-surface"
            onClick={() => {
              setEvtDate(today);
              setModalOpen(true);
            }}
          >
            + 标记护肤变动
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 space-y-3 border-t border-skin-line pt-4">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="观察维度">
          {DIMENSION_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={dimension === tab.key}
              className={
                dimension === tab.key
                  ? "cursor-pointer rounded-xl bg-skin-primary px-3.5 py-1.5 text-xs font-bold text-skin-surface"
                  : "cursor-pointer rounded-xl border border-skin-line bg-skin-canvas px-3.5 py-1.5 text-xs text-skin-muted hover:text-skin-ink"
              }
              onClick={() => setDimension(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold text-skin-muted">部位：</span>
          {AREA_CHIPS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={
                area === item.key
                  ? "cursor-pointer rounded-lg bg-skin-primary-soft px-2.5 py-1 text-xs font-bold text-skin-primary ring-1 ring-skin-primary/30"
                  : "cursor-pointer rounded-lg bg-skin-canvas px-2.5 py-1 text-xs text-skin-muted ring-1 ring-skin-line hover:text-skin-ink"
              }
              onClick={() => setArea(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {dimension === "lesion" ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-bold text-skin-muted">类型：</span>
            {LESION_CHIPS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={
                  lesion === item.key
                    ? "cursor-pointer rounded-lg bg-skin-accent-soft px-2.5 py-1 text-xs font-bold text-skin-accent ring-1 ring-skin-accent/30"
                    : "cursor-pointer rounded-lg bg-skin-canvas px-2.5 py-1 text-xs text-skin-muted ring-1 ring-skin-line hover:text-skin-ink"
                }
                onClick={() => setLesion(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* SVG Line Chart */}
      <div className="mt-5 overflow-x-auto rounded-xl border border-skin-line bg-skin-canvas p-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[540px]"
          role="img"
          aria-label="单维度变化趋势与护肤变动折线图"
        >
          {/* Horizontal grid lines */}
          {[0, 0.33, 0.66, 1].map((ratio) => {
            const y = padT + innerH * (1 - ratio);
            const valLabel = Math.round(maxVal * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="var(--color-skin-line)"
                  strokeDasharray={ratio === 0 ? undefined : "4 4"}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--color-skin-muted)"
                >
                  {valLabel}
                </text>
              </g>
            );
          })}

          {/* Skincare change event vertical markers */}
          {visibleEvents.map((evt) => {
            const idx = dateIndexMap.get(evt.date);
            if (idx == null) return null;
            const x = xFor(idx);
            return (
              <g key={evt.id}>
                <line
                  x1={x}
                  y1={padT - 8}
                  x2={x}
                  y2={height - padB}
                  stroke="var(--color-skin-accent)"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text
                  x={x}
                  y={padT - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="var(--color-skin-accent)"
                >
                  {evt.shortDate} {evt.label}
                </text>
              </g>
            );
          })}

          {/* Disconnected line segments */}
          {segments.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="none"
              stroke="var(--color-skin-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Points */}
          {points.map((pt, idx) => {
            const x = xFor(idx);
            const showTick =
              range === 14 || idx % 3 === 0 || idx === points.length - 1;
            return (
              <g key={pt.date}>
                {pt.status === "explicit" && pt.value != null ? (
                  <circle
                    cx={x}
                    cy={yFor(pt.value)}
                    r="4.5"
                    fill="var(--color-skin-primary)"
                    stroke="var(--color-skin-surface)"
                    strokeWidth="2"
                  >
                    <title>{`${pt.date} · ${pt.detailLabel}`}</title>
                  </circle>
                ) : pt.status === "uncertain" ? (
                  <circle
                    cx={x}
                    cy={padT + innerH - 12}
                    r="4.5"
                    fill="var(--color-skin-surface)"
                    stroke="var(--color-skin-amber)"
                    strokeWidth="2"
                  >
                    <title>{`${pt.date} · ${pt.detailLabel}`}</title>
                  </circle>
                ) : (
                  <rect
                    x={x - 4}
                    y={padT + innerH - 4}
                    width="8"
                    height="8"
                    rx="2"
                    fill="none"
                    stroke="var(--color-skin-muted)"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  >
                    <title>{`${pt.date} · ${pt.detailLabel}`}</title>
                  </rect>
                )}
                {showTick ? (
                  <text
                    x={x}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fill="var(--color-skin-muted)"
                  >
                    {pt.shortDate}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-skin-line pt-3 text-xs text-skin-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-skin-primary" />
            明确数值（{explicitCount} 天）
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full border-2 border-skin-amber bg-skin-surface" />
            不确定（{uncertainCount} 天，不计入均值）
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs border border-dashed border-skin-muted" />
            未填断点（{emptyCount} 天）
          </span>
          <span className="inline-flex items-center gap-1.5 text-skin-accent">
            <span className="h-3 w-0 border-l-2 border-dashed border-skin-accent" />
            护肤变动节点（{visibleEvents.length} 处）
          </span>
        </div>
      </div>

      {/* Synchronized observation box (correlation, not causation) */}
      <div className="mt-4 rounded-xl bg-skin-mist px-4 py-3 text-xs leading-relaxed text-skin-ink">
        <span className="font-bold text-skin-primary">同步观察记录：</span>
        在最近 {range} 天窗口中，共有 {explicitCount} 天记录了明确数值；期间标注了{" "}
        {visibleEvents.length} 次护肤变动（
        {visibleEvents.map((e) => `${e.shortDate} ${e.label}`).join("、") || "暂无"}
        ）。以上仅呈现同一时间轴上的同步变化，不代表因果关系。
      </div>

      {/* Add skincare event modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-skin-ink/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="标记护肤变动"
        >
          <div className="w-full max-w-md rounded-2xl border border-skin-line bg-skin-surface p-6 shadow-card">
            <h3 className="font-serif text-lg font-bold text-skin-ink">
              标记护肤变动
            </h3>
            <p className="mt-1 text-xs text-skin-muted">
              记下启用、停用或更换某款护肤品的日期，方便在趋势图上同步对照。
            </p>
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="text-xs font-bold text-skin-ink">变动日期</span>
                <input
                  type="date"
                  className="mt-1 min-h-10 w-full rounded-lg border border-skin-line bg-skin-canvas px-3 text-sm text-skin-ink"
                  value={evtDate}
                  max={today}
                  onChange={(e) => setEvtDate(e.target.value)}
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-skin-ink">
                  变动事项（如：启用温和洁面）
                </span>
                <input
                  type="text"
                  className="mt-1 min-h-10 w-full rounded-lg border border-skin-line bg-skin-canvas px-3 text-sm text-skin-ink"
                  placeholder="例：停用水杨酸棉片"
                  value={evtLabel}
                  maxLength={30}
                  onChange={(e) => setEvtLabel(e.target.value)}
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-skin-ink">备注（选填）</span>
                <input
                  type="text"
                  className="mt-1 min-h-10 w-full rounded-lg border border-skin-line bg-skin-canvas px-3 text-sm text-skin-ink"
                  placeholder="例：观察泛红是否缓和"
                  value={evtNote}
                  maxLength={80}
                  onChange={(e) => setEvtNote(e.target.value)}
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="min-h-9 cursor-pointer rounded-lg border border-skin-line px-3.5 text-xs text-skin-muted hover:text-skin-ink"
                onClick={() => setModalOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="min-h-9 cursor-pointer rounded-lg bg-skin-primary px-4 text-xs font-bold text-skin-surface hover:bg-skin-primary-hover"
                onClick={handleSaveEvent}
              >
                标在趋势图上
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
