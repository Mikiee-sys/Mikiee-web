"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCheckinSession } from "../../shared/components/checkin-session";
import { useVisitToday } from "../../shared/components/visit-clock";
import { addDays } from "../../shared/lib/date";
import { validateCheckinPayload } from "../lib/validation";
import type {
  CyclePhase,
  CycleSymptom,
  DietTag,
  ExerciseIntensity,
  ExerciseStatus,
  HydrationLevel,
  MoodTag,
  SleepFeeling,
  TriggerTag,
} from "../../shared/lib/types";
import {
  altChipActiveClass,
  altChipClass,
  checkinCardClass,
  chipActiveClass,
  chipClass,
  helperTextClass,
  inputClass,
  statusBadgeFilledClass,
  statusBadgeIdleClass,
} from "./checkin-styles";
import { DietSection, HydrationSection, type DietMode } from "./diet-hydration-sections";
import {
  CycleSection,
  TriggersSection,
  type TriggerMode,
} from "./optional-checkin-sections";
import { BetaFeedbackButton } from "@/modules/feedback";
import { labels, primaryButtonClass, quietLinkClass } from "@/shared/content/ui";

const FEELINGS: { key: SleepFeeling; label: string; isAlt?: boolean }[] = [
  { key: "rested", label: "有精神" },
  { key: "neutral", label: "一般" },
  { key: "tired", label: "仍疲惫" },
  { key: "unclear", label: "说不清", isAlt: true },
];

const EXERCISE_OPTIONS: { key: ExerciseStatus; label: string; isAlt?: boolean }[] = [
  { key: "yes", label: "有运动" },
  { key: "no", label: "没有运动" },
  { key: "unclear", label: "记不清", isAlt: true },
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

type MoodMode = "tags" | "unclear" | "declined";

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
  const [dietMode, setDietMode] = useState<DietMode>("tags");
  const [dietTags, setDietTags] = useState<DietTag[]>([]);
  const [dietNote, setDietNote] = useState("");
  const [hydrationLevel, setHydrationLevel] = useState<HydrationLevel | null>(null);
  const [cycleOpen, setCycleOpen] = useState(false);
  const [cyclePhase, setCyclePhase] = useState<CyclePhase | null>(null);
  const [cycleSymptoms, setCycleSymptoms] = useState<CycleSymptom[]>([]);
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

    if (record?.diet?.usual) setDietMode("usual");
    else if (record?.diet?.unclear) setDietMode("unclear");
    else if (record?.diet?.declined) setDietMode("declined");
    else setDietMode("tags");
    const dietExclusive =
      record?.diet?.usual || record?.diet?.unclear || record?.diet?.declined;
    setDietTags(dietExclusive ? [] : (record?.diet?.tags ?? []));
    setDietNote(dietExclusive ? "" : (record?.diet?.note ?? ""));

    setHydrationLevel(record?.hydration?.level ?? null);

    setCyclePhase(record?.cycle?.phase ?? null);
    setCycleSymptoms(record?.cycle?.symptoms ?? []);
    setCycleOpen(Boolean(record?.cycle));

    if (record?.triggers?.none) setTriggerMode("none");
    else if (record?.triggers?.unclear) setTriggerMode("unclear");
    else setTriggerMode("tags");
    setTriggerTags(
      record?.triggers?.none || record?.triggers?.unclear ? [] : (record?.triggers?.tags ?? []),
    );
    setTriggerNote(
      record?.triggers?.none || record?.triggers?.unclear ? "" : (record?.triggers?.note ?? ""),
    );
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

  function toggleDietMode(next: Exclude<DietMode, "tags">) {
    if (dietMode === next) {
      setDietMode("tags");
      return;
    }
    setDietMode(next);
    setDietTags([]);
    setDietNote("");
  }

  function changeDietNote(next: string) {
    if (dietMode !== "tags" && next.length > 0) setDietMode("tags");
    setDietNote(next);
  }

  function selectCyclePhase(next: CyclePhase | null) {
    setCyclePhase(next);
    if (next == null || next === "unclear" || next === "declined") {
      setCycleSymptoms([]);
    }
  }

  function toggleCycleSymptom(key: CycleSymptom) {
    setCycleSymptoms((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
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
    setTriggerNote("");
  }

  function changeTriggerNote(next: string) {
    if (triggerMode !== "tags" && next.length > 0) setTriggerMode("tags");
    setTriggerNote(next);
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
        dietMode === "usual"
          ? { tags: [], usual: true }
          : dietMode === "unclear"
            ? { tags: [], unclear: true }
            : dietMode === "declined"
              ? { tags: [], declined: true }
              : dietTags.length > 0 || trimmedDietNote.length > 0
                ? {
                    tags: dietTags,
                    ...(trimmedDietNote.length > 0 ? { note: trimmedDietNote } : {}),
                  }
                : null,
      hydration: hydrationLevel ? { level: hydrationLevel } : null,
      cycle: cyclePhase
        ? {
            phase: cyclePhase,
            symptoms:
              cyclePhase === "unclear" || cyclePhase === "declined" ? [] : cycleSymptoms,
          }
        : null,
      triggers:
        triggerMode === "none"
          ? { tags: [], none: true }
          : triggerMode === "unclear"
            ? { tags: [], unclear: true }
            : triggerTags.length > 0 || trimmedTriggerNote.length > 0
              ? {
                  tags: triggerTags,
                  ...(trimmedTriggerNote.length > 0 ? { note: trimmedTriggerNote } : {}),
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

  const sleepFilled = hours !== "" || minutes !== "";
  const exerciseFilled = status !== null;
  const moodFilled = moodMode !== "tags" || tags.length > 0;
  const dietFilled = dietMode !== "tags" || dietTags.length > 0 || dietNote.trim().length > 0;
  const hydrationFilled = hydrationLevel !== null;
  const cycleFilled = cyclePhase !== null;
  const triggersFilled =
    triggerMode !== "tags" || triggerTags.length > 0 || triggerNote.trim().length > 0;

  const filledNames = [
    sleepFilled ? "睡眠" : null,
    exerciseFilled ? "运动" : null,
    moodFilled ? "心情" : null,
    dietFilled ? "饮食" : null,
    hydrationFilled ? "饮水量" : null,
    cycleFilled ? "生理周期" : null,
    triggersFilled ? "环境触发事件" : null,
  ].filter((name): name is string => name !== null);

  const navItems = [
    { href: "#sec-sleep", label: "睡眠", filled: sleepFilled },
    { href: "#sec-exercise", label: "运动", filled: exerciseFilled },
    { href: "#sec-mood", label: "心情", filled: moodFilled },
    { href: "#sec-diet", label: "饮食", filled: dietFilled },
    { href: "#sec-hydration", label: "饮水量", filled: hydrationFilled },
    { href: "#sec-optional", label: "按需补充", filled: cycleFilled || triggersFilled },
  ];

  const sleepBadge = sleepFilled
    ? `${hours || 0} 小时 ${minutes || 0} 分钟`
    : "可留空";
  const exerciseBadge =
    status === "yes"
      ? totalMinutes > 0
        ? `合计 ${totalMinutes} 分钟`
        : "已选有运动"
      : status === "no"
        ? "没有运动"
        : status === "unclear"
          ? "记不清"
          : "可留空";
  const moodBadge =
    moodMode === "unclear"
      ? "说不清"
      : moodMode === "declined"
        ? "暂不回答"
        : tags.length > 0
          ? `已选 ${tags.length} 项`
          : "可留空";

  return (
    <>
      <a className="skip-link" href="#checkin-main">
        {labels.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-cream/80 shadow-soft backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 font-bold text-ink">
            <span aria-hidden="true" className="size-2 rounded-full bg-purple" />
            <span aria-hidden="true" className="size-2 rounded-full bg-yellow" />
            <span>返回首页</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/trends"
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-purple hover:bg-chip"
            >
              查看趋势
            </Link>
            <BetaFeedbackButton />
          </div>
        </div>
      </header>
      <main id="checkin-main" tabIndex={-1} className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-sand px-3.5 py-1 text-xs font-medium text-purple shadow-soft">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-yellow" />
            日常生活 · 按自己的节奏记录
          </p>
          <h1 className="mt-4 text-[clamp(1.75rem,4vw,2.65rem)] leading-tight tracking-tight">
            日常生活记录
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            记下睡眠、运动、心情、饮食与饮水，需要时也可以展开补充生理周期或环境变化。每一项都可以留空。
          </p>
          <p className="mt-4 rounded-xl border border-line bg-chip/70 px-4 py-3 text-sm leading-relaxed text-ink">
            <span className="font-bold text-purple">隐私说明：</span>
            记录仅保存在本机浏览器中，不上传服务器。留空表示没填，不会当成 0。
          </p>
        </div>

        <section
          aria-label="日期与区块定位"
          className="mt-6 rounded-2xl border border-line bg-paper p-4 shadow-soft sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-bold text-ink">记录日期</span>
              <input
                className={inputClass}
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
            <nav aria-label="记录区块导航" className="flex flex-wrap gap-1.5">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                    item.filled
                      ? "border-purple/30 bg-chip text-purple"
                      : "border-line bg-cream/60 text-muted hover:text-ink"
                  }`}
                >
                  {item.filled ? (
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-purple" />
                  ) : null}
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </section>

        <div className="mt-6 grid gap-5">
          <section id="sec-sleep" className={checkinCardClass}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl leading-snug">睡眠</h2>
                <p className={`mt-1.5 ${helperTextClass}`}>
                  这一觉是 {prettyDay(night)} 晚上睡的。只算实际睡着的时间。
                </p>
              </div>
              <span className={sleepFilled ? statusBadgeFilledClass : statusBadgeIdleClass}>
                {sleepBadge}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2">
                <span className="sr-only">睡眠小时</span>
                <input
                  className={`w-24 ${inputClass}`}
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
              <label className="inline-flex items-center gap-2">
                <span className="sr-only">睡眠分钟</span>
                <input
                  className={`w-24 ${inputClass}`}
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
            <p className={`mt-2 ${helperTextClass}`}>两个都留空，就表示这天没有记睡眠。</p>

            <div className="mt-4 border-t border-line/70 pt-4">
              <p className="text-sm font-bold text-ink">醒来时的感受（选填）</p>
              <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="醒来时的感受">
                {FEELINGS.map((option) => {
                  const pressed = feeling === option.key;
                  const styleClass = option.isAlt
                    ? pressed
                      ? altChipActiveClass
                      : altChipClass
                    : pressed
                      ? chipActiveClass
                      : chipClass;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      className={styleClass}
                      aria-pressed={pressed}
                      onClick={() =>
                        setFeeling((prev) => (prev === option.key ? null : option.key))
                      }
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <section id="sec-exercise" className={checkinCardClass}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl leading-snug">运动</h2>
                <p className={`mt-1.5 ${helperTextClass}`}>
                  没有运动请选「没有运动」。留空表示没填，不会当成 0 分钟。记不清单独算，不进对照。
                </p>
              </div>
              <span className={exerciseFilled ? statusBadgeFilledClass : statusBadgeIdleClass}>
                {exerciseBadge}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="当天是否运动">
              {EXERCISE_OPTIONS.map((option) => {
                const checked = status === option.key;
                const styleClass = option.isAlt
                  ? checked
                    ? altChipActiveClass
                    : altChipClass
                  : checked
                    ? chipActiveClass
                    : chipClass;
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    className={styleClass}
                    onClick={() => {
                      setStatus(option.key);
                      if (option.key === "yes" && items.length === 0) setItems([newItem()]);
                      if (option.key !== "yes") setItems([]);
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {status === "yes" ? (
              <div className="mt-4 grid gap-3 rounded-xl bg-cream/80 p-4">
                {items.map((item, index) => (
                  <div key={item.id} className="flex flex-wrap items-center gap-2">
                    <input
                      className={`min-w-36 flex-1 bg-paper ${inputClass}`}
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
                      className={`w-24 bg-paper ${inputClass}`}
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
                            entry.id === item.id
                              ? { ...entry, minutes: event.target.value }
                              : entry,
                          ),
                        )
                      }
                    />
                    <select
                      className={`bg-paper ${inputClass}`}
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
                      className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-line bg-paper px-3 text-sm font-medium text-muted transition-colors hover:border-purple/40 hover:text-ink"
                      aria-label="删除这条运动"
                      onClick={() => setItems((prev) => prev.filter((entry) => entry.id !== item.id))}
                    >
                      删除
                    </button>
                  </div>
                ))}
                {items.length < 12 ? (
                  <div>
                    <button
                      type="button"
                      className={`${quietLinkClass} min-h-10 rounded-xl px-4 text-sm`}
                      onClick={() => setItems((prev) => [...prev, newItem()])}
                    >
                      + 添加一次运动
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          <section id="sec-mood" className={checkinCardClass}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl leading-snug">心情</h2>
                <p className="mt-1.5 text-sm font-bold text-ink">这天你有哪些感受？</p>
                <p className={`mt-1 ${helperTextClass}`}>
                  可多选，也可以一个都不选。这不是心理测评，也不会给心情排好坏。
                </p>
              </div>
              <span className={moodFilled ? statusBadgeFilledClass : statusBadgeIdleClass}>
                {moodBadge}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="心情标签">
              {MOODS.map((option) => {
                const selected = moodMode === "tags" && tags.includes(option.key);
                return (
                  <button
                    key={option.key}
                    type="button"
                    className={selected ? chipActiveClass : chipClass}
                    aria-pressed={selected}
                    onClick={() => toggleTag(option.key)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 border-t border-line/70 pt-3">
              <div className="flex flex-wrap gap-2" role="group" aria-label="心情回答方式">
                <button
                  type="button"
                  className={moodMode === "unclear" ? altChipActiveClass : altChipClass}
                  aria-pressed={moodMode === "unclear"}
                  onClick={() => toggleMode("unclear")}
                >
                  说不清
                </button>
                <button
                  type="button"
                  className={moodMode === "declined" ? altChipActiveClass : altChipClass}
                  aria-pressed={moodMode === "declined"}
                  onClick={() => toggleMode("declined")}
                >
                  暂不回答
                </button>
              </div>
              <p className={`mt-2 ${helperTextClass}`}>
                「说不清」和「暂不回答」与上面的具体感受互斥，两个也不能同时选。
              </p>
            </div>
          </section>

          <DietSection
            mode={dietMode}
            tags={dietTags}
            note={dietNote}
            onToggleTag={toggleDietTag}
            onToggleMode={toggleDietMode}
            onChangeNote={changeDietNote}
          />

          <HydrationSection level={hydrationLevel} onSelect={setHydrationLevel} />
        </div>

        <div id="sec-optional" className="mt-10 scroll-mt-28">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
            <h2 className="text-lg font-bold text-ink">按需补充</h2>
            <p className="text-sm text-muted">默认折叠，不填也完全没关系</p>
          </div>
          <div className="mt-3 grid gap-4">
            <CycleSection
              open={cycleOpen}
              onToggleOpen={() => setCycleOpen((prev) => !prev)}
              phase={cyclePhase}
              symptoms={cycleSymptoms}
              onSelectPhase={selectCyclePhase}
              onToggleSymptom={toggleCycleSymptom}
            />

            <TriggersSection
              open={triggersOpen}
              onToggleOpen={() => setTriggersOpen((prev) => !prev)}
              mode={triggerMode}
              tags={triggerTags}
              note={triggerNote}
              onToggleTag={toggleTriggerTag}
              onToggleMode={toggleTriggerMode}
              onChangeNote={changeTriggerNote}
            />
          </div>
        </div>

        {errors.length > 0 ? (
          <div
            className="mt-6 rounded-xl border border-yellow bg-accent-soft px-4 py-3 text-sm text-ink"
            role="alert"
          >
            {errors.map((message) => (
              <p key={message}>{message}</p>
            ))}
          </div>
        ) : null}

        <section className="mt-8 rounded-2xl border border-line bg-paper p-5 shadow-card sm:p-6">
          <p className="text-sm leading-relaxed text-muted">
            {filledNames.length > 0
              ? `本次已填：${filledNames.join("、")}`
              : "目前各项留空，随时可以只记其中一两项。"}
          </p>
          <button
            type="button"
            className={`${primaryButtonClass} mt-4 w-full rounded-xl sm:w-auto`}
            onClick={handleSubmit}
          >
            记在这次访问里并查看趋势
          </button>
          <p className={`mt-3 ${helperTextClass}`}>
            同一天再记会覆盖这次访问里的上一条。记录不是诊断。
          </p>
        </section>
      </main>
    </>
  );
}
