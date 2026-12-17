/**
 * Pure domain types and helpers for /skin/daily (Daily Skin Observation Workbench).
 * Strictly session-only, non-diagnostic, and preserves empty / explicit zero / uncertain distinctions.
 */

import {
  cloneCells,
  countFilledCells,
  emptyCells,
  type CellMap,
} from "../../first-record/lib/first-record";
import {
  formatShortDate,
  type RoutineEvent,
  type RoutineEventCategory,
} from "../../routine-timeline/lib/skin-trends";

export type TimeSlot = "morning" | "daytime" | "evening" | "custom";

export const TIME_SLOT_OPTIONS: { id: TimeSlot; label: string }[] = [
  { id: "morning", label: "早晨" },
  { id: "daytime", label: "日间" },
  { id: "evening", label: "晚间" },
  { id: "custom", label: "自定义" },
];

export type OilScope = "overall" | "split";

export const OIL_OPTIONS = [
  "几乎不出油",
  "比较平衡",
  "轻微出油",
  "出油明显",
  "不确定",
] as const;

export const DRYNESS_OPTIONS = [
  "舒适不紧绷",
  "轻微干燥",
  "紧绷或起皮",
  "不确定",
] as const;

export const SENSITIVITY_OPTIONS = [
  "泛红",
  "刺痛",
  "发痒",
  "发热",
  "脱皮",
  "暂时没有",
] as const;

export const ROUTINE_OPTIONS = [
  "照常护肤",
  "启用新产品",
  "停用某产品",
  "使用功效类",
  "敷面膜",
  "化妆与卸妆",
] as const;

export const CONTACT_ENV_OPTIONS = [
  "摸脸较多",
  "挤或抠过",
  "贴了痘痘贴",
  "长时间戴口罩",
  "日晒出汗",
  "更换枕套",
] as const;

export const GENTLE_SIGNAL_OPTIONS = [
  "红肿/痛感减轻",
  "洗脸不刺痛",
  "今天忍住没挤脸",
  "少照了镜子",
] as const;

export const MARKS_OPTIONS = [
  "红印明显",
  "暗沉痘印",
  "结痂恢复中",
  "暂时不明显",
] as const;

export const CLEANSE_SUNSCREEN_OPTIONS = [
  "清水洗脸",
  "温和洁面",
  "卸妆清洁",
  "白天涂了防晒",
  "物理遮阳",
] as const;

export const TEXTURE_PAIN_OPTIONS = [
  "摸起来较平",
  "局部粗糙颗粒感",
  "轻触痛或肿痛",
  "无明显痛感",
] as const;

export type DailySurveyDraft = {
  time: string;
  slot: TimeSlot;
  oilScope: OilScope;
  oilOverall: string;
  oilTZone: string;
  oilCheeks: string;
  dryness: string;
  sensitivity: string[];
  routine: string[];
  routineNote: string;
  contactEnv: string[];
  gentleSignals: string[];
  marks: string[];
  cleanseSunscreen: string[];
  texturePain: string[];
};

export type DailyTimeEntry = DailySurveyDraft & {
  id: string;
};

export type DailySkinDay = {
  date: string;
  cells: CellMap;
  entries: DailyTimeEntry[];
};

export const DEFAULT_TODAY_ISO = "2026-12-06";

export function inferTimeSlot(hhmm: string): TimeSlot {
  const hour = Number(hhmm.split(":")[0]);
  if (!Number.isFinite(hour)) return "custom";
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "daytime";
  return "evening";
}

export function timeSlotLabel(slot: TimeSlot): string {
  return TIME_SLOT_OPTIONS.find((item) => item.id === slot)?.label ?? "自定义";
}

export function emptySurveyDraft(time = "19:30"): DailySurveyDraft {
  return {
    time,
    slot: inferTimeSlot(time),
    oilScope: "overall",
    oilOverall: "",
    oilTZone: "",
    oilCheeks: "",
    dryness: "",
    sensitivity: [],
    routine: [],
    routineNote: "",
    contactEnv: [],
    gentleSignals: [],
    marks: [],
    cleanseSunscreen: [],
    texturePain: [],
  };
}

export function emptyDailyDay(date: string): DailySkinDay {
  return {
    date,
    cells: emptyCells(),
    entries: [],
  };
}

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatChineseDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${Number(parts[0])}年${Number(parts[1])}月${Number(parts[2])}日`;
}

export function toggleExclusiveMulti(
  current: string[],
  value: string,
  exclusiveValue?: string,
): string[] {
  if (exclusiveValue && value === exclusiveValue) {
    return current.includes(exclusiveValue) ? [] : [exclusiveValue];
  }
  const withoutExclusive = exclusiveValue
    ? current.filter((item) => item !== exclusiveValue)
    : [...current];
  if (withoutExclusive.includes(value)) {
    return withoutExclusive.filter((item) => item !== value);
  }
  return [...withoutExclusive, value];
}

export function hasAnySurveyContent(draft: DailySurveyDraft): boolean {
  return (
    Boolean(draft.oilOverall) ||
    Boolean(draft.oilTZone) ||
    Boolean(draft.oilCheeks) ||
    Boolean(draft.dryness) ||
    draft.sensitivity.length > 0 ||
    draft.routine.length > 0 ||
    draft.routineNote.trim().length > 0 ||
    draft.contactEnv.length > 0 ||
    draft.gentleSignals.length > 0 ||
    draft.marks.length > 0 ||
    draft.cleanseSunscreen.length > 0 ||
    draft.texturePain.length > 0
  );
}

export function findPreviousCellsSource(
  daysByDate: Record<string, DailySkinDay>,
  currentDate: string,
  firstRecordCells: CellMap,
): { sourceLabel: string; cells: CellMap } | null {
  const earlierDates = Object.keys(daysByDate)
    .filter((d) => d < currentDate)
    .sort((a, b) => b.localeCompare(a));

  for (const dt of earlierDates) {
    const day = daysByDate[dt];
    if (!day) continue;
    const stats = countFilledCells(day.cells);
    if (stats.counted > 0 || stats.uncertain > 0) {
      return {
        sourceLabel: `${formatShortDate(dt)} 的区域记录`,
        cells: cloneCells(day.cells),
      };
    }
  }

  const firstStats = countFilledCells(firstRecordCells);
  if (firstStats.counted > 0 || firstStats.uncertain > 0) {
    return {
      sourceLabel: "首次分区基线",
      cells: cloneCells(firstRecordCells),
    };
  }

  return null;
}

const ROUTINE_EVENT_MAP: Record<
  string,
  { category: RoutineEventCategory; defaultTitle: string }
> = {
  启用新产品: { category: "start_product", defaultTitle: "启用新产品" },
  停用某产品: { category: "stop_product", defaultTitle: "停用某产品" },
  使用功效类: { category: "active_ingredient", defaultTitle: "使用功效类" },
};

/**
 * Extracts skincare routine change markers from daily-log entries so /skin trend chart
 * overlays them automatically without duplicating state.
 */
export function extractRoutineEventsFromDaily(
  daysByDate: Record<string, DailySkinDay>,
): RoutineEvent[] {
  const result: RoutineEvent[] = [];
  for (const day of Object.values(daysByDate)) {
    for (const entry of day.entries) {
      for (const tag of entry.routine) {
        const mapped = ROUTINE_EVENT_MAP[tag];
        if (!mapped) continue;
        const note = entry.routineNote.trim();
        result.push({
          id: `daily-evt-${day.date}-${entry.id}-${tag}`,
          date: day.date,
          shortLabel: formatShortDate(day.date),
          title: note ? `${mapped.defaultTitle}·${note.slice(0, 8)}` : mapped.defaultTitle,
          category: mapped.category,
          note: note || undefined,
          isUserAdded: false,
        });
      }
    }
  }
  return result;
}
