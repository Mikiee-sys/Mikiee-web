import {
  recordAreas,
  lesionTypes,
  countGaps,
  type AreaId,
  type CellMap,
  type LesionId,
} from "../../first-record/lib/first-record";
import {
  wizardSteps,
  type WizardAnswers,
} from "../../profile-wizard/lib/profile-wizard";
import type { DailySkinEntry } from "../../daily-log/lib/daily-log";

export type TrendDimension = "lesion" | "oil" | "sensitivity";
export type TrendRange = 14 | 30;
export type AreaFilter = "all" | "tzone" | AreaId;

export interface SkincareChangeEvent {
  id: string;
  date: string; // YYYY-MM-DD
  shortDate: string; // MM/DD
  label: string;
  note?: string;
}

export interface ObservationPoint {
  date: string; // YYYY-MM-DD
  shortDate: string; // MM/DD
  status: "explicit" | "uncertain" | "empty";
  /** For lesion: count; for oil: 0..3; for sensitivity: 0..3 */
  value: number | null;
  detailLabel: string;
}

export interface ProfileSummaryDimension {
  id: string;
  title: string;
  answeredCount: number;
  totalCount: number;
  summaryText: string;
}

export interface ProfileSummaryResult {
  answeredQuestions: number;
  totalQuestions: number;
  hasAnyAnswer: boolean;
  highlights: {
    skinType: string;
    sensitivity: string;
    concerns: string;
    areas: string;
  };
  dimensions: ProfileSummaryDimension[];
}

const TOTAL_WIZARD_QUESTIONS = wizardSteps.reduce(
  (sum, step) => sum + step.questions.length,
  0,
);

function resolveOptionLabels(questionId: string, answers: WizardAnswers): string[] {
  const entry = answers[questionId];
  if (!entry || entry.selected.length === 0) return [];
  for (const step of wizardSteps) {
    const q = step.questions.find((item) => item.id === questionId);
    if (!q) continue;
    return entry.selected.map((id) => {
      const opt = q.options.find((o) => o.id === id);
      if (id === "other" && entry.text?.trim()) {
        return `${opt?.label ?? "其他"}（${entry.text.trim()}）`;
      }
      return opt?.label ?? id;
    });
  }
  return [];
}

export function buildProfileSummary(answers: WizardAnswers): ProfileSummaryResult {
  let answeredQuestions = 0;
  const dimensions: ProfileSummaryDimension[] = wizardSteps.map((step) => {
    let stepAnswered = 0;
    const parts: string[] = [];
    for (const q of step.questions) {
      const labels = resolveOptionLabels(q.id, answers);
      if (labels.length > 0) {
        stepAnswered += 1;
        answeredQuestions += 1;
        parts.push(labels.join("、"));
      }
    }
    return {
      id: step.id,
      title: step.title,
      answeredCount: stepAnswered,
      totalCount: step.questions.length,
      summaryText: parts.length > 0 ? parts.join(" · ") : "暂未填写",
    };
  });

  const skinTypeLabels = resolveOptionLabels("skin_type", answers);
  const sensitivityLabels = resolveOptionLabels("sensitivity", answers);
  const concernLabels = resolveOptionLabels("concerns", answers);
  const areaLabels = resolveOptionLabels("areas", answers);

  return {
    answeredQuestions,
    totalQuestions: TOTAL_WIZARD_QUESTIONS,
    hasAnyAnswer: answeredQuestions > 0,
    highlights: {
      skinType: skinTypeLabels.length > 0 ? skinTypeLabels.join("、") : "混合偏油（示例）",
      sensitivity: sensitivityLabels.length > 0 ? sensitivityLabels.join("、") : "偶发泛红（示例）",
      concerns: concernLabels.length > 0 ? concernLabels.join("、") : "闭口、红肿痘（示例）",
      areas: areaLabels.length > 0 ? areaLabels.join("、") : "额头、鼻子、下巴（示例）",
    },
    dimensions,
  };
}

export interface BaselineSummaryResult {
  areas: { id: AreaId; label: string; explicitTotal: number; hasData: boolean }[];
  tZoneTotal: number;
  explicitCells: number;
  uncertainCells: number;
  emptyCells: number;
  hasAnyBaseline: boolean;
}

export function buildBaselineSummary(cells: CellMap): BaselineSummaryResult {
  const gaps = countGaps(cells);
  const totalCells = recordAreas.length * lesionTypes.length;
  const explicitCells = totalCells - gaps.empty - gaps.uncertain;
  const hasAnyBaseline = explicitCells > 0 || gaps.uncertain > 0;

  let tZoneTotal = 0;
  const areas = recordAreas.map((area) => {
    let explicitTotal = 0;
    let hasData = false;
    for (const lesion of lesionTypes) {
      const cell = cells[area.id]?.[lesion.id];
      if (!cell) continue;
      if (cell.kind === "count") {
        explicitTotal += cell.value;
        hasData = true;
        if (area.id === "forehead" || area.id === "nose") {
          tZoneTotal += cell.value;
        }
      } else if (cell.kind === "uncertain") {
        hasData = true;
      }
    }
    return {
      id: area.id,
      label: area.label,
      explicitTotal,
      hasData,
    };
  });

  return {
    areas,
    tZoneTotal,
    explicitCells,
    uncertainCells: gaps.uncertain,
    emptyCells: gaps.empty,
    hasAnyBaseline,
  };
}

export const INITIAL_SKINCARE_EVENTS: SkincareChangeEvent[] = [
  {
    id: "evt-1",
    date: "2026-11-25",
    shortDate: "11/25",
    label: "启用温和洁面",
    note: "停用皂基洁面，改用氨基酸洁面",
  },
  {
    id: "evt-2",
    date: "2026-11-29",
    shortDate: "11/29",
    label: "停用酸类精华",
    note: "观察角质与泛红是否缓和",
  },
  {
    id: "evt-3",
    date: "2026-12-03",
    shortDate: "12/03",
    label: "精简基础保湿",
    note: "仅保留保湿乳 + 防晒",
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function buildRecentDates(count: number, endDateStr: string): string[] {
  const [y, m, d] = endDateStr.split("-").map(Number);
  const end = new Date(Date.UTC(y, m - 1, d));
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const dt = new Date(end.getTime() - i * 86400000);
    out.push(
      `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`,
    );
  }
  return out;
}

function toShortDate(date: string): string {
  const [, m, d] = date.split("-");
  return `${m}/${d}`;
}

const SAMPLE_LESION_SERIES: { status: ObservationPoint["status"]; value: number | null }[] = [
  { status: "explicit", value: 9 },
  { status: "explicit", value: 10 },
  { status: "explicit", value: 8 },
  { status: "uncertain", value: null },
  { status: "explicit", value: 7 },
  { status: "explicit", value: 8 },
  { status: "empty", value: null },
  { status: "explicit", value: 6 },
  { status: "explicit", value: 7 },
  { status: "explicit", value: 5 },
  { status: "uncertain", value: null },
  { status: "explicit", value: 6 },
  { status: "explicit", value: 4 },
  { status: "explicit", value: 5 },
  { status: "explicit", value: 8 },
  { status: "explicit", value: 9 },
  { status: "empty", value: null },
  { status: "explicit", value: 7 },
  { status: "explicit", value: 6 },
  { status: "uncertain", value: null },
  { status: "explicit", value: 5 },
  { status: "explicit", value: 6 },
  { status: "explicit", value: 4 },
  { status: "explicit", value: 4 },
  { status: "empty", value: null },
  { status: "explicit", value: 3 },
  { status: "explicit", value: 4 },
  { status: "explicit", value: 3 },
  { status: "uncertain", value: null },
  { status: "explicit", value: 3 },
];

const AREA_OFFSET: Record<AreaFilter, number> = {
  all: 0,
  tzone: -1,
  forehead: -2,
  nose: -3,
  leftCheek: -2,
  rightCheek: -2,
  chin: -1,
};

const LESION_OFFSET: Record<"all" | LesionId, number> = {
  all: 0,
  closed: 0,
  blackhead: -1,
  red: -2,
  pustule: -3,
  cyst: -3,
};

const OIL_NUMERIC: Record<NonNullable<DailySkinEntry["oilLevel"]>, number> = {
  almost_none: 0,
  balanced: 1,
  mild: 2,
  noticeable: 3,
};

export function buildTrendSeries(params: {
  range: TrendRange;
  dimension: TrendDimension;
  area: AreaFilter;
  lesion: "all" | LesionId;
  today: string;
  liveEntries: DailySkinEntry[];
}): ObservationPoint[] {
  const { range, dimension, area, lesion, today, liveEntries } = params;
  const dates = buildRecentDates(range, today);
  const sampleSlice = SAMPLE_LESION_SERIES.slice(SAMPLE_LESION_SERIES.length - range);

  const liveByDate = new Map<string, DailySkinEntry[]>();
  for (const entry of liveEntries) {
    const arr = liveByDate.get(entry.localDate) ?? [];
    arr.push(entry);
    liveByDate.set(entry.localDate, arr);
  }

  return dates.map((date, index) => {
    const live = liveByDate.get(date);
    if (live && live.length > 0) {
      const latest = live[live.length - 1];
      if (dimension === "lesion") {
        if (latest.lesionState === "uncertain") {
          return {
            date,
            shortDate: toShortDate(date),
            status: "uncertain",
            value: null,
            detailLabel: "当日记录：不确定",
          };
        }
        if (latest.lesionState === "none_explicit") {
          return {
            date,
            shortDate: toShortDate(date),
            status: "explicit",
            value: 0,
            detailLabel: "当日记录：明确无新增 (0)",
          };
        }
        if (latest.lesionState === "changed") {
          const sum = latest.lesionItems.reduce(
            (acc, item) => acc + (item.kind === "new" ? item.count : 0),
            0,
          );
          return {
            date,
            shortDate: toShortDate(date),
            status: "explicit",
            value: sum,
            detailLabel: `当日新增皮损：${sum} 处`,
          };
        }
      } else if (dimension === "oil" && latest.oilLevel) {
        const val = OIL_NUMERIC[latest.oilLevel];
        return {
          date,
          shortDate: toShortDate(date),
          status: "explicit",
          value: val,
          detailLabel: `出油体感：${val} / 3`,
        };
      } else if (dimension === "sensitivity" && latest.sensitivity.length > 0) {
        const count = latest.sensitivity.includes("暂时没有")
          ? 0
          : latest.sensitivity.length;
        return {
          date,
          shortDate: toShortDate(date),
          status: "explicit",
          value: count,
          detailLabel: `敏感表现：${latest.sensitivity.join("、")}`,
        };
      }
    }

    const base = sampleSlice[index] ?? { status: "empty" as const, value: null };
    if (base.status !== "explicit" || base.value == null) {
      return {
        date,
        shortDate: toShortDate(date),
        status: base.status,
        value: null,
        detailLabel: base.status === "uncertain" ? "不确定（不计入均值）" : "未填（保留断点）",
      };
    }

    if (dimension === "lesion") {
      const adjusted = Math.max(
        0,
        base.value + AREA_OFFSET[area] + LESION_OFFSET[lesion],
      );
      return {
        date,
        shortDate: toShortDate(date),
        status: "explicit",
        value: adjusted,
        detailLabel: `记录数值：${adjusted} 处`,
      };
    }

    if (dimension === "oil") {
      const oilVal = Math.min(3, Math.max(0, Math.round(base.value / 3)));
      return {
        date,
        shortDate: toShortDate(date),
        status: "explicit",
        value: oilVal,
        detailLabel: `出油体感等级：${oilVal} / 3`,
      };
    }

    const sensVal = Math.min(3, Math.max(0, base.value >= 7 ? 2 : base.value >= 5 ? 1 : 0));
    return {
      date,
      shortDate: toShortDate(date),
      status: "explicit",
      value: sensVal,
      detailLabel: `敏感表现项数：${sensVal} 项`,
    };
  });
}
