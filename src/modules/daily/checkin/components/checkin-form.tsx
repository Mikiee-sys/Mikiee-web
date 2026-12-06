"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCheckinSession } from "../../shared/components/checkin-session";
import { useVisitToday } from "../../shared/components/visit-clock";
import { addDays } from "../../shared/lib/date";
import { validateCheckinPayload } from "../lib/validation";
import type {
  CycleStatus,
  DietTag,
  ExerciseIntensity,
  ExerciseStatus,
  MoodTag,
  SleepFeeling,
  TriggerTag,
  WaterIntakeOption,
} from "../../shared/lib/types";
import { OpenPreviewButton } from "@/modules/skin";
import { SiteFooter, SiteHeader } from "@/shared/components/site-shell";
import { labels, primaryButtonClass, quietLinkClass } from "@/shared/content/ui";

const chip =
  "inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm text-ink transition-colors hover:border-primary/50";
const chipOn =
  "inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-primary bg-mist px-3.5 py-2 text-sm font-bold text-primary shadow-soft";

const FEELINGS: { key: SleepFeeling; label: string }[] = [
  { key: "rested", label: "有精神" },
  { key: "neutral", label: "一般" },
  { key: "tired", label: "仍疲惫" },
  { key: "unclear", label: "说不清" },
];

const EXERCISE_OPTIONS: { key: ExerciseStatus; label: string }[] = [
  { key: "yes", label: "有运动" },
  { key: "no", label: "没有运动" },
  { key: "unclear", label: "记不清" },
];

const INTENSITIES: { key: ExerciseIntensity; label: string }[] = [
  { key: "easy", label: "轻松" },
  { key: "moderate", label: "中等" },
  { key: "hard", label: "费力" },
  { key: "unknown", label: "不确定" },
];

const MOODS: { key: MoodTag; label: string }[] = [
  { key: "calm", label: "平静" },
  { key: "happy", label: "开心" },
  { key: "anxious", label: "紧张" },
  { key: "low", label: "低落" },
  { key: "irritable", label: "烦躁" },
  { key: "other", label: "其他" },
];

const DIET_OPTIONS: { key: DietTag; label: string }[] = [
  { key: "sugary", label: "含糖饮品" },
  { key: "dairy", label: "乳制品" },
  { key: "spicy", label: "辛辣重口" },
  { key: "fried", label: "油炸高脂" },
  { key: "late_snack", label: "宵夜" },
  { key: "alcohol", label: "酒精" },
  { key: "usual", label: "和平常差不多" },
];

const WATER_OPTIONS: { key: WaterIntakeOption; label: string }[] = [
  { key: "none", label: "几乎没喝" },
  { key: "cups_1_3", label: "1~3 杯" },
  { key: "cups_4_6", label: "4~6 杯" },
  { key: "cups_7_8", label: "7~8 杯" },
  { key: "cups_8_plus", label: "8 杯以上" },
  { key: "unclear", label: "说不清" },
];

const CYCLE_OPTIONS: { key: CycleStatus; label: string }[] = [
  { key: "menstruating", label: "经期中" },
  { key: "pms", label: "经前阶段" },
  { key: "ovulation", label: "排卵期附近" },
  { key: "follicular", label: "卵泡期/平稳期" },
  { key: "unclear", label: "说不清" },
  { key: "declined", label: "暂不回答" },
];

const ENV_TRIGGERS: { key: TriggerTag; label: string }[] = [
  { key: "sun_exposure", label: "暴晒" },
  { key: "humid_hot", label: "湿热闷热" },
  { key: "dry_windy", label: "干燥大风" },
  { key: "ac_room", label: "空调房久待" },
  { key: "long_mask", label: "长时间戴口罩" },
  { key: "travel_change", label: "换环境/出差" },
];

const LIFESTYLE_TRIGGERS: { key: TriggerTag; label: string }[] = [
  { key: "high_stress", label: "高压赶工" },
  { key: "heavy_sweat", label: "运动/出汗多" },
  { key: "short_sleep", label: "睡眠时间显著偏少" },
];

const ANCHORS = [
  { href: "#section-sleep", label: "睡眠" },
  { href: "#section-exercise", label: "运动" },
  { href: "#section-mood", label: "心情" },
  { href: "#section-diet", label: "饮食" },
  { href: "#section-water", label: "饮水量" },
  { href: "#section-optional", label: "按需补充" },
];

type MoodMode = "tags" | "unclear" | "declined";
type TriggerMode = "tags" | "noNotice" | "unclear";

interface ItemRow {
  id: string;
  type: string;
  minutes: string;
  intensity: ExerciseIntensity;
}

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `item-${Math.random().toString(36).slice(2)}`;
}

function newItem(): ItemRow {
  return { id: uid(), type: "", minutes: "", intensity: "easy" };
}

function prettyDay(date: string): string {
  const [, month, day] = date.split("-");
  return `${Number(month)} 月 ${Number(day)} 日`;
}

export function CheckinForm() {
  const router = useRouter();
  const { findRecord, saveRecord } = useCheckinSession();
  const today = useVisitToday();
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [pickedNight, setPickedNight] = useState<string | null>(null);
  const localDate = pickedDate ?? today ?? "";
  const night = pickedNight ?? (localDate ? addDays(localDate, -1) : "");
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [feeling, setFeeling] = useState<SleepFeeling | null>(null);
  const [status, setStatus] = useState<ExerciseStatus | null>(null);
  const [items, setItems] = useState<ItemRow[]>([]);
  const [moodMode, setMoodMode] = useState<MoodMode>("tags");
  const [tags, setTags] = useState<MoodTag[]>([]);
  const [dietMode, setDietMode] = useState<MoodMode>("tags");
  const [dietTags, setDietTags] = useState<DietTag[]>([]);
  const [dietNote, setDietNote] = useState("");
  const [waterIntake, setWaterIntake] = useState<WaterIntakeOption | null>(null);
  const [cycleOpen, setCycleOpen] = useState(false);
  const [cycle, setCycle] = useState<CycleStatus | null>(null);
  const [triggersOpen, setTriggersOpen] = useState(false);
  const [triggerMode, setTriggerMode] = useState<TriggerMode>("tags");
  const [triggerTags, setTriggerTags] = useState<TriggerTag[]>([]);
  const [triggerNote, setTriggerNote] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  function loadDate(next: string) {
    const record = findRecord(next);
    setPickedDate(next);
    setPickedNight(record?.sleep?.night ?? addDays(next, -1));
    setHours(record?.sleep ? String(record.sleep.hours) : "");
    setMinutes(record?.sleep ? String(record.sleep.minutes) : "");
    setFeeling(record?.sleep?.feeling ?? null);
    setStatus(record?.exercise?.status ?? null);
    setItems(
      record?.exercise?.status === "yes"
        ? record.exercise.items.map((item) => ({
            id: uid(),
            type: item.type,
            minutes: String(item.minutes),
            intensity: item.intensity,
          }))
        : [],
    );
    if (record?.mood?.unclear) setMoodMode("unclear");
    else if (record?.mood?.declined) setMoodMode("declined");
    else setMoodMode("tags");
    setTags(record?.mood?.unclear || record?.mood?.declined ? [] : (record?.mood?.tags ?? []));
    if (record?.diet?.unclear) setDietMode("unclear");
    else if (record?.diet?.declined) setDietMode("declined");
    else setDietMode("tags");
    setDietTags(
      record?.diet?.unclear || record?.diet?.declined ? [] : (record?.diet?.tags ?? []),
    );
    setDietNote(record?.diet?.note ?? "");
    setWaterIntake(record?.waterIntake ?? null);
    setCycle(record?.cycle ?? null);
    setCycleOpen(Boolean(record?.cycle));
    if (record?.triggers?.noNotice) setTriggerMode("noNotice");
    else if (record?.triggers?.unclear) setTriggerMode("unclear");
    else setTriggerMode("tags");
    setTriggerTags(
      record?.triggers?.noNotice || record?.triggers?.unclear
        ? []
        : (record?.triggers?.tags ?? []),
    );
    setTriggerNote(record?.triggers?.note ?? "");
    setTriggersOpen(Boolean(record?.triggers));
    setErrors([]);
  }

  const totalMinutes = items.reduce((sum, item) => sum + (Number(item.minutes) || 0), 0);

  function toggleTag(key: MoodTag) {
    if (moodMode !== "tags") {
      setMoodMode("tags");
      setTags([key]);
      return;
    }
    setTags((prev) => (prev.includes(key) ? prev.filter((tag) => tag !== key) : [...prev, key]));
  }

  function toggleMode(next: Exclude<MoodMode, "tags">) {
    if (moodMode === next) {
      setMoodMode("tags");
      return;
    }
    setMoodMode(next);
    setTags([]);
  }

  function toggleDietTag(key: DietTag) {
    if (dietMode !== "tags") {
      setDietMode("tags");
      setDietTags([key]);
      return;
    }
    setDietTags((prev) =>
      prev.includes(key) ? prev.filter((tag) => tag !== key) : [...prev, key],
    );
  }

  function toggleDietMode(next: Exclude<MoodMode, "tags">) {
    if (dietMode === next) {
      setDietMode("tags");
      return;
    }
    setDietMode(next);
    setDietTags([]);
  }

  function toggleTriggerTag(key: TriggerTag) {
    if (triggerMode !== "tags") {
      setTriggerMode("tags");
      setTriggerTags([key]);
      return;
    }
    setTriggerTags((prev) =>
      prev.includes(key) ? prev.filter((tag) => tag !== key) : [...prev, key],
    );
  }

  function toggleTriggerMode(next: Exclude<TriggerMode, "tags">) {
    if (triggerMode === next) {
      setTriggerMode("tags");
      return;
    }
    setTriggerMode(next);
    setTriggerTags([]);
  }

  function handleSubmit() {
    const trimmedDietNote = dietNote.trim();
    const trimmedTriggerNote = triggerNote.trim();
    const payload = {
      localDate,
      sleep:
        hours !== "" || minutes !== ""
          ? {
              night,
              hours: hours === "" ? 0 : Number(hours),
              minutes: minutes === "" ? 0 : Number(minutes),
              ...(feeling ? { feeling } : {}),
            }
          : null,
      exercise: status
        ? {
            status,
            items:
              status === "yes"
                ? items.map((item) => ({
                    type: item.type.trim(),
                    minutes: Number(item.minutes),
                    intensity: item.intensity,
                  }))
                : [],
          }
        : null,
      mood:
        moodMode === "unclear"
          ? { tags: [], unclear: true }
          : moodMode === "declined"
            ? { tags: [], declined: true }
            : tags.length > 0
              ? { tags }
              : null,
      diet:
        dietMode === "unclear"
          ? { tags: [], unclear: true, ...(trimmedDietNote ? { note: trimmedDietNote } : {}) }
          : dietMode === "declined"
            ? { tags: [], declined: true, ...(trimmedDietNote ? { note: trimmedDietNote } : {}) }
            : dietTags.length > 0 || trimmedDietNote
              ? { tags: dietTags, ...(trimmedDietNote ? { note: trimmedDietNote } : {}) }
              : null,
      waterIntake,
      cycle,
      triggers:
        triggerMode === "noNotice"
          ? {
              tags: [],
              noNotice: true,
              ...(trimmedTriggerNote ? { note: trimmedTriggerNote } : {}),
            }
          : triggerMode === "unclear"
            ? {
                tags: [],
                unclear: true,
                ...(trimmedTriggerNote ? { note: trimmedTriggerNote } : {}),
              }
            : triggerTags.length > 0 || trimmedTriggerNote
              ? {
                  tags: triggerTags,
                  ...(trimmedTriggerNote ? { note: trimmedTriggerNote } : {}),
                }
              : null,
    };

    const outcome = validateCheckinPayload(payload);
    if (!outcome.ok) {
      setErrors(outcome.errors.map((item) => item.message));
      return;
    }

    saveRecord(outcome.record);
    router.push("/trends?range=7");
  }

  const yesterday = today ? addDays(today, -1) : "";

  return (
    <>
      <a className="skip-link" href="#checkin-main">
        {labels.skip}
      </a>
      <SiteHeader
        activeNav="daily"
        rightLink={
          <Link
            href="/trends"
            className="inline-flex min-h-11 items-center text-sm font-bold text-primary hover:underline"
          >
            查看近期趋势 →
          </Link>
        }
        cta={
          <OpenPreviewButton className="rounded-lg px-5 py-2.5 text-sm">
            {labels.start}
          </OpenPreviewButton>
        }
      />
      <main id="checkin-main" tabIndex={-1} className="mx-auto w-full max-w-3xl px-6 py-10 lg:py-12">
        <p className="inline-flex items-center gap-2 rounded-full bg-mist px-3.5 py-1 text-xs font-medium text-primary">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
          日常生活 · 缺失不等于 0 · 无需连续打卡
        </p>
        <h1 className="mt-4 font-serif text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-bold text-ink">
          睡眠、运动与心情
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          先记下这一觉睡得怎么样、这天有没有动，再看看这天的感受。三块都可以只填一部分。
        </p>
        <p className="mt-4 rounded-xl border border-line bg-mist/70 px-4 py-3 text-sm font-medium leading-relaxed text-ink">
          记录只存在这次访问里。刷新或关闭页面后会消失，不会上传，也不会写成档案。留空表示没填，不会当成 0。
        </p>

        {/* Date Switcher Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-5 py-3.5 shadow-soft">
          <label className="flex items-center gap-3">
            <span className="text-sm font-bold text-ink">记录日期</span>
            <input
              className="min-h-10 rounded-lg border border-line bg-canvas px-3 text-sm font-medium text-ink"
              type="date"
              value={localDate}
              max={today || undefined}
              disabled={!today}
              aria-label="记录日期"
              onChange={(event) => {
                if (event.target.value) loadDate(event.target.value);
              }}
            />
          </label>
          {today ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => loadDate(today)}
                className={
                  localDate === today
                    ? "cursor-pointer rounded-full bg-primary px-3 py-1 text-xs font-bold text-surface"
                    : "cursor-pointer rounded-full bg-canvas px-3 py-1 text-xs text-muted ring-1 ring-line hover:text-ink"
                }
              >
                今天
              </button>
              <button
                type="button"
                onClick={() => loadDate(yesterday)}
                className={
                  localDate === yesterday
                    ? "cursor-pointer rounded-full bg-primary px-3 py-1 text-xs font-bold text-surface"
                    : "cursor-pointer rounded-full bg-canvas px-3 py-1 text-xs text-muted ring-1 ring-line hover:text-ink"
                }
              >
                昨天
              </button>
            </div>
          ) : null}
          <nav aria-label="记录区块快捷跳转" className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
            {ANCHORS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-xs text-muted ring-1 ring-line transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span aria-hidden="true" className="size-1 rounded-full bg-primary/60" />
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Card 1: Sleep */}
        <section id="section-sleep" className="mt-6 rounded-xl border border-line bg-surface p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-ink">1. 睡眠（可留空）</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted">归属 {prettyDay(night)} 夜晚</span>
              <span className="rounded-full bg-mist px-3 py-0.5 text-xs font-medium text-primary">
                {hours !== "" || minutes !== ""
                  ? `已记 ${hours === "" ? 0 : hours} 小时 ${minutes === "" ? 0 : minutes} 分钟`
                  : "可留空"}
              </span>
            </div>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            这一觉是 {prettyDay(night)} 晚上睡的。只算实际睡着的时间，两个都留空表示这天没有记睡眠。
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <label className="flex items-center gap-2">
              <span className="sr-only">睡眠小时</span>
              <input
                className="min-h-11 w-24 rounded-lg border border-line bg-canvas px-3 text-center text-base font-bold text-ink"
                type="number"
                inputMode="numeric"
                min={0}
                max={24}
                placeholder="小时"
                value={hours}
                aria-label="睡眠小时"
                onChange={(event) => setHours(event.target.value)}
              />
              <span className="text-sm text-muted">小时</span>
            </label>
            <label className="flex items-center gap-2">
              <span className="sr-only">睡眠分钟</span>
              <input
                className="min-h-11 w-24 rounded-lg border border-line bg-canvas px-3 text-center text-base font-bold text-ink"
                type="number"
                inputMode="numeric"
                min={0}
                max={59}
                placeholder="分钟"
                value={minutes}
                aria-label="睡眠分钟"
                onChange={(event) => setMinutes(event.target.value)}
              />
              <span className="text-sm text-muted">分钟</span>
            </label>
          </div>
          <p className="mt-5 text-sm font-bold text-ink">醒来时的感受（选填）</p>
          <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="醒来时的感受">
            {FEELINGS.map((option) => (
              <button
                key={option.key}
                type="button"
                className={feeling === option.key ? chipOn : chip}
                aria-pressed={feeling === option.key}
                onClick={() => setFeeling((prev) => (prev === option.key ? null : option.key))}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        {/* Card 2: Exercise */}
        <section id="section-exercise" className="mt-6 rounded-xl border border-line bg-surface p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-ink">2. 运动（可留空）</h2>
            <span className="rounded-full bg-mist px-3 py-0.5 text-xs font-medium text-primary">
              {status === "yes" && totalMinutes > 0
                ? `已记 ${totalMinutes} 分钟`
                : status === "no"
                  ? "没有运动"
                  : status === "unclear"
                    ? "记不清"
                    : "未填不等于 0"}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="当天是否运动">
            {EXERCISE_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={status === option.key}
                className={status === option.key ? chipOn : chip}
                onClick={() => {
                  setStatus(option.key);
                  if (option.key === "yes" && items.length === 0) setItems([newItem()]);
                  if (option.key !== "yes") setItems([]);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            没有运动请选「没有运动」。留空表示没填，不会当成 0 分钟。记不清单独算，不进对照。
          </p>
          {status === "yes" ? (
            <div className="mt-4 grid gap-3 rounded-xl border border-line bg-canvas p-4">
              {items.map((item, index) => (
                <div key={item.id} className="flex flex-wrap items-center gap-2">
                  <input
                    className="min-h-11 min-w-36 flex-1 rounded-lg border border-line bg-surface px-3 text-sm text-ink"
                    placeholder={index === 0 ? "如：快走" : "再记一次"}
                    value={item.type}
                    aria-label="运动名称"
                    onChange={(event) =>
                      setItems((prev) =>
                        prev.map((entry) =>
                          entry.id === item.id ? { ...entry, type: event.target.value } : entry,
                        ),
                      )
                    }
                  />
                  <input
                    className="min-h-11 w-24 rounded-lg border border-line bg-surface px-3 text-center text-sm text-ink"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={600}
                    placeholder="分钟"
                    value={item.minutes}
                    aria-label="分钟数"
                    onChange={(event) =>
                      setItems((prev) =>
                        prev.map((entry) =>
                          entry.id === item.id ? { ...entry, minutes: event.target.value } : entry,
                        ),
                      )
                    }
                  />
                  <select
                    className="min-h-11 rounded-lg border border-line bg-surface px-3 text-sm text-ink"
                    value={item.intensity}
                    aria-label="强度"
                    onChange={(event) =>
                      setItems((prev) =>
                        prev.map((entry) =>
                          entry.id === item.id
                            ? { ...entry, intensity: event.target.value as ExerciseIntensity }
                            : entry,
                        ),
                      )
                    }
                  >
                    {INTENSITIES.map((option) => (
                      <option key={option.key} value={option.key}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className={`${quietLinkClass} min-h-11 px-3 text-xs`}
                    aria-label="删除这条运动"
                    onClick={() => setItems((prev) => prev.filter((entry) => entry.id !== item.id))}
                  >
                    删除
                  </button>
                </div>
              ))}
              {items.length < 12 ? (
                <button
                  type="button"
                  className="inline-flex w-fit cursor-pointer items-center text-xs font-bold text-primary hover:underline"
                  onClick={() => setItems((prev) => [...prev, newItem()])}
                >
                  + 添加一次运动
                </button>
              ) : null}
            </div>
          ) : null}
        </section>

        {/* Card 3: Mood */}
        <section id="section-mood" className="mt-6 rounded-xl border border-line bg-surface p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-ink">3. 心情</h2>
            <span className="rounded-full bg-mist px-3 py-0.5 text-xs font-medium text-primary">
              {moodMode === "unclear"
                ? "说不清"
                : moodMode === "declined"
                  ? "暂不回答"
                  : tags.length > 0
                    ? `已选 ${tags.length} 项`
                    : "可留空"}
            </span>
          </div>
          <p className="mt-2 font-bold text-ink">这天你有哪些感受？</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            可多选，也可以一个都不选。这不是心理测评，也不会给心情排好坏。
          </p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="心情标签">
            {MOODS.map((option) => {
              const selected = moodMode === "tags" && tags.includes(option.key);
              return (
                <button
                  key={option.key}
                  type="button"
                  className={selected ? chipOn : chip}
                  aria-pressed={selected}
                  onClick={() => toggleTag(option.key)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <p className="text-xs text-muted">
              或者选择独立低负担状态（「说不清」和「暂不回答」与上面互斥，也不能同时选）：
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="心情回答方式">
              <button
                type="button"
                className={moodMode === "unclear" ? chipOn : chip}
                aria-pressed={moodMode === "unclear"}
                onClick={() => toggleMode("unclear")}
              >
                说不清
              </button>
              <button
                type="button"
                className={moodMode === "declined" ? chipOn : chip}
                aria-pressed={moodMode === "declined"}
                onClick={() => toggleMode("declined")}
              >
                暂不回答
              </button>
            </div>
          </div>
        </section>

        {/* Card 4: Diet */}
        <section id="section-diet" className="mt-6 rounded-xl border border-line bg-surface p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-ink">4. 饮食</h2>
            <span className="rounded-full bg-mist px-3 py-0.5 text-xs font-medium text-primary">
              {dietMode === "unclear"
                ? "说不清"
                : dietMode === "declined"
                  ? "暂不回答"
                  : dietTags.length > 0
                    ? `已选 ${dietTags.length} 项`
                    : "可留空"}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            可只记大概，不算卡路里，也不评判好坏。
          </p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="饮食标签">
            {DIET_OPTIONS.map((option) => {
              const selected = dietMode === "tags" && dietTags.includes(option.key);
              return (
                <button
                  key={option.key}
                  type="button"
                  className={selected ? chipOn : chip}
                  aria-pressed={selected}
                  onClick={() => toggleDietTag(option.key)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="饮食回答方式">
              <button
                type="button"
                className={dietMode === "unclear" ? chipOn : chip}
                aria-pressed={dietMode === "unclear"}
                onClick={() => toggleDietMode("unclear")}
              >
                说不清
              </button>
              <button
                type="button"
                className={dietMode === "declined" ? chipOn : chip}
                aria-pressed={dietMode === "declined"}
                onClick={() => toggleDietMode("declined")}
              >
                暂不回答
              </button>
            </div>
            <label className="mt-4 block">
              <span className="text-xs font-medium text-muted">饮食备注（选填）</span>
              <input
                type="text"
                className="mt-1.5 min-h-11 w-full rounded-lg border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-muted/70"
                placeholder="例：下午喝了一杯奶茶，晚上聚餐偏辣"
                value={dietNote}
                maxLength={200}
                onChange={(event) => setDietNote(event.target.value)}
              />
            </label>
          </div>
        </section>

        {/* Card 5: Water Intake */}
        <section id="section-water" className="mt-6 rounded-xl border border-line bg-surface p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-ink">5. 饮水量</h2>
            <span className="rounded-full bg-mist px-3 py-0.5 text-xs font-medium text-primary">
              {waterIntake
                ? (WATER_OPTIONS.find((item) => item.key === waterIntake)?.label ?? "已选")
                : "可留空"}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            大约 250ml 为 1 杯，按大概习惯估算即可。留空表示没记，不会算成没喝水。
          </p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="饮水量选项">
            {WATER_OPTIONS.map((option) => {
              const selected = waterIntake === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  className={selected ? chipOn : chip}
                  aria-pressed={selected}
                  onClick={() => setWaterIntake((prev) => (prev === option.key ? null : option.key))}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 6: Optional Supplements */}
        <section id="section-optional" className="mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-lg font-bold text-ink">按需补充</h2>
            <span className="text-xs text-muted">默认收起 · 需要时点开即可</span>
          </div>

          {/* 生理周期 */}
          <div className="mt-3 rounded-xl border border-line bg-surface p-5 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-base font-bold text-ink">生理周期</h3>
                <p className="text-xs text-muted">生理期/经期相关变化（不适用或不想记可跳过）</p>
              </div>
              <button
                type="button"
                className="min-h-9 cursor-pointer rounded-lg border border-line bg-canvas px-3 text-xs font-medium text-ink hover:border-primary/40"
                aria-expanded={cycleOpen}
                onClick={() => setCycleOpen((prev) => !prev)}
              >
                {cycleOpen ? "收起" : "展开"}
              </button>
            </div>
            {cycleOpen ? (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4" role="group" aria-label="生理周期状态">
                {CYCLE_OPTIONS.map((option) => {
                  const selected = cycle === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      className={selected ? chipOn : chip}
                      aria-pressed={selected}
                      onClick={() => setCycle((prev) => (prev === option.key ? null : option.key))}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* 环境与生活触发事件 */}
          <div className="mt-3 rounded-xl border border-line bg-surface p-5 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-base font-bold text-ink">环境与生活触发事件</h3>
                {triggerTags.length > 0 ? (
                  <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-primary">
                    已选 {triggerTags.length} 项
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                className="min-h-9 cursor-pointer rounded-lg border border-line bg-canvas px-3 text-xs font-medium text-ink hover:border-primary/40"
                aria-expanded={triggersOpen}
                onClick={() => setTriggersOpen((prev) => !prev)}
              >
                {triggersOpen ? "收起" : "展开"}
              </button>
            </div>
            {triggersOpen ? (
              <div className="mt-4 space-y-4 border-t border-line pt-4">
                <p className="text-xs text-muted">
                  只核对今天发生了什么，不评价，也不会据此做医疗推断。
                </p>
                <div>
                  <p className="text-xs font-bold text-muted">环境与换季</p>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="环境与换季触发事件">
                    {ENV_TRIGGERS.map((option) => {
                      const selected =
                        triggerMode === "tags" && triggerTags.includes(option.key);
                      return (
                        <button
                          key={option.key}
                          type="button"
                          className={selected ? chipOn : chip}
                          aria-pressed={selected}
                          onClick={() => toggleTriggerTag(option.key)}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-muted">生活节奏</p>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="生活节奏触发事件">
                    {LIFESTYLE_TRIGGERS.map((option) => {
                      const selected =
                        triggerMode === "tags" && triggerTags.includes(option.key);
                      return (
                        <button
                          key={option.key}
                          type="button"
                          className={selected ? chipOn : chip}
                          aria-pressed={selected}
                          onClick={() => toggleTriggerTag(option.key)}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-line pt-3" role="group" aria-label="触发事件回答方式">
                  <button
                    type="button"
                    className={triggerMode === "noNotice" ? chipOn : chip}
                    aria-pressed={triggerMode === "noNotice"}
                    onClick={() => toggleTriggerMode("noNotice")}
                  >
                    没注意相关诱因
                  </button>
                  <button
                    type="button"
                    className={triggerMode === "unclear" ? chipOn : chip}
                    aria-pressed={triggerMode === "unclear"}
                    onClick={() => toggleTriggerMode("unclear")}
                  >
                    说不清
                  </button>
                </div>
                <label className="block">
                  <span className="text-xs font-medium text-muted">补充备注（选填）</span>
                  <input
                    type="text"
                    className="mt-1.5 min-h-11 w-full rounded-lg border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-muted/70"
                    placeholder="例：户外暴晒两小时、换了新枕套"
                    value={triggerNote}
                    maxLength={200}
                    onChange={(event) => setTriggerNote(event.target.value)}
                  />
                </label>
              </div>
            ) : null}
          </div>
        </section>

        {errors.length > 0 ? (
          <div
            className="mt-6 rounded-xl border border-accent/40 bg-accent-soft px-4 py-3 text-sm font-medium text-accent"
            role="alert"
          >
            {errors.map((message) => (
              <p key={message}>{message}</p>
            ))}
          </div>
        ) : null}

        {/* Bottom Action Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5 shadow-soft">
          <Link href="/trends" className={`${quietLinkClass} text-sm`}>
            查看近期趋势
          </Link>
          <button
            type="button"
            className={`${primaryButtonClass} rounded-lg px-6 py-2.5 text-sm shadow-soft`}
            onClick={handleSubmit}
          >
            记在这次访问里并查看趋势
          </button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          同一天再记会覆盖这次访问里的上一条。记录不是诊断。
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
