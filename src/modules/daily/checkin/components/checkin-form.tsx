"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCheckinSession } from "../../shared/components/checkin-session";
import { useVisitToday } from "../../shared/components/visit-clock";
import { addDays } from "../../shared/lib/date";
import { validateCheckinPayload } from "../lib/validation";
import type {
  ExerciseIntensity,
  ExerciseStatus,
  MoodTag,
  SleepFeeling,
} from "../../shared/lib/types";
import { OpticalBackLink } from "@/shared/components/optical-back-link";
import {
  labels,
  primaryButtonClass,
  quietLinkClass,
  trackOpticalGlare,
} from "@/shared/content/ui";

const chip =
  "optical-glass-btn inline-flex min-h-10 cursor-pointer items-center px-3.5 text-[0.9375rem] font-medium text-ink-muted hover:text-ink";
const chipOn =
  "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-primary/25 bg-mist px-3.5 text-[0.9375rem] font-medium text-primary ring-1 ring-primary/15 shadow-[0_1px_3px_rgba(0,113,227,0.08)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.96]";

const cardClass =
  "rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6";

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
  const [selectedDate, setSelectedDate] = useState("");
  const localDate = selectedDate || today;
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [feeling, setFeeling] = useState<SleepFeeling | null>(null);
  const [status, setStatus] = useState<ExerciseStatus | null>(null);
  const [items, setItems] = useState<ItemRow[]>([]);
  const [moodMode, setMoodMode] = useState<MoodMode>("tags");
  const [tags, setTags] = useState<MoodTag[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  function loadDate(nextDate: string) {
    setSelectedDate(nextDate);
    setErrors([]);
    const existing = findRecord(nextDate);
    if (!existing) {
      setHours("");
      setMinutes("");
      setFeeling(null);
      setStatus(null);
      setItems([]);
      setMoodMode("tags");
      setTags([]);
      return;
    }
    setHours(existing.sleep ? String(existing.sleep.hours) : "");
    setMinutes(existing.sleep ? String(existing.sleep.minutes) : "");
    setFeeling(existing.sleep?.feeling ?? null);
    setStatus(existing.exercise?.status ?? null);
    setItems(
      existing.exercise?.items.map((item) => ({
        id: uid(),
        type: item.type,
        minutes: String(item.minutes),
        intensity: item.intensity,
      })) ?? [],
    );
    if (!existing.mood) {
      setMoodMode("tags");
      setTags([]);
    } else if (existing.mood.unclear) {
      setMoodMode("unclear");
      setTags([]);
    } else if (existing.mood.declined) {
      setMoodMode("declined");
      setTags([]);
    } else {
      setMoodMode("tags");
      setTags(existing.mood.tags);
    }
  }

  function toggleTag(tag: MoodTag) {
    setMoodMode("tags");
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }

  function toggleMode(mode: "unclear" | "declined") {
    setTags([]);
    setMoodMode((prev) => (prev === mode ? "tags" : mode));
  }

  const night = localDate ? addDays(localDate, -1) : "";
  const yesterday = today ? addDays(today, -1) : "";
  const totalMinutes = items.reduce(
    (sum, item) => sum + (Number.parseInt(item.minutes, 10) || 0),
    0,
  );

  function handleSubmit() {
    if (!localDate) return;
    const hasSleepDuration = hours.trim() !== "" || minutes.trim() !== "";
    const sleepPayload = hasSleepDuration
      ? {
          night,
          hours: hours.trim() === "" ? "0" : hours,
          minutes: minutes.trim() === "" ? "0" : minutes,
          ...(feeling ? { feeling } : {}),
        }
      : null;

    const exercisePayload = status ? { status, items } : null;

    const moodPayload =
      moodMode === "unclear"
        ? { tags: [], unclear: true }
        : moodMode === "declined"
          ? { tags: [], declined: true }
          : tags.length > 0
            ? { tags }
            : null;

    const outcome = validateCheckinPayload({
      localDate,
      sleep: sleepPayload,
      exercise: exercisePayload,
      mood: moodPayload,
    });
    if (!outcome.ok) {
      setErrors(outcome.errors.map((err) => err.message));
      return;
    }
    setErrors([]);
    saveRecord(outcome.record);
    router.push("/trends?range=7");
  }

  return (
    <>
      <a className="skip-link" href="#checkin-main">
        {labels.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-canvas/75 backdrop-blur-2xl backdrop-saturate-180 shadow-[inset_0_-1px_0_rgba(255,255,255,0.6)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
          <OpticalBackLink href="/" label="返回首页" />
          <Link
            href="/trends"
            onPointerMove={trackOpticalGlare}
            className="optical-glass-btn inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 text-[0.875rem] font-medium text-primary"
          >
            <span>趋势</span>
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </Link>
        </div>
      </header>

      <main
        id="checkin-main"
        tabIndex={-1}
        className="apple-enter mx-auto w-full max-w-4xl px-5 py-9 sm:px-8"
      >
        <h1 className="font-sans text-[clamp(1.75rem,3.6vw,2.5rem)] font-semibold leading-tight tracking-[-0.025em] text-ink">
          睡眠、运动与心情
        </h1>
        <p className="mt-2.5 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-muted">
          先记下这一觉睡得怎么样、这天有没有动，再看看这天的感受。三块都可以只填一部分。
        </p>
        <div className="mt-4 flex max-w-2xl items-center gap-2.5 rounded-2xl border border-white/80 bg-white/65 px-4 py-3 text-[0.875rem] leading-relaxed text-ink ring-1 ring-black/[0.05] backdrop-blur-xl shadow-[0_1px_4px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.85)]">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
          <p className="font-medium">
            记录只存在这次访问里。刷新或关闭页面后会消失，不会上传，也不会写成档案。留空表示没填，不会当成 0。
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:px-5">
          <label className="flex items-center gap-3">
            <span className="text-[0.9375rem] font-medium text-ink">记录日期</span>
            <input
              className="min-h-10 rounded-full border border-black/[0.08] bg-black/[0.03] px-3.5 text-[0.875rem] font-medium tabular-nums text-ink transition-colors focus:border-primary/40 focus:bg-surface"
              type="date"
              value={localDate ?? ""}
              max={today || undefined}
              disabled={!today}
              aria-label="记录日期"
              onChange={(event) => {
                if (event.target.value) loadDate(event.target.value);
              }}
            />
          </label>

          {today ? (
            <div className="inline-flex items-center gap-1 rounded-full bg-black/[0.045] p-1">
              <button
                type="button"
                onClick={() => loadDate(today)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  localDate === today
                    ? "bg-surface text-ink shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.04]"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                今天
              </button>
              <button
                type="button"
                onClick={() => loadDate(yesterday)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  localDate === yesterday
                    ? "bg-surface text-ink shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.04]"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                昨天
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-6 grid gap-5">
          <section className={cardClass}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-sans text-[1.125rem] font-semibold tracking-[-0.015em] text-ink">
                睡眠
              </h2>
              <span className="text-xs font-medium text-ink-muted">可留空</span>
            </div>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-muted">
              {night ? `这一觉是 ${prettyDay(night)} 晚上睡的。` : ""}
              只算实际睡着的时间。两个都留空，就表示这天没有记睡眠。
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-full bg-black/[0.035] px-3.5 py-1.5 ring-1 ring-black/[0.05]">
                <span className="sr-only">睡眠小时</span>
                <input
                  className="h-9 w-16 bg-transparent text-center text-lg font-semibold tabular-nums text-ink placeholder:text-xs placeholder:font-normal placeholder:text-ink-muted"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={24}
                  placeholder="小时"
                  value={hours}
                  aria-label="睡眠小时"
                  onChange={(event) => setHours(event.target.value)}
                />
                <span className="text-sm font-medium text-ink-muted">小时</span>
              </label>
              <label className="inline-flex items-center gap-2 rounded-full bg-black/[0.035] px-3.5 py-1.5 ring-1 ring-black/[0.05]">
                <span className="sr-only">睡眠分钟</span>
                <input
                  className="h-9 w-16 bg-transparent text-center text-lg font-semibold tabular-nums text-ink placeholder:text-xs placeholder:font-normal placeholder:text-ink-muted"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={59}
                  placeholder="分钟"
                  value={minutes}
                  aria-label="睡眠分钟"
                  onChange={(event) => setMinutes(event.target.value)}
                />
                <span className="text-sm font-medium text-ink-muted">分钟</span>
              </label>
            </div>

            <div className="optical-hairline my-5" />

            <p className="text-sm font-medium text-ink">醒来时的感受（选填）</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="醒来时的感受">
              {FEELINGS.map((option) => {
                const active = feeling === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onPointerMove={trackOpticalGlare}
                    className={active ? chipOn : chip}
                    aria-pressed={active}
                    onClick={() => setFeeling((prev) => (prev === option.key ? null : option.key))}
                  >
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className={cardClass}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-sans text-[1.125rem] font-semibold tracking-[-0.015em] text-ink">
                运动
              </h2>
              <span className="text-xs font-medium tabular-nums text-primary">
                {totalMinutes > 0 ? `合计 ${totalMinutes} 分钟` : "可留空"}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="当天是否运动">
              {EXERCISE_OPTIONS.map((option) => {
                const active = status === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onPointerMove={trackOpticalGlare}
                    className={active ? chipOn : chip}
                    onClick={() => {
                      setStatus(option.key);
                      if (option.key === "yes" && items.length === 0) setItems([newItem()]);
                      if (option.key !== "yes") setItems([]);
                    }}
                  >
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-[0.875rem] leading-relaxed text-ink-muted">
              没有运动请选「没有运动」。留空表示没填，不会当成 0 分钟。记不清单独算，不进对照。
            </p>
            {status === "yes" ? (
              <div className="mt-4 grid gap-3">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center gap-2 rounded-2xl bg-black/[0.03] p-2.5 ring-1 ring-black/[0.04]"
                  >
                    <input
                      className="min-h-10 min-w-36 flex-1 rounded-full border border-black/[0.08] bg-surface px-3.5 text-[0.9375rem] text-ink placeholder:text-ink-muted"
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
                      className="min-h-10 w-24 rounded-full border border-black/[0.08] bg-surface px-3 text-center text-[0.9375rem] tabular-nums text-ink placeholder:text-ink-muted"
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
                      className="min-h-10 rounded-full border border-black/[0.08] bg-surface px-3.5 text-[0.875rem] font-medium text-ink"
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
                      onPointerMove={trackOpticalGlare}
                      className="optical-glass-btn inline-flex min-h-10 cursor-pointer items-center px-3.5 text-sm font-medium text-ink-muted hover:text-ink"
                      aria-label="删除这条运动"
                      onClick={() => setItems((prev) => prev.filter((entry) => entry.id !== item.id))}
                    >
                      <span>删除</span>
                    </button>
                  </div>
                ))}
                {items.length < 12 ? (
                  <div>
                    <button
                      type="button"
                      onPointerMove={trackOpticalGlare}
                      className={quietLinkClass}
                      onClick={() => setItems((prev) => [...prev, newItem()])}
                    >
                      <span>+ 添加一次运动</span>
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className={cardClass}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-sans text-[1.125rem] font-semibold tracking-[-0.015em] text-ink">
                心情
              </h2>
              <span className="text-xs font-medium text-ink-muted">可多选或暂不回答</span>
            </div>
            <p className="mt-1.5 text-[0.9375rem] font-medium text-ink">
              这天你有哪些感受？
            </p>
            <p className="mt-1 text-[0.875rem] leading-relaxed text-ink-muted">
              可多选，也可以一个都不选。这不是心理测评，也不会给心情排好坏。
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2" role="group" aria-label="心情标签">
              {MOODS.map((option) => {
                const selected = moodMode === "tags" && tags.includes(option.key);
                return (
                  <button
                    key={option.key}
                    type="button"
                    onPointerMove={trackOpticalGlare}
                    className={selected ? chipOn : chip}
                    aria-pressed={selected}
                    onClick={() => toggleTag(option.key)}
                  >
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="optical-hairline my-4" />

            <div className="flex flex-wrap gap-2" role="group" aria-label="心情回答方式">
              <button
                type="button"
                onPointerMove={trackOpticalGlare}
                className={
                  moodMode === "unclear"
                    ? "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-accent/35 bg-accent-soft px-3.5 text-[0.9375rem] font-medium text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_8px_rgba(224,122,95,0.14)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.96]"
                    : chip
                }
                aria-pressed={moodMode === "unclear"}
                onClick={() => toggleMode("unclear")}
              >
                <span>说不清</span>
              </button>
              <button
                type="button"
                onPointerMove={trackOpticalGlare}
                className={
                  moodMode === "declined"
                    ? "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-accent/35 bg-accent-soft px-3.5 text-[0.9375rem] font-medium text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_8px_rgba(224,122,95,0.14)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.96]"
                    : chip
                }
                aria-pressed={moodMode === "declined"}
                onClick={() => toggleMode("declined")}
              >
                <span>暂不回答</span>
              </button>
            </div>
            <p className="mt-2.5 text-[0.875rem] leading-relaxed text-ink-muted">
              「说不清」和「暂不回答」与上面的具体感受互斥，两个也不能同时选。
            </p>
          </section>
        </div>

        {errors.length > 0 ? (
          <div
            className="mt-6 rounded-2xl border border-accent/30 bg-accent-soft px-4 py-3 text-[0.9375rem] font-medium text-ink"
            role="alert"
          >
            {errors.map((message) => (
              <p key={message}>{message}</p>
            ))}
          </div>
        ) : null}

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-black/[0.06] pt-6 sm:flex-row sm:items-center">
          <p className="text-[0.875rem] text-ink-muted">
            同一天再记会覆盖这次访问里的上一条。记录不是诊断。
          </p>
          <button
            type="button"
            className={`${primaryButtonClass} w-full shrink-0 sm:w-auto`}
            onClick={handleSubmit}
          >
            记在这次访问里并查看趋势
          </button>
        </div>
      </main>
    </>
  );
}
