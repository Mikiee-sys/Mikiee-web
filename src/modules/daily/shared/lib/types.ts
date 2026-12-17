/** 日常生活记录。所有维度都可以为空，缺失不等于 0。 */

export type SleepFeeling = "rested" | "neutral" | "tired" | "unclear";

export type ExerciseStatus = "yes" | "no" | "unclear";

export type MoodTag = "calm" | "happy" | "anxious" | "low" | "irritable" | "other";

export type ExerciseIntensity = "easy" | "moderate" | "hard" | "unknown";

export type DietTag =
  | "sweet_drink"
  | "dessert"
  | "refined_carb"
  | "caffeine"
  | "alcohol"
  | "milk"
  | "fermented_dairy"
  | "fried_bbq"
  | "spicy"
  | "heavy_oil_salt"
  | "whey_protein"
  | "late_eating"
  | "irregular_meals"
  | "overfull_meal"
  | "eating_out";

export type HydrationLevel =
  | "almost_none"
  | "cups_1_3"
  | "cups_4_6"
  | "cups_7_8"
  | "cups_over_8"
  | "unclear";

export type CyclePhase =
  | "menstruating"
  | "premenstrual"
  | "just_ended"
  | "non_menstrual"
  | "unclear"
  | "declined";

export type CycleSymptom = "cramps" | "bloating" | "oily_skin" | "fatigue";

export type TriggerTag =
  | "sun_exposure"
  | "humid_heat"
  | "dry_wind"
  | "season_change"
  | "long_mask"
  | "long_makeup"
  | "high_stress"
  | "travel"
  | "dust_fumes";

export interface ExerciseItem {
  type: string;
  minutes: number;
  intensity: ExerciseIntensity;
}

export interface SleepEntry {
  /** 这一觉对应的夜晚，例如 2026-11-24 表示 24 日晚入睡 */
  night: string;
  hours: number;
  minutes: number;
  feeling?: SleepFeeling;
}

export interface ExerciseEntry {
  status: ExerciseStatus;
  items: ExerciseItem[];
}

export interface MoodEntry {
  tags: MoodTag[];
  /** 说不清：单独状态，与 tags 互斥 */
  unclear?: boolean;
  /** 暂不回答：单独状态，与 tags 互斥 */
  declined?: boolean;
}

export interface DietEntry {
  tags: DietTag[];
  /** 和平常差不多：单独状态，与 tags / unclear / declined / note 互斥 */
  usual?: boolean;
  /** 记不清：单独状态，与 tags / usual / declined / note 互斥 */
  unclear?: boolean;
  /** 暂不回答：单独状态，与 tags / usual / unclear / note 互斥 */
  declined?: boolean;
  /** 可选简短备注，严禁卡路里与好坏打分 */
  note?: string;
}

export interface HydrationEntry {
  level: HydrationLevel;
}

export interface CycleEntry {
  phase: CyclePhase;
  /** 可选伴随体感；在 unclear / declined 时为空 */
  symptoms: CycleSymptom[];
}

export interface TriggerEntry {
  tags: TriggerTag[];
  /** 无明显特殊情况：与 tags / unclear / note 互斥 */
  none?: boolean;
  /** 记不清：与 tags / none / note 互斥 */
  unclear?: boolean;
  /** 可选简短备注 */
  note?: string;
}

export interface CheckinRecord {
  localDate: string;
  sleep?: SleepEntry | null;
  exercise?: ExerciseEntry | null;
  mood?: MoodEntry | null;
  diet?: DietEntry | null;
  hydration?: HydrationEntry | null;
  cycle?: CycleEntry | null;
  triggers?: TriggerEntry | null;
}
