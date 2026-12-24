import {
  addDays,
  dateRange,
  dayOfMonth,
  formatDelta,
  formatMinutes,
  monthDay,
  weekday,
} from "../../shared/lib/date";
import type { SkinDayDigest } from "@/modules/skin";
import type {
  CheckinRecord,
  CyclePhase,
  CycleSymptom,
  DietTag,
  ExerciseStatus,
  HydrationLevel,
  MoodTag,
  SleepFeeling,
  TriggerTag,
} from "../../shared/lib/types";

/** 对照结论的最低样本门槛：低于这个数只提示「再多记几天」 */
export const MIN_SAMPLE = 3;
const MIN_FEELING_SAMPLE = 2;
const MIN_PAIR_DAYS = 2;

export const RANGE_OPTIONS = [7, 14, 30] as const;
export type RangeKey = (typeof RANGE_OPTIONS)[number];

export function isRangeKey(value: number): value is RangeKey {
  return (RANGE_OPTIONS as readonly number[]).includes(value);
}

export const MOOD_ORDER: MoodTag[] = [
  "calm",
  "happy",
  "anxious",
  "low",
  "irritable",
  "other",
];

export const MOOD_LABEL: Record<MoodTag, string> = {
  calm: "平静",
  happy: "开心",
  anxious: "紧张",
  low: "低落",
  irritable: "烦躁",
  other: "其他",
};

export const FEELING_LABEL: Record<SleepFeeling, string> = {
  rested: "有精神",
  neutral: "一般",
  tired: "仍疲惫",
  unclear: "说不清",
};

export const DIET_ORDER: DietTag[] = [
  "sweet_drink",
  "dessert",
  "refined_carb",
  "caffeine",
  "alcohol",
  "milk",
  "fermented_dairy",
  "fried_bbq",
  "spicy",
  "heavy_oil_salt",
  "whey_protein",
  "late_eating",
  "irregular_meals",
  "overfull_meal",
  "eating_out",
];

export const DIET_LABEL: Record<DietTag, string> = {
  sweet_drink: "奶茶 / 含糖饮料",
  dessert: "甜点 / 糕点 / 糖果",
  refined_carb: "精制碳水偏多",
  caffeine: "咖啡 / 浓茶",
  alcohol: "酒精饮品",
  milk: "牛奶（纯奶/低脂/脱脂）",
  fermented_dairy: "酸奶 / 芝士 / 奶油",
  fried_bbq: "油炸 / 烧烤",
  spicy: "辛辣 / 麻辣",
  heavy_oil_salt: "重油 / 高盐",
  whey_protein: "乳清蛋白粉",
  late_eating: "睡前 2 小时内进食",
  irregular_meals: "进餐不规律 / 漏餐",
  overfull_meal: "单餐明显偏饱",
  eating_out: "外食 / 聚餐偏多",
};

export const HYDRATION_ORDER: HydrationLevel[] = [
  "almost_none",
  "cups_1_3",
  "cups_4_6",
  "cups_7_8",
  "cups_over_8",
  "unclear",
];

export const HYDRATION_LABEL: Record<HydrationLevel, string> = {
  almost_none: "几乎没喝",
  cups_1_3: "1–3 杯",
  cups_4_6: "4–6 杯",
  cups_7_8: "7–8 杯",
  cups_over_8: "8 杯以上",
  unclear: "记不清",
};

export const CYCLE_PHASE_ORDER: CyclePhase[] = [
  "menstruating",
  "premenstrual",
  "just_ended",
  "non_menstrual",
  "unclear",
  "declined",
];

export const CYCLE_PHASE_LABEL: Record<CyclePhase, string> = {
  menstruating: "经期中",
  premenstrual: "经前几天",
  just_ended: "刚结束",
  non_menstrual: "平时（非经期）",
  unclear: "说不清",
  declined: "暂不回答",
};

export const CYCLE_SYMPTOM_ORDER: CycleSymptom[] = [
  "cramps",
  "bloating",
  "oily_skin",
  "fatigue",
];

export const CYCLE_SYMPTOM_LABEL: Record<CycleSymptom, string> = {
  cramps: "小腹不适",
  bloating: "易浮肿",
  oily_skin: "体感偏油",
  fatigue: "易疲惫",
};

export const TRIGGER_ORDER: TriggerTag[] = [
  "sun_exposure",
  "humid_heat",
  "dry_wind",
  "season_change",
  "long_mask",
  "long_makeup",
  "high_stress",
  "travel",
  "dust_fumes",
];

export const TRIGGER_LABEL: Record<TriggerTag, string> = {
  sun_exposure: "暴晒",
  humid_heat: "湿热/闷热",
  dry_wind: "干燥/大风",
  season_change: "温差大/换季",
  long_mask: "长时间戴口罩",
  long_makeup: "长时间带妆",
  high_stress: "高压/赶工",
  travel: "出差/换水土",
  dust_fumes: "环境灰尘/油烟多",
};

export type MoodState = "answered" | "unclear" | "declined" | "missing";
export type DietState = "answered" | "usual" | "unclear" | "declined" | "missing";
export type TriggerState = "answered" | "none" | "unclear" | "missing";

export interface DayPoint {
  date: string;
  monthDay: string;
  dayOfMonth: string;
  weekday: string;
  recorded: boolean;
  sleepMinutes: number | null;
  sleepFeeling: SleepFeeling | null;
  exerciseStatus: ExerciseStatus | "missing";
  exerciseMinutes: number | null;
  exerciseSessions: number;
  moodTags: MoodTag[];
  moodState: MoodState;
  dietTags: DietTag[];
  dietState: DietState;
  dietNote: string | null;
  hydrationLevel: HydrationLevel | null;
  cyclePhase: CyclePhase | null;
  cycleSymptoms: CycleSymptom[];
  triggerTags: TriggerTag[];
  triggerState: TriggerState;
  triggerNote: string | null;
  skin: SkinDayDigest | null;
}

export interface SkinSummary {
  recordedDays: number;
  missingDays: number;
  countedDays: number;
  avgLesionTotal: number | null;
  minLesionTotal: number | null;
  maxLesionTotal: number | null;
  avgComedone: number | null;
  avgInflammatory: number | null;
  lesionTypeAvgs: { key: "closed" | "blackhead" | "red" | "pustule" | "cyst"; label: string; avg: number; days: number }[];
  oilCounts: { label: string; count: number }[];
  drynessCounts: { label: string; count: number }[];
  sensitivityCounts: { label: string; count: number }[];
  noSensitivityDays: number;
}

export interface Coverage {
  window: number;
  recorded: number;
  missing: number;
  partial: number;
}

export interface CountItem<K extends string> {
  key: K;
  label: string;
  count: number;
}

export interface SleepSummary {
  nights: number;
  avgMinutes: number | null;
  avgDisplay: string;
  minMinutes: number | null;
  maxMinutes: number | null;
  feelings: CountItem<SleepFeeling>[];
}

export interface ExerciseSummary {
  activeDays: number;
  restDays: number;
  unclearDays: number;
  missingDays: number;
  totalMinutes: number;
  sessions: number;
  avgActiveMinutes: number | null;
}

export interface MoodSummary {
  answeredDays: number;
  unclearDays: number;
  declinedDays: number;
  missingDays: number;
  counts: CountItem<MoodTag>[];
}

export interface DietSummary {
  answeredDays: number;
  usualDays: number;
  unclearDays: number;
  declinedDays: number;
  missingDays: number;
  counts: CountItem<DietTag>[];
}

export interface HydrationSummary {
  recordedDays: number;
  unclearDays: number;
  missingDays: number;
  counts: CountItem<HydrationLevel>[];
}

export interface CycleSummary {
  totalDays: number;
  answeredDays: number;
  unclearDays: number;
  declinedDays: number;
  missingDays: number;
  phaseCounts: CountItem<CyclePhase>[];
  symptomCounts: CountItem<CycleSymptom>[];
}

export interface TriggerSummary {
  totalDays: number;
  answeredDays: number;
  noneDays: number;
  unclearDays: number;
  missingDays: number;
  counts: CountItem<TriggerTag>[];
}

export type ComparisonStatus = "ok" | "insufficient";

export interface ComparisonGroup {
  label: string;
  n: number;
  /** 用于画条长度的数值；null 表示没有数据 */
  value: number | null;
  display: string;
}

export interface Comparison {
  id: string;
  title: string;
  hint?: string;
  groups: ComparisonGroup[];
  status: ComparisonStatus;
  conclusion: string | null;
  /** 样本不足时的说明 */
  insufficientNote?: string;
}

export interface TrendsResult {
  range: RangeKey;
  from: string;
  to: string;
  days: DayPoint[];
  coverage: Coverage;
  sleep: SleepSummary;
  exercise: ExerciseSummary;
  mood: MoodSummary;
  diet: DietSummary;
  hydration: HydrationSummary;
  cycle: CycleSummary;
  triggers: TriggerSummary;
  skin: SkinSummary;
  comparisons: Comparison[];
  skinComparisons: Comparison[];
}

function sum(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}

function average(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return Math.round(sum(nums) / nums.length);
}

function toDayPoint(
  record: CheckinRecord | undefined,
  date: string,
  skin: SkinDayDigest | undefined,
): DayPoint {
  const sleepMinutes = record?.sleep
    ? record.sleep.hours * 60 + record.sleep.minutes || null
    : null;

  const status: ExerciseStatus | "missing" = record?.exercise
    ? record.exercise.status
    : "missing";

  const exerciseMinutes =
    record?.exercise && record.exercise.status === "yes"
      ? sum(record.exercise.items.map((item) => item.minutes))
      : null;

  const mood = record?.mood;
  const moodTags = mood?.tags ?? [];
  const moodState: MoodState = !mood
    ? "missing"
    : mood.declined
      ? "declined"
      : mood.unclear
        ? "unclear"
        : moodTags.length > 0
          ? "answered"
          : "missing";

  const diet = record?.diet;
  const dietTags = diet?.tags ?? [];
  const dietNote = diet?.note?.trim() ? diet.note.trim() : null;
  const dietState: DietState = !diet
    ? "missing"
    : diet.usual
      ? "usual"
      : diet.declined
        ? "declined"
        : diet.unclear
          ? "unclear"
          : dietTags.length > 0 || dietNote != null
            ? "answered"
            : "missing";

  const hydrationLevel = record?.hydration?.level ?? null;

  const cyclePhase = record?.cycle?.phase ?? null;
  const cycleSymptoms =
    cyclePhase && cyclePhase !== "unclear" && cyclePhase !== "declined"
      ? (record?.cycle?.symptoms ?? [])
      : [];

  const triggers = record?.triggers;
  const triggerTags = triggers?.tags ?? [];
  const triggerNote = triggers?.note?.trim() ? triggers.note.trim() : null;
  const triggerState: TriggerState = !triggers
    ? "missing"
    : triggers.none
      ? "none"
      : triggers.unclear
        ? "unclear"
        : triggerTags.length > 0 || triggerNote != null
          ? "answered"
          : "missing";

  const skinDigest = skin && skin.hasAnyRecord ? skin : null;

  return {
    date,
    monthDay: monthDay(date),
    dayOfMonth: dayOfMonth(date),
    weekday: weekday(date),
    recorded: Boolean(
      record?.sleep ||
        record?.exercise ||
        record?.mood ||
        record?.diet ||
        record?.hydration ||
        record?.cycle ||
        record?.triggers ||
        skinDigest,
    ),
    sleepMinutes,
    sleepFeeling: record?.sleep?.feeling ?? null,
    exerciseStatus: status,
    exerciseMinutes,
    exerciseSessions:
      record?.exercise?.status === "yes" ? record.exercise.items.length : 0,
    moodTags,
    moodState,
    dietTags,
    dietState,
    dietNote,
    hydrationLevel,
    cyclePhase,
    cycleSymptoms,
    triggerTags,
    triggerState,
    triggerNote,
    skin: skinDigest,
  };
}

function buildSleep(days: DayPoint[]): SleepSummary {
  const values = days
    .map((d) => d.sleepMinutes)
    .filter((v): v is number => v != null);

  const feelings = (Object.keys(FEELING_LABEL) as SleepFeeling[]).map((key) => ({
    key,
    label: FEELING_LABEL[key],
    count: days.filter((d) => d.sleepFeeling === key).length,
  }));

  return {
    nights: values.length,
    avgMinutes: average(values),
    avgDisplay: formatMinutes(average(values)),
    minMinutes: values.length ? Math.min(...values) : null,
    maxMinutes: values.length ? Math.max(...values) : null,
    feelings: feelings.filter((f) => f.count > 0),
  };
}

function buildExercise(days: DayPoint[]): ExerciseSummary {
  const active = days.filter((d) => d.exerciseStatus === "yes");
  const activeMinutes = active
    .map((d) => d.exerciseMinutes)
    .filter((v): v is number => v != null);

  return {
    activeDays: active.length,
    restDays: days.filter((d) => d.exerciseStatus === "no").length,
    unclearDays: days.filter((d) => d.exerciseStatus === "unclear").length,
    missingDays: days.filter((d) => d.exerciseStatus === "missing").length,
    totalMinutes: sum(activeMinutes),
    sessions: sum(active.map((d) => d.exerciseSessions)),
    avgActiveMinutes: average(activeMinutes),
  };
}

function buildMood(days: DayPoint[]): MoodSummary {
  return {
    answeredDays: days.filter((d) => d.moodState === "answered").length,
    unclearDays: days.filter((d) => d.moodState === "unclear").length,
    declinedDays: days.filter((d) => d.moodState === "declined").length,
    missingDays: days.filter((d) => d.moodState === "missing").length,
    counts: MOOD_ORDER.map((key) => ({
      key,
      label: MOOD_LABEL[key],
      count: days.filter((d) => d.moodTags.includes(key)).length,
    })).filter((item) => item.count > 0),
  };
}

function buildDiet(days: DayPoint[]): DietSummary {
  return {
    answeredDays: days.filter((d) => d.dietState === "answered").length,
    usualDays: days.filter((d) => d.dietState === "usual").length,
    unclearDays: days.filter((d) => d.dietState === "unclear").length,
    declinedDays: days.filter((d) => d.dietState === "declined").length,
    missingDays: days.filter((d) => d.dietState === "missing").length,
    counts: DIET_ORDER.map((key) => ({
      key,
      label: DIET_LABEL[key],
      count: days.filter((d) => d.dietTags.includes(key)).length,
    })).filter((item) => item.count > 0),
  };
}

function buildHydration(days: DayPoint[]): HydrationSummary {
  const concreteLevels = HYDRATION_ORDER.filter((level) => level !== "unclear");
  return {
    recordedDays: days.filter(
      (d) => d.hydrationLevel != null && d.hydrationLevel !== "unclear",
    ).length,
    unclearDays: days.filter((d) => d.hydrationLevel === "unclear").length,
    missingDays: days.filter((d) => d.hydrationLevel == null).length,
    counts: concreteLevels
      .map((key) => ({
        key,
        label: HYDRATION_LABEL[key],
        count: days.filter((d) => d.hydrationLevel === key).length,
      }))
      .filter((item) => item.count > 0),
  };
}

function buildCycle(days: DayPoint[]): CycleSummary {
  const concretePhases = CYCLE_PHASE_ORDER.filter(
    (phase) => phase !== "unclear" && phase !== "declined",
  );
  const totalDays = days.filter((d) => d.cyclePhase != null).length;
  return {
    totalDays,
    answeredDays: days.filter(
      (d) => d.cyclePhase != null && d.cyclePhase !== "unclear" && d.cyclePhase !== "declined",
    ).length,
    unclearDays: days.filter((d) => d.cyclePhase === "unclear").length,
    declinedDays: days.filter((d) => d.cyclePhase === "declined").length,
    missingDays: days.length - totalDays,
    phaseCounts: concretePhases
      .map((key) => ({
        key,
        label: CYCLE_PHASE_LABEL[key],
        count: days.filter((d) => d.cyclePhase === key).length,
      }))
      .filter((item) => item.count > 0),
    symptomCounts: CYCLE_SYMPTOM_ORDER.map((key) => ({
      key,
      label: CYCLE_SYMPTOM_LABEL[key],
      count: days.filter((d) => d.cycleSymptoms.includes(key)).length,
    })).filter((item) => item.count > 0),
  };
}

function buildTriggers(days: DayPoint[]): TriggerSummary {
  const totalDays = days.filter((d) => d.triggerState !== "missing").length;
  return {
    totalDays,
    answeredDays: days.filter((d) => d.triggerState === "answered").length,
    noneDays: days.filter((d) => d.triggerState === "none").length,
    unclearDays: days.filter((d) => d.triggerState === "unclear").length,
    missingDays: days.length - totalDays,
    counts: TRIGGER_ORDER.map((key) => ({
      key,
      label: TRIGGER_LABEL[key],
      count: days.filter((d) => d.triggerTags.includes(key)).length,
    })).filter((item) => item.count > 0),
  };
}

function compareExerciseAndSleep(days: DayPoint[]): Comparison {
  const activeSleep = days
    .filter((d) => d.exerciseStatus === "yes" && d.sleepMinutes != null)
    .map((d) => d.sleepMinutes as number);
  const restSleep = days
    .filter((d) => d.exerciseStatus === "no" && d.sleepMinutes != null)
    .map((d) => d.sleepMinutes as number);

  const activeAvg = average(activeSleep);
  const restAvg = average(restSleep);
  const unclearDays = days.filter((d) => d.exerciseStatus === "unclear").length;

  const groups: ComparisonGroup[] = [
    {
      label: "有运动",
      n: activeSleep.length,
      value: activeAvg,
      display: formatMinutes(activeAvg),
    },
    {
      label: "没有运动",
      n: restSleep.length,
      value: restAvg,
      display: formatMinutes(restAvg),
    },
  ];

  const ok =
    activeSleep.length >= MIN_SAMPLE && restSleep.length >= MIN_SAMPLE;

  let conclusion: string | null = null;
  if (ok && activeAvg != null && restAvg != null) {
    const diff = activeAvg - restAvg;
    if (Math.abs(diff) < 10) {
      conclusion = "两组差不多，差别在 10 分钟以内。";
    } else {
      conclusion = `有运动的日子，平均睡眠比没有运动的日子${diff > 0 ? "多" : "少"} ${formatDelta(diff)}。这只是两组数字的差别，不说明谁导致了谁。`;
    }
  }

  return {
    id: "exercise-sleep",
    title: "运动日 vs 没有运动的日子，睡了多久",
    hint: unclearDays
      ? `另有 ${unclearDays} 天选了「记不清」，未计入任一组。`
      : "只比较「有运动」和「没有运动」，两边都要有记录。",
    groups,
    status: ok ? "ok" : "insufficient",
    conclusion,
    insufficientNote: ok
      ? undefined
      : `每边至少需要 ${MIN_SAMPLE} 天有睡眠记录才能比较，现在分别是 ${activeSleep.length} 天和 ${restSleep.length} 天。`,
  };
}

function compareFeelingAndDuration(days: DayPoint[]): Comparison {
  const keys: SleepFeeling[] = ["rested", "neutral", "tired", "unclear"];
  const groups: ComparisonGroup[] = keys
    .map((key) => {
      const values = days
        .filter((d) => d.sleepFeeling === key && d.sleepMinutes != null)
        .map((d) => d.sleepMinutes as number);
      const avg = average(values);
      return {
        label: FEELING_LABEL[key],
        n: values.length,
        value: avg,
        display: formatMinutes(avg),
      };
    })
    .filter((group) => group.n > 0);

  const usable = groups.filter((g) => g.n >= MIN_FEELING_SAMPLE && g.value != null);
  const ok = usable.length >= 2 && sum(usable.map((g) => g.n)) >= 4;

  let conclusion: string | null = null;
  if (ok) {
    const sorted = [...usable].sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
    const high = sorted[0];
    const low = sorted[sorted.length - 1];
    const diff = (high.value ?? 0) - (low.value ?? 0);
    conclusion =
      Math.abs(diff) < 15
        ? `「${high.label}」和「${low.label}」的日子睡得差不多。`
        : `「${high.label}」的日子平均比「${low.label}」多睡 ${formatDelta(diff)}（${high.n} 晚 vs ${low.n} 晚）。`;
  }

  return {
    id: "feeling-duration",
    title: "醒来时不同的感受，前一晚睡了多久",
    hint: "「说不清」单独一组，不和其它感受合并。",
    groups,
    status: ok ? "ok" : "insufficient",
    conclusion,
    insufficientNote: ok
      ? undefined
      : `至少要有两组各 ${MIN_FEELING_SAMPLE} 晚的记录才能对照，现在还不够。`,
  };
}

function compareMoodPairs(days: DayPoint[]): Comparison {
  const pairCount = new Map<string, { tags: MoodTag[]; count: number }>();

  for (const day of days) {
    if (day.moodState !== "answered") continue;
    const unique = Array.from(new Set(day.moodTags)).sort(
      (a, b) => MOOD_ORDER.indexOf(a) - MOOD_ORDER.indexOf(b),
    );
    for (let i = 0; i < unique.length; i += 1) {
      for (let j = i + 1; j < unique.length; j += 1) {
        const key = `${unique[i]}|${unique[j]}`;
        const prev = pairCount.get(key);
        if (prev) prev.count += 1;
        else pairCount.set(key, { tags: [unique[i], unique[j]], count: 1 });
      }
    }
  }

  const ranked = [...pairCount.values()].sort((a, b) => b.count - a.count);
  const top = ranked.slice(0, 3);
  const best = top[0];

  const groups: ComparisonGroup[] = top.map((pair) => ({
    label: `${MOOD_LABEL[pair.tags[0]]} + ${MOOD_LABEL[pair.tags[1]]}`,
    n: pair.count,
    value: pair.count,
    display: `${pair.count} 天`,
  }));

  const ok = Boolean(best && best.count >= MIN_PAIR_DAYS);

  return {
    id: "mood-pairs",
    title: "哪些感受经常出现在同一天",
    hint: "只数同一天被一起选中的次数，不判断这种组合是好是坏。",
    groups,
    status: ok ? "ok" : "insufficient",
    conclusion: ok && best
      ? `「${MOOD_LABEL[best.tags[0]]}」和「${MOOD_LABEL[best.tags[1]]}」有 ${best.count} 天一起出现。`
      : null,
    insufficientNote:
      ok || groups.length === 0
        ? undefined
        : `同一对感受至少要有 ${MIN_PAIR_DAYS} 天一起出现才列出来。`,
  };
}

const SHORT_SLEEP_MINUTES = 390; // 6.5 小时

const DIET_SWEET_TAGS: DietTag[] = ["sweet_drink", "dessert", "refined_carb"];
const DIET_OIL_SPICY_TAGS: DietTag[] = ["fried_bbq", "heavy_oil_salt", "spicy"];
const DIET_DAIRY_TAGS: DietTag[] = ["milk", "fermented_dairy", "whey_protein"];
const DIET_LATE_ALCOHOL_TAGS: DietTag[] = ["late_eating", "alcohol"];

const TRIGGER_ENV_TAGS: TriggerTag[] = [
  "sun_exposure",
  "humid_heat",
  "dry_wind",
  "season_change",
  "dust_fumes",
];
const TRIGGER_CONTACT_TAGS: TriggerTag[] = ["long_mask", "long_makeup"];
const TRIGGER_LIFE_TAGS: TriggerTag[] = ["high_stress", "travel"];

function topLabels<K extends string>(
  days: DayPoint[],
  pickTags: (day: DayPoint) => K[],
  labelMap: Record<K, string>,
  limit = 3,
): string[] {
  const counts = new Map<K, number>();
  for (const day of days) {
    for (const tag of pickTags(day)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag]) => `『${labelMap[tag]}』`);
}

function groupCount(label: string, n: number): ComparisonGroup {
  return {
    label,
    n,
    value: n > 0 ? n : null,
    display: n > 0 ? `${n} 天` : "—",
  };
}

function round1(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return Math.round((sum(nums) / nums.length) * 10) / 10;
}

const LESION_LABELS: {
  key: "closed" | "blackhead" | "red" | "pustule" | "cyst";
  label: string;
}[] = [
  { key: "closed", label: "闭口" },
  { key: "blackhead", label: "黑头" },
  { key: "red", label: "红肿痘" },
  { key: "pustule", label: "脓包痘" },
  { key: "cyst", label: "囊肿痘" },
];

const OIL_ORDER = ["出油明显", "轻微出油", "比较平衡", "几乎不出油", "不确定"] as const;
const DRYNESS_ORDER = ["紧绷或起皮", "轻微干燥", "舒适不紧绷", "不确定"] as const;

function buildSkinSummary(days: DayPoint[]): SkinSummary {
  const skinDays = days.map((d) => d.skin).filter((s): s is SkinDayDigest => s != null);
  const totals = skinDays.map((s) => s.lesionTotal).filter((v): v is number => v != null);
  const comedones = skinDays.map((s) => s.comedoneTotal).filter((v): v is number => v != null);
  const inflammatories = skinDays
    .map((s) => s.inflammatoryTotal)
    .filter((v): v is number => v != null);

  const lesionTypeAvgs = LESION_LABELS.map(({ key, label }) => {
    const vals = skinDays
      .map((s) => s.lesionCounts[key])
      .filter((v): v is number => v != null);
    const avg = round1(vals);
    return avg == null ? null : { key, label, avg, days: vals.length };
  }).filter((item): item is NonNullable<typeof item> => item != null);

  const oilCounts = OIL_ORDER.map((label) => ({
    label,
    count: skinDays.filter((s) => s.oilSummary === label).length,
  })).filter((item) => item.count > 0);

  const drynessCounts = DRYNESS_ORDER.map((label) => ({
    label,
    count: skinDays.filter((s) => s.drynessSummary === label).length,
  })).filter((item) => item.count > 0);

  const sensitivityMap = new Map<string, number>();
  for (const s of skinDays) {
    for (const tag of s.sensitivityTags) {
      sensitivityMap.set(tag, (sensitivityMap.get(tag) ?? 0) + 1);
    }
  }
  const sensitivityCounts = [...sensitivityMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({ label, count }));

  return {
    recordedDays: skinDays.length,
    missingDays: days.length - skinDays.length,
    countedDays: totals.length,
    avgLesionTotal: round1(totals),
    minLesionTotal: totals.length > 0 ? Math.min(...totals) : null,
    maxLesionTotal: totals.length > 0 ? Math.max(...totals) : null,
    avgComedone: round1(comedones),
    avgInflammatory: round1(inflammatories),
    lesionTypeAvgs,
    oilCounts,
    drynessCounts,
    sensitivityCounts,
    noSensitivityDays: skinDays.filter((s) => s.explicitlyNoSensitivity).length,
  };
}

interface LagSkinMetrics {
  pairedSkinDays: number;
  avgLesions: number | null;
  avgInflammatory: number | null;
  avgComedone: number | null;
  obviousOilDays: number;
  tightPeelDays: number;
  sensitivityDays: number;
}

/**
 * Given life feature days inside `allDays`, aggregates unique skin records observed
 * in the subsequent 1–3 day lag window (`D+1..D+3`). Also falls back to checking `D`
 * only if no future days exist yet inside the window for a single-day session.
 */
function lagSkinAfter(
  allDays: DayPoint[],
  skinByDate: Map<string, SkinDayDigest>,
  predicate: (day: DayPoint) => boolean,
): LagSkinMetrics {
  const matchedDates = new Set<string>();
  for (const day of allDays) {
    if (!predicate(day)) continue;
    for (const offset of [1, 2, 3]) {
      const targetDate = addDays(day.date, offset);
      if (skinByDate.get(targetDate)?.hasAnyRecord) {
        matchedDates.add(targetDate);
      }
    }
  }
  // If user just logged today's daily + skin in one visit and there's no D+1..D+3 yet,
  // include same-day paired skin records as an honest note rather than showing zero.
  if (matchedDates.size === 0) {
    for (const day of allDays) {
      if (predicate(day) && skinByDate.get(day.date)?.hasAnyRecord) {
        matchedDates.add(day.date);
      }
    }
  }

  const skins = [...matchedDates]
    .map((date) => skinByDate.get(date))
    .filter((s): s is SkinDayDigest => s != null && s.hasAnyRecord);

  const totals = skins.map((s) => s.lesionTotal).filter((v): v is number => v != null);
  const inflammatories = skins
    .map((s) => s.inflammatoryTotal)
    .filter((v): v is number => v != null);
  const comedones = skins.map((s) => s.comedoneTotal).filter((v): v is number => v != null);

  return {
    pairedSkinDays: skins.length,
    avgLesions: round1(totals),
    avgInflammatory: round1(inflammatories),
    avgComedone: round1(comedones),
    obviousOilDays: skins.filter((s) => s.hasObviousOil).length,
    tightPeelDays: skins.filter((s) => s.hasTightOrPeeling).length,
    sensitivityDays: skins.filter((s) => s.hasSensitivity).length,
  };
}

function formatLagNote(metrics: LagSkinMetrics): string {
  if (metrics.pairedSkinDays === 0) return "";
  const parts: string[] = [];
  if (metrics.avgLesions != null) {
    parts.push(`平均已知痘痘 ${metrics.avgLesions} 颗`);
    if (metrics.avgInflammatory != null || metrics.avgComedone != null) {
      parts.push(
        `（炎性 ${metrics.avgInflammatory ?? "—"} / 粉刺 ${metrics.avgComedone ?? "—"}）`,
      );
    }
  }
  if (metrics.obviousOilDays > 0) parts.push(`出油明显 ${metrics.obviousOilDays} 天`);
  if (metrics.tightPeelDays > 0) parts.push(`紧绷起皮 ${metrics.tightPeelDays} 天`);
  if (metrics.sensitivityDays > 0) parts.push(`刺激体感 ${metrics.sensitivityDays} 天`);
  return parts.length > 0 ? `对应皮肤记录（${metrics.pairedSkinDays} 天）：${parts.join(" · ")}。` : "";
}

function buildSkinComparisons(
  days: DayPoint[],
  skinByDate: Map<string, SkinDayDigest>,
): Comparison[] {
  const hasAnySkinData = [...skinByDate.values()].some((s) => s.hasAnyRecord);

  /* 1. 睡眠与作息 → 皮肤修护节律参考 */
  const shortSleepPred = (d: DayPoint) =>
    d.sleepMinutes != null && d.sleepMinutes < SHORT_SLEEP_MINUTES;
  const enoughSleepPred = (d: DayPoint) => d.sleepMinutes != null && d.sleepMinutes >= 420;
  const shortSleepDays = days.filter(shortSleepPred).length;
  const enoughSleepDays = days.filter(enoughSleepPred).length;
  const tiredDays = days.filter((d) => d.sleepFeeling === "tired").length;
  const activeDays = days.filter((d) => d.exerciseStatus === "yes").length;
  const restDays = days.filter((d) => d.exerciseStatus === "no").length;
  const sleepExerciseRecorded =
    shortSleepDays + enoughSleepDays + tiredDays + activeDays + restDays;

  const shortSleepLag = lagSkinAfter(days, skinByDate, (d) => shortSleepPred(d) || d.sleepFeeling === "tired");
  const sleepReasons: string[] = [];
  if (shortSleepDays > 0) sleepReasons.push(`睡眠偏少（${shortSleepDays} 天）`);
  if (tiredDays > 0) sleepReasons.push(`醒来仍疲惫（${tiredDays} 天）`);

  let sleepExerciseConclusion: string | null = null;
  if (sleepReasons.length > 0) {
    const lagText = formatLagNote(shortSleepLag);
    sleepExerciseConclusion = hasAnySkinData && lagText
      ? `最近记到了${sleepReasons.join("、")}。${lagText}如感觉皮肤不太稳定，可能和这段休息节奏有关。`
      : `最近记到了${sleepReasons.join("、")}，如果你这几天感觉暗沉、泛红或冒痘更明显，可能和这段休息节奏有关。${!hasAnySkinData ? "（去『皮肤日志』补记后这里会自动计入痘痘数与出油体感）" : ""}`;
  } else if (enoughSleepDays > 0 && activeDays > 0) {
    const lagText = formatLagNote(lagSkinAfter(days, skinByDate, enoughSleepPred));
    sleepExerciseConclusion = `最近睡眠充足且有运动记录，可以继续留意皮肤状态是否同步保持稳定。${lagText}`;
  } else if (enoughSleepDays > 0) {
    sleepExerciseConclusion =
      "最近有睡眠充足的记录，可以继续结合皮肤体感观察稳定性。";
  }

  const sleepExerciseComparison: Comparison = {
    id: "skin-sleep-exercise",
    title: "睡眠与作息 → 皮肤修护节律参考",
    hint: "睡眠偏少或醒来疲惫时，皮肤屏障修护节奏可能变慢。未记录与「记不清」不计入。",
    groups: [
      groupCount("睡眠偏少（< 6.5 小时）", shortSleepDays),
      groupCount("睡眠充足（≥ 7 小时）", enoughSleepDays),
      groupCount("醒来仍疲惫", tiredDays),
      groupCount("有运动", activeDays),
      groupCount("没有运动", restDays),
    ],
    status: sleepExerciseConclusion ? "ok" : "insufficient",
    conclusion: sleepExerciseConclusion,
    insufficientNote:
      sleepExerciseRecorded === 0
        ? "还没有睡眠或运动记录，暂时无法整理休息节律线索。"
        : "再多记几天睡眠时长、醒来感受和运动情况，更容易观察与皮肤状态的同步变化。",
  };

  /* 2. 饮食特征 → 出油与冒痘波动参考 */
  const sweetPred = (d: DayPoint) =>
    d.dietState === "answered" && d.dietTags.some((tag) => DIET_SWEET_TAGS.includes(tag));
  const oilSpicyPred = (d: DayPoint) =>
    d.dietState === "answered" && d.dietTags.some((tag) => DIET_OIL_SPICY_TAGS.includes(tag));
  const dairyPred = (d: DayPoint) =>
    d.dietState === "answered" && d.dietTags.some((tag) => DIET_DAIRY_TAGS.includes(tag));
  const lateAlcoholPred = (d: DayPoint) =>
    d.dietState === "answered" && d.dietTags.some((tag) => DIET_LATE_ALCOHOL_TAGS.includes(tag));

  const sweetDays = days.filter(sweetPred).length;
  const oilSpicyDays = days.filter(oilSpicyPred).length;
  const dairyDays = days.filter(dairyPred).length;
  const lateAlcoholDays = days.filter(lateAlcoholPred).length;
  const usualDietDays = days.filter((d) => d.dietState === "usual").length;

  const focusDietTotal = sweetDays + oilSpicyDays + dairyDays + lateAlcoholDays;
  const topDietLabels = topLabels(
    days.filter((d) => d.dietState === "answered"),
    (d) => d.dietTags,
    DIET_LABEL,
    3,
  );
  const dietLag = lagSkinAfter(
    days,
    skinByDate,
    (d) => sweetPred(d) || oilSpicyPred(d) || dairyPred(d) || lateAlcoholPred(d),
  );

  let dietConclusion: string | null = null;
  if (topDietLabels.length > 0 && focusDietTotal > 0) {
    const lagText = formatLagNote(dietLag);
    dietConclusion = hasAnySkinData && lagText
      ? `最近记到了${topDietLabels.join("、")}。${lagText}如果这几天出油、闭口或红肿痘有波动，可能和这段饮食特征有关。`
      : `最近记到了${topDietLabels.join("、")}等特征，如果你这几天感觉出油、闭口或红肿痘有波动，可能和这段饮食特征有关。${!hasAnySkinData ? "（去『皮肤日志』补记后会自动计入痘痘数与出油）" : ""}`;
  } else if (usualDietDays > 0) {
    dietConclusion =
      "最近饮食以「和平常差不多」为主，可以作为对照基线继续留意皮肤波动。";
  }

  const dietComparison: Comparison = {
    id: "skin-diet",
    title: "饮食特征 → 出油与冒痘波动参考",
    hint: "按饮品甜食、油炸辛辣、乳制品与睡前进食/酒精分组回看。不做热量与好坏评判，「记不清 / 暂不回答」不计入。",
    groups: [
      groupCount("甜饮 / 甜点 / 精制碳水", sweetDays),
      groupCount("油炸烧烤 / 重油高盐 / 辛辣", oilSpicyDays),
      groupCount("牛奶 / 发酵乳 / 乳清蛋白", dairyDays),
      groupCount("睡前 2h 进食 / 酒精", lateAlcoholDays),
      groupCount("和平常差不多（参考基线）", usualDietDays),
    ],
    status: dietConclusion ? "ok" : "insufficient",
    conclusion: dietConclusion,
    insufficientNote: "还没有饮食记录，记下客观饮食特征后这里会自动整理出对照。",
  };

  /* 3. 饮水量与情绪压力 → 屏障与状态对照 */
  const lowHydrationPred = (d: DayPoint) =>
    d.hydrationLevel === "almost_none" || d.hydrationLevel === "cups_1_3";
  const tenseMoodPred = (d: DayPoint) =>
    d.moodState === "answered" &&
    d.moodTags.some((tag) => tag === "anxious" || tag === "low" || tag === "irritable");

  const lowHydrationDays = days.filter(lowHydrationPred).length;
  const okHydrationDays = days.filter(
    (d) =>
      d.hydrationLevel === "cups_4_6" ||
      d.hydrationLevel === "cups_7_8" ||
      d.hydrationLevel === "cups_over_8",
  ).length;
  const tenseMoodDays = days.filter(tenseMoodPred).length;
  const calmMoodDays = days.filter(
    (d) =>
      d.moodState === "answered" &&
      d.moodTags.some((tag) => tag === "calm" || tag === "happy"),
  ).length;

  const barrierLag = lagSkinAfter(
    days,
    skinByDate,
    (d) => lowHydrationPred(d) || tenseMoodPred(d),
  );
  const barrierLagText = formatLagNote(barrierLag);

  let hydrationMoodConclusion: string | null = null;
  if (lowHydrationDays > 0 && tenseMoodDays > 0) {
    hydrationMoodConclusion = `最近同时记到了饮水偏低和紧张/低落/烦躁等情绪。${barrierLagText}如感觉皮肤偏干、紧绷或泛红，可以留意是不是和忙碌状态打包出现有关。`;
  } else if (lowHydrationDays > 0) {
    hydrationMoodConclusion = `最近有饮水偏低的记录。${barrierLagText}如感觉皮肤偏干、起皮或出油不稳，可能和这段饮水节奏有关。`;
  } else if (tenseMoodDays > 0) {
    hydrationMoodConclusion = `最近记到了紧张、低落或烦躁等情绪。${barrierLagText}情绪压力波动有时会和皮肤敏感或冒痘同步出现。`;
  } else if (okHydrationDays > 0 && calmMoodDays > 0) {
    hydrationMoodConclusion =
      "最近饮水在 4 杯及以上且情绪相对平稳，可以继续作为参考基线观察皮肤状态。";
  }

  const hydrationMoodComparison: Comparison = {
    id: "skin-hydration-mood",
    title: "饮水量与情绪压力 → 屏障与状态对照",
    hint: "饮水偏低与紧张烦躁等情绪有时会同时出现，未记录与「记不清 / 说不清 / 暂不回答」不计入。",
    groups: [
      groupCount("饮水偏低（几乎没喝 / 1–3 杯）", lowHydrationDays),
      groupCount("饮水常规及以上（4 杯及以上）", okHydrationDays),
      groupCount("紧张 / 低落 / 烦躁", tenseMoodDays),
      groupCount("平静 / 开心", calmMoodDays),
    ],
    status: hydrationMoodConclusion ? "ok" : "insufficient",
    conclusion: hydrationMoodConclusion,
    insufficientNote: "还没有饮水或心情记录，再多记几天即可整理屏障与状态对照。",
  };

  /* 4. 周期与环境触发 → 1–3 天后皮肤波动回看 */
  const envPred = (d: DayPoint) =>
    d.triggerState === "answered" && d.triggerTags.some((tag) => TRIGGER_ENV_TAGS.includes(tag));
  const contactPred = (d: DayPoint) =>
    d.triggerState === "answered" &&
    d.triggerTags.some((tag) => TRIGGER_CONTACT_TAGS.includes(tag));
  const lifeChangePred = (d: DayPoint) =>
    d.triggerState === "answered" && d.triggerTags.some((tag) => TRIGGER_LIFE_TAGS.includes(tag));
  const cycleNoticePred = (d: DayPoint) =>
    d.cyclePhase === "premenstrual" || d.cyclePhase === "menstruating";

  const envDays = days.filter(envPred).length;
  const contactDays = days.filter(contactPred).length;
  const lifeChangeDays = days.filter(lifeChangePred).length;
  const cycleNoticeDays = days.filter(cycleNoticePred).length;
  const noneTriggerDays = days.filter((d) => d.triggerState === "none").length;

  const eventLabels: string[] = [
    ...topLabels(
      days.filter((d) => d.triggerState === "answered"),
      (d) => d.triggerTags,
      TRIGGER_LABEL,
      3,
    ),
    ...(cycleNoticeDays > 0 ? [`『经前/经期』`] : []),
  ];
  const triggerLag = lagSkinAfter(
    days,
    skinByDate,
    (d) => envPred(d) || contactPred(d) || lifeChangePred(d) || cycleNoticePred(d),
  );
  const triggerLagText = formatLagNote(triggerLag);

  const triggerConclusion =
    eventLabels.length > 0
      ? `最近记到了${eventLabels.join("、")}。${triggerLagText}皮肤有时会在之后 1–3 天才出现泛红、出油或冒痘等波动，供你结合当下状态留意。`
      : noneTriggerDays > 0
        ? "最近以「无明显特殊情况」为主，可作为相对稳定的背景期继续观察。"
        : null;

  const triggerComparison: Comparison = {
    id: "skin-cycle-triggers",
    title: "周期与环境触发 → 1–3 天后皮肤波动回看",
    hint: "暴晒、温差换季、长时间戴口罩/带妆、高压出差及经前阶段之后，皮肤反应常常慢半拍。",
    groups: [
      groupCount("户外与环境刺激（暴晒/温差/闷热等）", envDays),
      groupCount("接触与摩擦（长时间戴口罩/带妆）", contactDays),
      groupCount("高压与变动（赶工/出差换水土）", lifeChangeDays),
      groupCount("经前几天 / 经期中", cycleNoticeDays),
      groupCount("无明显特殊情况", noneTriggerDays),
    ],
    status: triggerConclusion ? "ok" : "insufficient",
    conclusion: triggerConclusion,
    insufficientNote: "暂未记到周期或环境触发事件，有暴晒、高压或经前变化时在打卡页展开补充即可。",
  };

  return [
    sleepExerciseComparison,
    dietComparison,
    hydrationMoodComparison,
    triggerComparison,
  ];
}

export function buildTrends(
  records: CheckinRecord[],
  options: {
    range: RangeKey;
    today: string;
    skinByDate?: Record<string, SkinDayDigest>;
  },
): TrendsResult {
  const today = options.today;
  const range = options.range;
  const from = addDays(today, -(range - 1));
  const to = today;

  const byDate = new Map(records.map((r) => [r.localDate, r]));
  const skinMap = new Map(Object.entries(options.skinByDate ?? {}));
  const days = dateRange(from, to).map((date) =>
    toDayPoint(byDate.get(date), date, skinMap.get(date)),
  );

  const recordedDays = days.filter((d) => d.recorded);

  const coverage: Coverage = {
    window: days.length,
    recorded: recordedDays.length,
    missing: days.length - recordedDays.length,
    partial: recordedDays.filter(
      (d) =>
        d.sleepMinutes == null ||
        d.exerciseStatus === "missing" ||
        d.moodState === "missing" ||
        d.dietState === "missing" ||
        d.hydrationLevel == null,
    ).length,
  };

  return {
    range,
    from,
    to,
    days,
    coverage,
    sleep: buildSleep(days),
    exercise: buildExercise(days),
    mood: buildMood(days),
    diet: buildDiet(days),
    hydration: buildHydration(days),
    cycle: buildCycle(days),
    triggers: buildTriggers(days),
    skin: buildSkinSummary(days),
    comparisons: [
      compareExerciseAndSleep(days),
      compareFeelingAndDuration(days),
      compareMoodPairs(days),
    ],
    skinComparisons: buildSkinComparisons(days, skinMap),
  };
}
