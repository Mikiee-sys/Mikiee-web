/**
 * Pure data helpers for single-dimension skin trends and skincare routine change overlays.
 * Missing ("empty") and "uncertain" days are strictly preserved as line breaks — never zero-filled.
 */

import {
  RANGE_LEVELS,
  lesionTypes,
  rangeLevelLabel,
  rangeLevelScore,
  recordAreas,
  tZoneRollup,
  type AreaId,
  type CellMap,
  type LesionId,
} from "../../first-record/lib/first-record";

export type TrendDimension = "lesion" | "oil" | "sensitivity";
export type TrendRangeDays = 14 | 30;
export type TrendAreaFilter = AreaId | "tZone";

export type TrendPointValue =
  | { kind: "empty" }
  | { kind: "uncertain" }
  | { kind: "value"; value: number; valueLabel?: string };

export type TrendDayPoint = {
  /** ISO-like short date key, e.g. "2026-12-06" */
  date: string;
  /** Display label on X axis, e.g. "12/06" */
  shortLabel: string;
  point: TrendPointValue;
};

export type RoutineEventCategory =
  | "start_product"
  | "stop_product"
  | "simplify"
  | "active_ingredient"
  | "other";

export type RoutineEvent = {
  id: string;
  date: string;
  shortLabel: string;
  title: string;
  category: RoutineEventCategory;
  note?: string;
  isUserAdded?: boolean;
};

export const ROUTINE_EVENT_CATEGORIES: {
  id: RoutineEventCategory;
  label: string;
}[] = [
  { id: "start_product", label: "启用新产品" },
  { id: "stop_product", label: "停用某产品" },
  { id: "simplify", label: "精简保湿" },
  { id: "active_ingredient", label: "使用功效类" },
  { id: "other", label: "其他护肤变动" },
];

export const TREND_AREA_OPTIONS: { id: TrendAreaFilter; label: string }[] = [
  ...recordAreas.map((a) => ({ id: a.id as TrendAreaFilter, label: a.label })),
  { id: "tZone", label: "T 区" },
];

export const TREND_DIMENSION_OPTIONS: {
  id: TrendDimension;
  label: string;
}[] = [
  { id: "lesion", label: "皮损计数" },
  { id: "oil", label: "出油体感" },
  { id: "sensitivity", label: "敏感表现" },
];

const OIL_LEVEL_LABELS = ["", "几乎不出油", "比较平衡", "轻微出油", "出油明显"];
const SENSITIVITY_LEVEL_LABELS = ["", "暂无敏感", "轻微泛红", "明显泛红/发痒", "刺痛或不适"];

/** Base timeline dates (30 days ending on 2026-12-06 for deterministic prototype demo). */
const BASE_END_DATE = new Date("2026-12-06T00:00:00Z");

function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[1]}/${parts[2]}`;
}

export function buildDateWindow(rangeDays: TrendRangeDays): {
  date: string;
  shortLabel: string;
}[] {
  const days: { date: string; shortLabel: string }[] = [];
  for (let offset = rangeDays - 1; offset >= 0; offset -= 1) {
    const dt = new Date(BASE_END_DATE);
    dt.setUTCDate(dt.getUTCDate() - offset);
    const iso = formatIsoDate(dt);
    days.push({ date: iso, shortLabel: formatShortDate(iso) });
  }
  return days;
}

export const SEED_ROUTINE_EVENTS: RoutineEvent[] = [
  {
    id: "seed-evt-1",
    date: "2026-11-25",
    shortLabel: "11/25",
    title: "启用温和洁面",
    category: "start_product",
    note: "换成无香精氨基酸洁面，早晚温水洗脸。",
  },
  {
    id: "seed-evt-2",
    date: "2026-11-29",
    shortLabel: "11/29",
    title: "停用酸类精华",
    category: "stop_product",
    note: "暂时停掉晚间去角质酸类，给皮肤留出缓冲观察期。",
  },
  {
    id: "seed-evt-3",
    date: "2026-12-03",
    shortLabel: "12/03",
    title: "精简基础保湿",
    category: "simplify",
    note: "只保留基础保湿乳与日间防晒，减少叠加步骤。",
  },
];

/**
 * Deterministic prototype samples for 14-day / 30-day illustrative curves.
 * null = 未填 (empty), "u" = 不确定 (uncertain), number = 明确数值.
 */
const CHIN_RED_14: (number | "u" | null)[] = [
  3, 4, 4, 5, "u", 4, 4, 3, null, 3, 2, 2, 2, 2,
];

const GENERIC_PATTERNS: (number | "u" | null)[][] = [
  [2, 2, 3, "u", 2, 2, null, 1, 1, 2, 1, 1, 1, 0],
  [4, 4, 5, 4, 3, null, 3, 3, "u", 2, 2, 3, 2, 2],
  [1, 1, 2, 2, 1, 1, 1, null, 1, 0, 0, "u", 0, 0],
];

const OIL_14: (number | "u" | null)[] = [
  3, 4, 4, 3, "u", 3, 3, 2, null, 2, 2, 3, 2, 2,
];

const SENSITIVITY_14: (number | "u" | null)[] = [
  3, 3, 4, 3, "u", 2, 2, 2, null, 1, 1, 1, 1, 1,
];

function rawToPoint(
  raw: number | "u" | null,
  labelLookup?: string[],
): TrendPointValue {
  if (raw === null) return { kind: "empty" };
  if (raw === "u") return { kind: "uncertain" };
  return {
    kind: "value",
    value: raw,
    valueLabel: labelLookup?.[raw],
  };
}

function expandToRange(
  last14: (number | "u" | null)[],
  rangeDays: TrendRangeDays,
): (number | "u" | null)[] {
  if (rangeDays === 14) return last14;
  // Prepend 16 earlier illustrative days with realistic gaps
  const earlier16: (number | "u" | null)[] = [
    2, 3, null, 3, 3, 4, "u", 4, 3, 3, null, 4, 4, 3, 3, 3,
  ];
  return [...earlier16, ...last14];
}

export type TrendSeries = {
  title: string;
  unit: string;
  yMax: number;
  yTicks: { value: number; label: string }[];
  points: TrendDayPoint[];
  latestValue: number | null;
  emptyCount: number;
  uncertainCount: number;
};

const RANGE_LEVEL_LABELS = RANGE_LEVELS.map((r) => r.label);
const RANGE_14: (number | "u" | null)[] = [
  2, 2, 2, 3, "u", 2, 2, 1, null, 1, 1, 1, 1, 1,
];

export function buildTrendSeries({
  dimension,
  area,
  lesion,
  rangeDays,
  draftCells,
  dailyCellsByDate,
}: {
  dimension: TrendDimension;
  area: TrendAreaFilter;
  lesion: LesionId;
  rangeDays: TrendRangeDays;
  draftCells?: CellMap;
  dailyCellsByDate?: Record<string, CellMap>;
}): TrendSeries {
  const windowDays = buildDateWindow(rangeDays);

  if (dimension === "oil") {
    const rawList = expandToRange(OIL_14, rangeDays);
    const points = windowDays.map((day, idx) => ({
      ...day,
      point: rawToPoint(rawList[idx] ?? null, OIL_LEVEL_LABELS),
    }));
    return finalizeSeries({
      title: `整体出油体感（近 ${rangeDays} 天观察）`,
      unit: "体感档位",
      yMax: 4,
      yTicks: [1, 2, 3, 4].map((v) => ({ value: v, label: OIL_LEVEL_LABELS[v] })),
      points,
    });
  }

  if (dimension === "sensitivity") {
    const rawList = expandToRange(SENSITIVITY_14, rangeDays);
    const points = windowDays.map((day, idx) => ({
      ...day,
      point: rawToPoint(rawList[idx] ?? null, SENSITIVITY_LEVEL_LABELS),
    }));
    return finalizeSeries({
      title: `敏感表现观察（近 ${rangeDays} 天观察）`,
      unit: "体感档位",
      yMax: 4,
      yTicks: [1, 2, 3, 4].map((v) => ({
        value: v,
        label: SENSITIVITY_LEVEL_LABELS[v],
      })),
      points,
    });
  }

  const areaLabel =
    TREND_AREA_OPTIONS.find((item) => item.id === area)?.label ?? "下巴";
  const lesionDef = lesionTypes.find((item) => item.id === lesion);
  const lesionLabel = lesionDef?.label ?? "红肿痘";
  const isRangeMode = lesionDef?.inputMode === "range";

  if (isRangeMode) {
    const rawList = expandToRange(RANGE_14, rangeDays);
    const points: TrendDayPoint[] = windowDays.map((day, idx) => {
      const dailyCells = dailyCellsByDate?.[day.date];
      if (dailyCells && area !== "tZone") {
        const cell = dailyCells[area][lesion];
        if (cell.kind === "range") {
          return {
            ...day,
            point: {
              kind: "value",
              value: rangeLevelScore(cell.level),
              valueLabel: rangeLevelLabel(cell.level),
            },
          };
        }
        if (cell.kind === "uncertain") {
          return { ...day, point: { kind: "uncertain" } };
        }
      }
      return {
        ...day,
        point: rawToPoint(rawList[idx] ?? null, RANGE_LEVEL_LABELS),
      };
    });

    if (draftCells && area !== "tZone" && points.length > 0) {
      const lastIdx = points.length - 1;
      const hasDailyToday = Boolean(dailyCellsByDate?.[points[lastIdx].date]);
      if (!hasDailyToday) {
        const cell = draftCells[area][lesion];
        if (cell.kind === "range") {
          points[lastIdx] = {
            ...points[lastIdx],
            point: {
              kind: "value",
              value: rangeLevelScore(cell.level),
              valueLabel: rangeLevelLabel(cell.level),
            },
          };
        } else if (cell.kind === "uncertain") {
          points[lastIdx] = {
            ...points[lastIdx],
            point: { kind: "uncertain" },
          };
        }
      }
    }

    return finalizeSeries({
      title: `${areaLabel} · ${lesionLabel}（近 ${rangeDays} 天范围观察）`,
      unit: "范围档位",
      yMax: 3,
      yTicks: RANGE_LEVELS.map((r) => ({ value: r.score, label: r.label })),
      points,
    });
  }

  let base14: (number | "u" | null)[];
  if (area === "chin" && lesion === "red") {
    base14 = [...CHIN_RED_14];
  } else {
    const hash =
      area.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) +
      lesion.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    base14 = [...GENERIC_PATTERNS[hash % GENERIC_PATTERNS.length]];
  }

  const rawList = expandToRange(base14, rangeDays);
  const points: TrendDayPoint[] = windowDays.map((day, idx) => {
    const dailyCells = dailyCellsByDate?.[day.date];
    if (dailyCells) {
      if (area === "tZone") {
        const rollup = tZoneRollup(
          dailyCells.forehead[lesion],
          dailyCells.nose[lesion],
          "count",
        );
        if (rollup.kind === "sum") {
          return { ...day, point: { kind: "value", value: rollup.value } };
        }
      } else {
        const cell = dailyCells[area][lesion];
        if (cell.kind === "count") {
          return { ...day, point: { kind: "value", value: cell.value } };
        }
        if (cell.kind === "uncertain") {
          return { ...day, point: { kind: "uncertain" } };
        }
      }
    }
    return {
      ...day,
      point: rawToPoint(rawList[idx] ?? null),
    };
  });

  // Fallback to FirstRecord draft on latest day if no daily log overrides it
  if (draftCells && points.length > 0) {
    const lastIndex = points.length - 1;
    const hasDailyToday = Boolean(dailyCellsByDate?.[points[lastIndex].date]);
    if (!hasDailyToday) {
      if (area === "tZone") {
        const rollup = tZoneRollup(
          draftCells.forehead[lesion],
          draftCells.nose[lesion],
          "count",
        );
        if (rollup.kind === "sum") {
          points[lastIndex] = {
            ...points[lastIndex],
            point: { kind: "value", value: rollup.value },
          };
        }
      } else {
        const cell = draftCells[area][lesion];
        if (cell.kind === "count") {
          points[lastIndex] = {
            ...points[lastIndex],
            point: { kind: "value", value: cell.value },
          };
        } else if (cell.kind === "uncertain") {
          points[lastIndex] = {
            ...points[lastIndex],
            point: { kind: "uncertain" },
          };
        }
      }
    }
  }

  const maxRecorded = points.reduce(
    (max, item) =>
      item.point.kind === "value" ? Math.max(max, item.point.value) : max,
    0,
  );
  const yMax = Math.max(6, Math.ceil(maxRecorded / 2) * 2);
  const step = yMax <= 6 ? 1 : Math.ceil(yMax / 6);
  const yTicks: { value: number; label: string }[] = [];
  for (let v = 0; v <= yMax; v += step) {
    yTicks.push({ value: v, label: String(v) });
  }

  return finalizeSeries({
    title: `${areaLabel} · ${lesionLabel}（近 ${rangeDays} 天记录）`,
    unit: "单位：颗",
    yMax,
    yTicks,
    points,
  });
}

function finalizeSeries({
  title,
  unit,
  yMax,
  yTicks,
  points,
}: {
  title: string;
  unit: string;
  yMax: number;
  yTicks: { value: number; label: string }[];
  points: TrendDayPoint[];
}): TrendSeries {
  let latestValue: number | null = null;
  let emptyCount = 0;
  let uncertainCount = 0;
  for (const item of points) {
    if (item.point.kind === "value") latestValue = item.point.value;
    else if (item.point.kind === "empty") emptyCount += 1;
    else uncertainCount += 1;
  }
  return {
    title,
    unit,
    yMax,
    yTicks,
    points,
    latestValue,
    emptyCount,
    uncertainCount,
  };
}

/**
 * Splits a series into contiguous runs of explicit numeric values so SVG lines
 * visibly break over empty or uncertain days instead of bridging or zeroing them.
 */
export function splitLineSegments(
  points: TrendDayPoint[],
): { index: number; value: number }[][] {
  const segments: { index: number; value: number }[][] = [];
  let current: { index: number; value: number }[] = [];

  points.forEach((item, index) => {
    if (item.point.kind === "value") {
      current.push({ index, value: item.point.value });
    } else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  });

  if (current.length > 0) {
    segments.push(current);
  }
  return segments;
}

/**
 * Generates a calm, strictly non-causal observation note describing synchronous shifts.
 */
export function buildSynchronousObservation(
  series: TrendSeries,
  visibleEvents: RoutineEvent[],
): string {
  const gapParts: string[] = [];
  if (series.emptyCount > 0) gapParts.push(`${series.emptyCount} 天未填`);
  if (series.uncertainCount > 0)
    gapParts.push(`${series.uncertainCount} 天不确定`);
  const gapNote =
    gapParts.length > 0
      ? `（期间 ${gapParts.join("、")}，已保留断线不补 0）`
      : "";

  const valuedPoints = series.points.filter(
    (p): p is TrendDayPoint & { point: { kind: "value"; value: number; valueLabel?: string } } =>
      p.point.kind === "value",
  );

  if (valuedPoints.length < 2) {
    return `当前维度的明确记录还较少${gapNote}，持续按自己的节奏记录后，可以更平稳地观察变化。`;
  }

  const anchorEvent = visibleEvents[visibleEvents.length - 1];
  const first = valuedPoints[0];
  const last = valuedPoints[valuedPoints.length - 1];

  const firstText = first.point.valueLabel ?? `${first.point.value}`;
  const lastText = last.point.valueLabel ?? `${last.point.value}`;

  if (anchorEvent) {
    return `同步观察记录：在 ${anchorEvent.shortLabel}「${anchorEvent.title}」前后，本维度从 ${first.shortLabel} 的「${firstText}」变化至 ${last.shortLabel} 的「${lastText}」${gapNote}。此为时间上的同步观察，不构成因果结论。`;
  }

  return `同步观察记录：本维度在 ${first.shortLabel} 记录为「${firstText}」，${last.shortLabel} 记录为「${lastText}」${gapNote}。仅作个人变化参考，不做评判或因果定性。`;
}
