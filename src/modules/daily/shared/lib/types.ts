/** 睡眠、运动、心情的日记录。三个区块都可以为空，缺失不等于 0。 */

export type SleepFeeling = "rested" | "neutral" | "tired" | "unclear";

export type ExerciseStatus = "yes" | "no" | "unclear";

export type MoodTag = "calm" | "happy" | "anxious" | "low" | "irritable" | "other";

export type ExerciseIntensity = "easy" | "moderate" | "hard" | "unknown";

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

export type DietTag =
  | "sugary"
  | "dairy"
  | "spicy"
  | "fried"
  | "late_snack"
  | "alcohol"
  | "usual";

export interface DietEntry {
  tags: DietTag[];
  /** 说不清：与 tags 互斥 */
  unclear?: boolean;
  /** 暂不回答：与 tags 互斥 */
  declined?: boolean;
  note?: string;
}

export type WaterIntakeOption =
  | "none"
  | "cups_1_3"
  | "cups_4_6"
  | "cups_7_8"
  | "cups_8_plus"
  | "unclear";

export type CycleStatus =
  | "menstruating"
  | "pms"
  | "ovulation"
  | "follicular"
  | "unclear"
  | "declined";

export type TriggerTag =
  | "sun_exposure"
  | "humid_hot"
  | "dry_windy"
  | "ac_room"
  | "long_mask"
  | "travel_change"
  | "high_stress"
  | "heavy_sweat"
  | "short_sleep";

export interface TriggerEntry {
  tags: TriggerTag[];
  /** 没注意相关诱因：与 tags 互斥 */
  noNotice?: boolean;
  /** 说不清：与 tags 互斥 */
  unclear?: boolean;
  note?: string;
}

export interface CheckinRecord {
  localDate: string;
  sleep?: SleepEntry | null;
  exercise?: ExerciseEntry | null;
  mood?: MoodEntry | null;
  diet?: DietEntry | null;
  waterIntake?: WaterIntakeOption | null;
  cycle?: CycleStatus | null;
  triggers?: TriggerEntry | null;
}
