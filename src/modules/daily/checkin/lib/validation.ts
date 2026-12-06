import { addDays, daysBetween, todayInTz } from "../../shared/lib/date";
import type {
  CheckinRecord,
  CyclePhase,
  CycleSymptom,
  DietTag,
  ExerciseIntensity,
  ExerciseItem,
  ExerciseStatus,
  HydrationLevel,
  MoodTag,
  SleepFeeling,
  TriggerTag,
} from "../../shared/lib/types";

/**
 * 手写校验，不引 zod：规则本身不复杂，但三态语义必须写死在这里，
 * 不能靠前端“看起来是对的”。
 */

export interface FieldError {
  field: string;
  message: string;
}

export type ValidationOutcome =
  | { ok: true; record: CheckinRecord }
  | { ok: false; errors: FieldError[] };

const SLEEP_FEELINGS: SleepFeeling[] = ["rested", "neutral", "tired", "unclear"];
const EXERCISE_STATUSES: ExerciseStatus[] = ["yes", "no", "unclear"];
const INTENSITIES: ExerciseIntensity[] = ["easy", "moderate", "hard", "unknown"];
const MOOD_TAGS: MoodTag[] = [
  "calm",
  "happy",
  "anxious",
  "low",
  "irritable",
  "other",
];
const DIET_TAGS: DietTag[] = [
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
const HYDRATION_LEVELS: HydrationLevel[] = [
  "almost_none",
  "cups_1_3",
  "cups_4_6",
  "cups_7_8",
  "cups_over_8",
  "unclear",
];
const CYCLE_PHASES: CyclePhase[] = [
  "menstruating",
  "premenstrual",
  "just_ended",
  "non_menstrual",
  "unclear",
  "declined",
];
const CYCLE_SYMPTOMS: CycleSymptom[] = ["cramps", "bloating", "oily_skin", "fatigue"];
const TRIGGER_TAGS: TriggerTag[] = [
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

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_ITEMS = 12;
const MAX_ITEM_MINUTES = 600;
const MAX_DAY_MINUTES = 24 * 60;
const MAX_NOTE_LENGTH = 100;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(time)) return false;
  // 排除 2026-02-30 这类“格式对但不存在”的日期
  return new Date(time).toISOString().slice(0, 10) === value;
}

function toInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    return Number(value.trim());
  }
  return null;
}

function isEnum<T extends string>(value: unknown, all: readonly T[]): value is T {
  return typeof value === "string" && (all as readonly string[]).includes(value);
}

export function validateCheckinPayload(input: unknown): ValidationOutcome {
  const errors: FieldError[] = [];

  if (!isObject(input)) {
    return { ok: false, errors: [{ field: "body", message: "请求体需要是 JSON 对象" }] };
  }

  const today = todayInTz();
  const localDate = typeof input.localDate === "string" ? input.localDate.trim() : "";

  if (!isValidDate(localDate)) {
    errors.push({ field: "localDate", message: "localDate 需要是 YYYY-MM-DD" });
  } else if (localDate > today) {
    errors.push({ field: "localDate", message: "不能记录未来的一天" });
  }

  /* ---------- 睡眠 ---------- */
  let sleep: CheckinRecord["sleep"] = null;

  if (input.sleep != null) {
    const raw = isObject(input.sleep) ? input.sleep : null;
    if (!raw) {
      errors.push({ field: "sleep", message: "sleep 需要是对象或 null" });
    } else {
      const hours = toInt(raw.hours);
      const minutes = toInt(raw.minutes);

      if (hours == null || hours < 0 || hours > 24) {
        errors.push({ field: "sleep.hours", message: "小时需要是 0–24 的整数" });
      }
      if (minutes == null || minutes < 0 || minutes > 59) {
        errors.push({ field: "sleep.minutes", message: "分钟需要是 0–59 的整数" });
      }

      const total = (hours ?? 0) * 60 + (minutes ?? 0);
      if (hours != null && minutes != null && (total <= 0 || total > MAX_DAY_MINUTES)) {
        errors.push({ field: "sleep", message: "实际睡眠时长需要在 1 分钟到 24 小时之间" });
      }

      let night = localDate;
      if (raw.night != null) {
        if (typeof raw.night !== "string" || !isValidDate(raw.night)) {
          errors.push({ field: "sleep.night", message: "night 需要是 YYYY-MM-DD" });
        } else {
          night = raw.night;
        }
      } else if (isValidDate(localDate)) {
        night = addDays(localDate, -1);
      }

      if (isValidDate(localDate) && isValidDate(night)) {
        const gap = daysBetween(night, localDate);
        if (gap < 0) {
          errors.push({ field: "sleep.night", message: "这一晚不能晚于记录日期" });
        } else if (gap > 2) {
          errors.push({ field: "sleep.night", message: "这一晚和记录日期相差太远" });
        }
      }

      let feeling: SleepFeeling | undefined;
      if (raw.feeling != null) {
        if (isEnum(raw.feeling, SLEEP_FEELINGS)) feeling = raw.feeling;
        else errors.push({ field: "sleep.feeling", message: "醒来感受的取值不合法" });
      }

      if (hours != null && minutes != null && total > 0 && total <= MAX_DAY_MINUTES) {
        sleep = { night, hours, minutes, ...(feeling ? { feeling } : {}) };
      }
    }
  }

  /* ---------- 运动 ---------- */
  let exercise: CheckinRecord["exercise"] = null;

  if (input.exercise != null) {
    const raw = isObject(input.exercise) ? input.exercise : null;
    if (!raw) {
      errors.push({ field: "exercise", message: "exercise 需要是对象或 null" });
    } else if (!isEnum(raw.status, EXERCISE_STATUSES)) {
      errors.push({
        field: "exercise.status",
        message: "运动状态只能是 yes / no / unclear",
      });
    } else {
      const status = raw.status;

      if (status !== "yes") {
        // 没运动或记不清时，条目一律清空，避免残留上一次的数据
        exercise = { status, items: [] };
      } else {
        const itemsRaw = Array.isArray(raw.items) ? raw.items : [];
        if (itemsRaw.length === 0) {
          errors.push({ field: "exercise.items", message: "选了「有运动」至少要填一次运动" });
        }
        if (itemsRaw.length > MAX_ITEMS) {
          errors.push({ field: "exercise.items", message: `一次最多记 ${MAX_ITEMS} 条` });
        }

        const items: ExerciseItem[] = [];
        itemsRaw.slice(0, MAX_ITEMS).forEach((entry, index) => {
          if (!isObject(entry)) {
            errors.push({ field: `exercise.items[${index}]`, message: "运动条目格式不对" });
            return;
          }

          const type = typeof entry.type === "string" ? entry.type.trim() : "";
          if (type.length === 0 || type.length > 20) {
            errors.push({
              field: `exercise.items[${index}].type`,
              message: "运动名称需要 1–20 个字",
            });
          }

          const minutes = toInt(entry.minutes);
          if (minutes == null || minutes <= 0 || minutes > MAX_ITEM_MINUTES) {
            errors.push({
              field: `exercise.items[${index}].minutes`,
              message: `单次时长需要 1–${MAX_ITEM_MINUTES} 分钟`,
            });
          }

          if (!isEnum(entry.intensity, INTENSITIES)) {
            errors.push({
              field: `exercise.items[${index}].intensity`,
              message: "强度取值不合法",
            });
          }

          if (type && minutes != null && minutes > 0) {
            items.push({
              type,
              minutes,
              intensity: isEnum(entry.intensity, INTENSITIES) ? entry.intensity : "unknown",
            });
          }
        });

        const totalMinutes = items.reduce((sum, item) => sum + item.minutes, 0);
        if (totalMinutes > MAX_DAY_MINUTES) {
          errors.push({ field: "exercise.items", message: "当天运动总时长超过 24 小时" });
        }

        if (items.length > 0) exercise = { status: "yes", items };
      }
    }
  }

  /* ---------- 心情 ---------- */
  let mood: CheckinRecord["mood"] = null;

  if (input.mood != null) {
    const raw = isObject(input.mood) ? input.mood : null;
    if (!raw) {
      errors.push({ field: "mood", message: "mood 需要是对象或 null" });
    } else {
      const tagsRaw = raw.tags == null ? [] : raw.tags;
      if (!Array.isArray(tagsRaw)) {
        errors.push({ field: "mood.tags", message: "tags 需要是数组" });
      }

      const tags = Array.isArray(tagsRaw) ? tagsRaw : [];
      const invalid = tags.filter((tag) => !isEnum(tag, MOOD_TAGS));
      if (invalid.length > 0) {
        errors.push({ field: "mood.tags", message: "存在不认识的心情标签" });
      }
      if (tags.length > MOOD_TAGS.length) {
        errors.push({ field: "mood.tags", message: "标签数量超出上限" });
      }

      const uniqueTags = Array.from(new Set(tags.filter((tag) => isEnum(tag, MOOD_TAGS))));
      const unclear = raw.unclear === true;
      const declined = raw.declined === true;

      if (unclear && declined) {
        errors.push({ field: "mood", message: "「说不清」和「暂不回答」只能选一个" });
      }
      if ((unclear || declined) && uniqueTags.length > 0) {
        errors.push({ field: "mood", message: "这两个选项不能和具体感受同时选" });
      }

      if (!unclear && !declined && uniqueTags.length > 0) {
        mood = { tags: uniqueTags };
      } else if (unclear || declined) {
        mood = { tags: [], ...(unclear ? { unclear: true } : { declined: true }) };
      }
      // 什么都没选：mood 保持 null，表示未填写，而不是「没有情绪」
    }
  }

  /* ---------- 饮食 ---------- */
  let diet: CheckinRecord["diet"] = null;

  if (input.diet != null) {
    const raw = isObject(input.diet) ? input.diet : null;
    if (!raw) {
      errors.push({ field: "diet", message: "diet 需要是对象或 null" });
    } else {
      const tagsRaw = raw.tags == null ? [] : raw.tags;
      if (!Array.isArray(tagsRaw)) {
        errors.push({ field: "diet.tags", message: "饮食标签需要是数组" });
      }
      const tags = Array.isArray(tagsRaw) ? tagsRaw : [];
      if (tags.some((tag) => !isEnum(tag, DIET_TAGS))) {
        errors.push({ field: "diet.tags", message: "存在不认识的饮食标签" });
      }
      if (tags.length > DIET_TAGS.length) {
        errors.push({ field: "diet.tags", message: "饮食标签数量超出上限" });
      }

      const uniqueTags = Array.from(new Set(tags.filter((tag) => isEnum(tag, DIET_TAGS))));
      const usual = raw.usual === true;
      const unclear = raw.unclear === true;
      const declined = raw.declined === true;
      const exclusiveCount = Number(usual) + Number(unclear) + Number(declined);
      const noteRaw = raw.note == null ? "" : typeof raw.note === "string" ? raw.note.trim() : null;

      if (noteRaw === null) {
        errors.push({ field: "diet.note", message: "饮食备注需要是文本" });
      } else if (noteRaw.length > MAX_NOTE_LENGTH) {
        errors.push({ field: "diet.note", message: `饮食备注最多 ${MAX_NOTE_LENGTH} 个字` });
      }

      const note = noteRaw ?? "";

      if (exclusiveCount > 1) {
        errors.push({
          field: "diet",
          message: "饮食的「和平常差不多」「记不清」「暂不回答」只能选一个",
        });
      }
      if (exclusiveCount > 0 && (uniqueTags.length > 0 || note.length > 0)) {
        errors.push({
          field: "diet",
          message: "饮食选了快捷状态时不能同时填具体标签或备注",
        });
      }

      if (exclusiveCount === 0 && (uniqueTags.length > 0 || note.length > 0)) {
        diet = { tags: uniqueTags, ...(note.length > 0 ? { note } : {}) };
      } else if (exclusiveCount === 1) {
        diet = {
          tags: [],
          ...(usual ? { usual: true } : unclear ? { unclear: true } : { declined: true }),
        };
      }
    }
  }

  /* ---------- 饮水量 ---------- */
  let hydration: CheckinRecord["hydration"] = null;

  if (input.hydration != null) {
    const raw = isObject(input.hydration) ? input.hydration : null;
    if (!raw) {
      errors.push({ field: "hydration", message: "hydration 需要是对象或 null" });
    } else if (!isEnum(raw.level, HYDRATION_LEVELS)) {
      errors.push({ field: "hydration.level", message: "饮水量档位不合法" });
    } else {
      hydration = { level: raw.level };
    }
  }

  /* ---------- 生理周期 ---------- */
  let cycle: CheckinRecord["cycle"] = null;

  if (input.cycle != null) {
    const raw = isObject(input.cycle) ? input.cycle : null;
    if (!raw) {
      errors.push({ field: "cycle", message: "cycle 需要是对象或 null" });
    } else if (!isEnum(raw.phase, CYCLE_PHASES)) {
      errors.push({ field: "cycle.phase", message: "生理周期阶段取值不合法" });
    } else {
      const symptomsRaw = raw.symptoms == null ? [] : raw.symptoms;
      if (!Array.isArray(symptomsRaw)) {
        errors.push({ field: "cycle.symptoms", message: "伴随体感需要是数组" });
      }
      const symptomsList = Array.isArray(symptomsRaw) ? symptomsRaw : [];
      if (symptomsList.some((item) => !isEnum(item, CYCLE_SYMPTOMS))) {
        errors.push({ field: "cycle.symptoms", message: "存在不认识的伴随体感标签" });
      }
      const uniqueSymptoms = Array.from(
        new Set(symptomsList.filter((item) => isEnum(item, CYCLE_SYMPTOMS))),
      );

      if (raw.phase === "unclear" || raw.phase === "declined") {
        if (uniqueSymptoms.length > 0) {
          errors.push({
            field: "cycle.symptoms",
            message: "选了「说不清」或「暂不回答」时不能同时选伴随体感",
          });
        }
        cycle = { phase: raw.phase, symptoms: [] };
      } else {
        cycle = { phase: raw.phase, symptoms: uniqueSymptoms };
      }
    }
  }

  /* ---------- 环境与生活触发事件 ---------- */
  let triggers: CheckinRecord["triggers"] = null;

  if (input.triggers != null) {
    const raw = isObject(input.triggers) ? input.triggers : null;
    if (!raw) {
      errors.push({ field: "triggers", message: "triggers 需要是对象或 null" });
    } else {
      const tagsRaw = raw.tags == null ? [] : raw.tags;
      if (!Array.isArray(tagsRaw)) {
        errors.push({ field: "triggers.tags", message: "触发事件标签需要是数组" });
      }
      const tags = Array.isArray(tagsRaw) ? tagsRaw : [];
      if (tags.some((tag) => !isEnum(tag, TRIGGER_TAGS))) {
        errors.push({ field: "triggers.tags", message: "存在不认识的触发事件标签" });
      }
      if (tags.length > TRIGGER_TAGS.length) {
        errors.push({ field: "triggers.tags", message: "触发事件标签数量超出上限" });
      }

      const uniqueTags = Array.from(new Set(tags.filter((tag) => isEnum(tag, TRIGGER_TAGS))));
      const none = raw.none === true;
      const unclear = raw.unclear === true;
      const noteRaw = raw.note == null ? "" : typeof raw.note === "string" ? raw.note.trim() : null;

      if (noteRaw === null) {
        errors.push({ field: "triggers.note", message: "触发事件备注需要是文本" });
      } else if (noteRaw.length > MAX_NOTE_LENGTH) {
        errors.push({ field: "triggers.note", message: `触发事件备注最多 ${MAX_NOTE_LENGTH} 个字` });
      }

      const note = noteRaw ?? "";

      if (none && unclear) {
        errors.push({ field: "triggers", message: "「无明显特殊情况」和「记不清」只能选一个" });
      }
      if ((none || unclear) && (uniqueTags.length > 0 || note.length > 0)) {
        errors.push({
          field: "triggers",
          message: "选了「无明显特殊情况」或「记不清」时不能同时填标签或备注",
        });
      }

      if (!none && !unclear && (uniqueTags.length > 0 || note.length > 0)) {
        triggers = { tags: uniqueTags, ...(note.length > 0 ? { note } : {}) };
      } else if (none || unclear) {
        triggers = { tags: [], ...(none ? { none: true } : { unclear: true }) };
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    record: {
      localDate,
      sleep,
      exercise,
      mood,
      diet,
      hydration,
      cycle,
      triggers,
    },
  };
}
