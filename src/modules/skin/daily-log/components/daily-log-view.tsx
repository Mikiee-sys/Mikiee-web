"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { SiteFooter, SiteHeader } from "@/shared/components/site-shell";
import { labels, primaryButtonClass } from "@/shared/content/ui";
import { OpenPreviewButton } from "../../profile-wizard/components/preview-provider";
import { useRecordDraft } from "../../first-record/components/record-draft";
import {
  AREA_OPTIONS,
  CARE_OPTIONS,
  HANDLING_OPTIONS,
  LESION_OPTIONS,
  OIL_LABEL,
  PERIOD_LABEL,
  PHOTO_ANGLES,
  SENSITIVITY_OPTIONS,
  TIGHTNESS_LABEL,
  formatChineseDate,
  hasAnyEntryField,
  seedEntriesForDate,
  shiftLocalDate,
  sortEntriesChronologically,
  summarizeDayEntries,
  type CareRoutineTag,
  type DailySkinEntry,
  type DailySkinPhoto,
  type HandlingTag,
  type LesionChangeState,
  type LesionDeltaItem,
  type OilLevel,
  type PeriodSlot,
  type PhotoAngle,
  type SensitivityTag,
  type TightnessLevel,
} from "../lib/daily-log";

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const pillBase =
  "inline-flex min-h-9 cursor-pointer items-center rounded-lg border px-3 py-1.5 text-xs transition-colors";
const pillIdle = `${pillBase} border-line bg-surface text-muted hover:border-primary/50 hover:text-ink`;
const pillBlue = `${pillBase} border-primary/40 bg-mist font-bold text-primary`;
const pillWarm = `${pillBase} border-accent/40 bg-accent-soft font-bold text-accent`;

interface DraftState {
  editingId: string | null;
  time: string;
  period: PeriodSlot;
  lesionState: LesionChangeState | null;
  lesionItems: LesionDeltaItem[];
  marksNoticeable: boolean;
  oilLevel: OilLevel | null;
  oilNote: string;
  tightness: TightnessLevel | null;
  sensitivity: SensitivityTag[];
  careRoutine: CareRoutineTag[];
  handling: HandlingTag[];
  photos: DailySkinPhoto[];
  note: string;
  photoAngle: PhotoAngle;
}

function blankDraft(): DraftState {
  return {
    editingId: null,
    time: "12:00",
    period: "daytime",
    lesionState: null,
    lesionItems: [],
    marksNoticeable: false,
    oilLevel: null,
    oilNote: "",
    tightness: null,
    sensitivity: [],
    careRoutine: [],
    handling: [],
    photos: [],
    note: "",
    photoAngle: "局部",
  };
}

function emptyDraft(): DraftState {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const hour = now.getHours();
  const period: PeriodSlot =
    hour < 11 ? "morning" : hour < 18 ? "daytime" : "evening";
  return {
    editingId: null,
    time: `${hh}:${mm}`,
    period,
    lesionState: null,
    lesionItems: [],
    marksNoticeable: false,
    oilLevel: null,
    oilNote: "",
    tightness: null,
    sensitivity: [],
    careRoutine: [],
    handling: [],
    photos: [],
    note: "",
    photoAngle: "局部",
  };
}

function draftFromEntry(entry: DailySkinEntry): DraftState {
  return {
    editingId: entry.id,
    time: entry.time,
    period: entry.period,
    lesionState: entry.lesionState,
    lesionItems: entry.lesionItems,
    marksNoticeable: entry.marksNoticeable,
    oilLevel: entry.oilLevel,
    oilNote: entry.oilNote,
    tightness: entry.tightness,
    sensitivity: entry.sensitivity,
    careRoutine: entry.careRoutine,
    handling: entry.handling,
    photos: entry.photos,
    note: entry.note,
    photoAngle: entry.photos[0]?.angle ?? "局部",
  };
}

const noopSubscribe = () => () => {};

export function DailyLogView() {
  const todayStr = useSyncExternalStore(
    noopSubscribe,
    getTodayStr,
    () => "2026-12-04",
  );
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const selectedDate = pickedDate ?? todayStr;
  const { entriesByDate, setEntriesByDate } = useRecordDraft();
  const [clearedSession, setClearedSession] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState<DraftState>(blankDraft);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dayEntries = sortEntriesChronologically(
    entriesByDate[selectedDate] ??
      (!clearedSession && selectedDate === todayStr
        ? seedEntriesForDate(todayStr)
        : []),
  );
  const summary = summarizeDayEntries(dayEntries);

  function openNewDrawer() {
    setDraft(emptyDraft());
    setErrorMsg(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(entry: DailySkinEntry) {
    setDraft(draftFromEntry(entry));
    setErrorMsg(null);
    setDrawerOpen(true);
  }

  function handleClearAllSession() {
    for (const list of Object.values(entriesByDate)) {
      for (const entry of list) {
        for (const p of entry.photos) URL.revokeObjectURL(p.url);
      }
    }
    setEntriesByDate({});
    setClearedSession(true);
  }

  function handleDeleteEntry(id: string) {
    setEntriesByDate((prev) => {
      const current =
        prev[selectedDate] ??
        (!clearedSession && selectedDate === todayStr
          ? seedEntriesForDate(todayStr)
          : []);
      const target = current.find((e) => e.id === id);
      if (target) {
        for (const p of target.photos) URL.revokeObjectURL(p.url);
      }
      return {
        ...prev,
        [selectedDate]: current.filter((e) => e.id !== id),
      };
    });
  }

  function handleSaveDraft() {
    if (!hasAnyEntryField(draft)) {
      setErrorMsg("至少填写或选择任意一项，才能保存这笔记录；也可以点「取消」先不记。");
      return;
    }
    const id = draft.editingId ?? `log-${Date.now()}`;
    const saved: DailySkinEntry = {
      id,
      localDate: selectedDate,
      time: draft.time.trim() || "12:00",
      period: draft.period,
      lesionState: draft.lesionState,
      lesionItems: draft.lesionState === "changed" ? draft.lesionItems : [],
      marksNoticeable: draft.marksNoticeable,
      oilLevel: draft.oilLevel,
      oilNote: draft.oilNote.trim(),
      tightness: draft.tightness,
      sensitivity: draft.sensitivity,
      careRoutine: draft.careRoutine,
      handling: draft.handling,
      photos: draft.photos,
      note: draft.note.trim(),
    };

    setEntriesByDate((prev) => {
      const current =
        prev[selectedDate] ??
        (!clearedSession && selectedDate === todayStr
          ? seedEntriesForDate(todayStr)
          : []);
      const exists = current.some((e) => e.id === id);
      return {
        ...prev,
        [selectedDate]: exists
          ? current.map((e) => (e.id === id ? saved : e))
          : [...current, saved],
      };
    });
    setDrawerOpen(false);
  }

  function toggleListItem<T extends string>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((i) => i !== value) : [...list, value];
  }

  return (
    <>
      <a className="skip-link" href="#daily-log-main">
        {labels.skip}
      </a>
      <SiteHeader
        activeNav="skin"
        cta={
          <OpenPreviewButton className="rounded-lg px-5 py-2.5 text-sm">
            {labels.start}
          </OpenPreviewButton>
        }
      />

      <main
        id="daily-log-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-4xl px-6 py-8 lg:px-8 lg:py-10"
      >
        <div className="mb-4">
          <Link
            href="/skin"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-muted hover:text-primary"
          >
            ← 返回皮肤管理
          </Link>
        </div>

        <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-primary">
                日志流 · 不受拘束
              </span>
              <span className="text-xs text-muted">· 无需连续打卡</span>
            </div>
            <h1 className="font-serif text-2xl font-bold text-ink lg:text-3xl">
              今日皮肤记录
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              一天内可随时记一笔，不限次数、不强制打卡，所有项均可跳过。
            </p>
          </div>

          <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-soft sm:flex-row sm:items-center">
            <p className="text-xs leading-relaxed text-muted">
              <strong className="font-bold text-ink">仅在本次访问内存保留：</strong>
              照片仅在本页预览、绝不上传；刷新页面后记录会清除。
            </p>
            <button
              type="button"
              onClick={handleClearAllSession}
              className="shrink-0 cursor-pointer rounded-md px-2.5 py-1 text-xs text-muted hover:bg-accent-soft hover:text-accent"
            >
              清空本次记录
            </button>
          </div>
        </section>

        {/* Date Switcher & Action Bar */}
        <section
          aria-label="日期与记一笔控制栏"
          className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface px-5 py-3.5 shadow-soft"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="前一天"
              onClick={() => setPickedDate(shiftLocalDate(selectedDate, -1))}
              className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-mist hover:text-ink"
            >
              ←
            </button>
            <div className="inline-flex items-center gap-2 rounded-full bg-mist px-3.5 py-1.5 text-xs font-medium text-ink">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              <span>
                {formatChineseDate(selectedDate)}
                {selectedDate === todayStr ? " · 今天" : ""}
              </span>
            </div>
            <button
              type="button"
              aria-label="后一天"
              onClick={() => setPickedDate(shiftLocalDate(selectedDate, 1))}
              className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-mist hover:text-ink"
            >
              →
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted sm:inline">
              当日已记 {dayEntries.length} 笔
            </span>
            <button
              type="button"
              onClick={openNewDrawer}
              className={`${primaryButtonClass} min-h-10 rounded-lg px-4 py-2 text-xs shadow-soft`}
            >
              + 记一笔
            </button>
          </div>
        </section>

        {/* Lightweight 3-Column Summary */}
        <section
          aria-label="今日轻量汇总"
          className="mt-6 rounded-xl border border-line bg-surface p-5 shadow-soft"
        >
          <div className="flex items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
              <h2 className="font-sans text-sm font-bold text-ink">今日轻量汇总</h2>
            </div>
            <span className="text-xs text-muted">全天趋势扫描 · 自动提炼</span>
          </div>

          {dayEntries.length === 0 ? (
            <p className="rounded-lg bg-mist/60 px-4 py-3 text-xs text-muted">
              这一天还没有记下内容。你可以随时点击右上角「+ 记一笔」，也可以放心留白。
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex flex-col justify-between rounded-lg bg-mist/60 p-3.5">
                <span className="mb-1.5 text-xs font-medium text-muted">皮损动态</span>
                <div className="space-y-1.5 text-xs">
                  {summary.lesionChanges.length > 0 ? (
                    summary.lesionChanges.map((item) => (
                      <div key={item.id} className="flex items-center gap-1.5 font-medium text-ink">
                        <span
                          aria-hidden="true"
                          className={`size-1.5 rounded-full ${
                            item.kind === "new" ? "bg-accent" : "bg-primary"
                          }`}
                        />
                        <span>
                          {item.area} · {item.lesion}{" "}
                          <strong
                            className={
                              item.kind === "new" ? "text-accent" : "text-primary"
                            }
                          >
                            {item.kind === "new" ? `+${item.count}` : `-${item.count}`}
                          </strong>
                        </span>
                      </div>
                    ))
                  ) : summary.sawExplicitZero ? (
                    <span className="text-primary">暂无新变化（明确为 0）</span>
                  ) : summary.sawUncertain ? (
                    <span className="text-muted">皮损状态记为不确定</span>
                  ) : (
                    <span className="text-muted">未记录皮损项</span>
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-lg bg-mist/60 p-3.5">
                <span className="mb-1.5 text-xs font-medium text-muted">日内状态脉络</span>
                <div className="space-y-1 text-xs leading-relaxed text-ink">
                  {summary.timelineSnippets.map((item) => (
                    <div key={item.id} className="truncate">
                      <span className="text-muted">{item.label} · </span>
                      <span className="font-medium">{item.detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-lg bg-mist/60 p-3.5">
                <span className="mb-1.5 text-xs font-medium text-muted">护理变动提示</span>
                <div className="flex flex-wrap gap-1.5">
                  {summary.careHighlights.length > 0 ? (
                    summary.careHighlights.map((tag) => (
                      <span
                        key={tag}
                        className={
                          tag === "启用新产品" || tag === "停用某产品"
                            ? "rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent"
                            : "rounded-full bg-surface px-2 py-0.5 text-xs text-ink shadow-soft"
                        }
                      >
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted">照常护理或未填</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Chronological Timeline Stream */}
        <section aria-label="日内时间流" className="mt-8 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-sans text-xs font-bold tracking-wider text-muted uppercase">
              日内时间流 · 共 {dayEntries.length} 笔
            </h2>
            <span className="text-xs text-muted">按时间自早至晚排列</span>
          </div>

          {dayEntries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
              <p className="font-serif text-lg font-bold text-ink">今天保持平静留白</p>
              <p className="mt-2 text-sm text-muted">
                没有必须完成的打卡任务。想记的时候，点一下「+ 记一笔」就好。
              </p>
              <button
                type="button"
                onClick={openNewDrawer}
                className={`${primaryButtonClass} mt-5 min-h-10 rounded-lg px-5 py-2 text-xs`}
              >
                + 记一笔
              </button>
            </div>
          ) : (
            <div className="relative space-y-6 pl-6 before:absolute before:top-3 before:bottom-3 before:left-2 before:w-px before:bg-line">
              {dayEntries.map((entry) => (
                <article key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute top-4 -left-6 grid size-4 place-items-center rounded-full bg-surface"
                  >
                    <span
                      className={`size-2 rounded-full ${
                        entry.period === "morning"
                          ? "bg-primary"
                          : entry.period === "daytime"
                            ? "bg-accent"
                            : "bg-ink"
                      }`}
                    />
                  </span>

                  <div className="rounded-xl border border-line bg-surface p-5 shadow-soft transition-shadow hover:shadow-card">
                    <div className="flex items-center justify-between pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-serif text-sm font-bold text-ink">
                          {entry.time}
                        </span>
                        <span
                          className={
                            entry.period === "daytime"
                              ? "rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent"
                              : "rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-primary"
                          }
                        >
                          {PERIOD_LABEL[entry.period]}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted">
                        <button
                          type="button"
                          onClick={() => openEditDrawer(entry)}
                          className="cursor-pointer hover:text-primary"
                        >
                          编辑
                        </button>
                        <span aria-hidden="true" className="text-line">
                          |
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="cursor-pointer hover:text-accent"
                        >
                          删除
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3 pt-1 text-xs">
                      {entry.lesionState ? (
                        <div className="flex items-baseline gap-3">
                          <span className="w-20 shrink-0 text-muted">痘痘与皮损</span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {entry.lesionState === "none_explicit" ? (
                              <span className="rounded-full bg-mist px-2.5 py-0.5 font-medium text-primary">
                                暂无新变化（明确为 0）
                              </span>
                            ) : entry.lesionState === "uncertain" ? (
                              <span className="rounded-full bg-canvas px-2.5 py-0.5 text-muted ring-1 ring-line">
                                不确定
                              </span>
                            ) : (
                              entry.lesionItems.map((item) => (
                                <span
                                  key={item.id}
                                  className={
                                    item.kind === "new"
                                      ? "rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent"
                                      : "rounded-full bg-mist px-2.5 py-0.5 font-medium text-primary"
                                  }
                                >
                                  {item.area} · {item.lesion} ·{" "}
                                  {item.kind === "new" ? `新增 ${item.count}` : `消退 ${item.count}`}
                                </span>
                              ))
                            )}
                            {entry.marksNoticeable ? (
                              <span className="rounded-md bg-mist px-2 py-0.5 text-muted">
                                痘印/痕迹较明显
                              </span>
                            ) : null}
                          </div>
                        </div>
                      ) : null}

                      {entry.oilLevel || entry.tightness || entry.sensitivity.length > 0 ? (
                        <div className="flex items-baseline gap-3">
                          <span className="w-20 shrink-0 text-muted">出油与体感</span>
                          <div className="flex flex-wrap gap-1.5">
                            {entry.oilLevel ? (
                              <span className="rounded-md bg-mist px-2 py-0.5 text-ink">
                                {OIL_LABEL[entry.oilLevel]}
                                {entry.oilNote ? `（${entry.oilNote}）` : ""}
                              </span>
                            ) : null}
                            {entry.tightness ? (
                              <span className="rounded-md bg-mist px-2 py-0.5 text-ink">
                                {TIGHTNESS_LABEL[entry.tightness]}
                              </span>
                            ) : null}
                            {entry.sensitivity.map((tag) => (
                              <span
                                key={tag}
                                className={
                                  tag === "暂时没有"
                                    ? "rounded-md bg-mist px-2 py-0.5 text-muted"
                                    : "rounded-md bg-accent-soft px-2 py-0.5 font-medium text-accent"
                                }
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {entry.careRoutine.length > 0 || entry.handling.length > 0 ? (
                        <div className="flex items-baseline gap-3">
                          <span className="w-20 shrink-0 text-muted">护肤与处理</span>
                          <div className="flex flex-wrap gap-1.5">
                            {entry.careRoutine.map((tag) => (
                              <span
                                key={tag}
                                className={
                                  tag === "启用新产品" || tag === "停用某产品"
                                    ? "rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent"
                                    : "rounded-md bg-mist px-2 py-0.5 text-ink"
                                }
                              >
                                {tag}
                              </span>
                            ))}
                            {entry.handling.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md bg-mist px-2 py-0.5 text-ink"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {entry.photos.length > 0 ? (
                        <div className="flex items-start gap-3 pt-1">
                          <span className="w-20 shrink-0 text-muted">本地照片</span>
                          <div className="flex flex-wrap gap-3">
                            {entry.photos.map((photo) => (
                              <div key={photo.id} className="flex items-center gap-2.5">
                                {/* Local blob preview only, never uploaded */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={photo.url}
                                  alt={`${photo.angle}本地预览`}
                                  className="size-16 rounded-lg object-cover ring-1 ring-line"
                                />
                                <div className="text-xs text-muted">
                                  <p className="font-medium text-ink">
                                    {photo.angle} · 仅本机预览
                                  </p>
                                  <p>未上传云端</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {entry.note ? (
                        <p className="mt-2 rounded-lg border-l-2 border-primary bg-mist/50 p-3 leading-relaxed text-ink">
                          “{entry.note}”
                        </p>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />

      {/* Slide-Over Composer Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-ink/25 backdrop-blur-[2px]"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="记一笔"
            className="relative z-10 flex h-full w-full max-w-[500px] flex-col border-l border-line bg-surface shadow-card"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-line bg-surface/95 px-6 py-5 backdrop-blur-md">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
                  <h2 className="font-serif text-lg font-bold text-ink">记一笔</h2>
                  <span className="rounded-full bg-mist px-2 py-0.5 text-xs font-medium text-primary">
                    实时草稿
                  </span>
                </div>
                <p className="text-xs text-muted">
                  所有模块均可跳过，至少填写一项即可保存
                </p>
              </div>
              <button
                type="button"
                aria-label="关闭抽屉"
                onClick={() => setDrawerOpen(false)}
                className="cursor-pointer rounded-full px-2.5 py-1 text-sm text-muted hover:bg-mist hover:text-ink"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5 text-xs text-ink">
              {/* Time & Period */}
              <div className="space-y-3 rounded-xl border border-line bg-mist/50 p-4">
                <span className="block font-medium text-muted">记录时刻与时段</span>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    aria-label="记录时间"
                    value={draft.time}
                    onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value }))}
                    className="h-9 w-20 rounded-lg border border-line bg-surface px-3 text-center text-xs font-bold text-ink"
                  />
                  <div className="flex items-center gap-1 rounded-lg border border-line bg-surface p-1">
                    {(["morning", "daytime", "evening"] as PeriodSlot[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, period: p }))}
                        className={
                          draft.period === p
                            ? "cursor-pointer rounded-md bg-primary px-2.5 py-1 text-xs font-bold text-surface"
                            : "cursor-pointer rounded-md px-2.5 py-1 text-xs text-muted hover:text-ink"
                        }
                      >
                        {PERIOD_LABEL[p]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 1. Lesion Changes */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                  <h3 className="font-sans text-sm font-bold text-ink">1. 痘痘与皮损变化</h3>
                  <span className="text-muted">（可跳过）</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        lesionState:
                          d.lesionState === "none_explicit" ? null : "none_explicit",
                      }))
                    }
                    className={
                      draft.lesionState === "none_explicit" ? pillBlue : pillIdle
                    }
                  >
                    暂无新变化（明确为 0）
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        lesionState: d.lesionState === "changed" ? null : "changed",
                        lesionItems:
                          d.lesionItems.length > 0
                            ? d.lesionItems
                            : [
                                {
                                  id: `item-${Date.now()}`,
                                  area: "额头",
                                  lesion: "闭口",
                                  kind: "new",
                                  count: 1,
                                },
                              ],
                      }))
                    }
                    className={draft.lesionState === "changed" ? pillWarm : pillIdle}
                  >
                    有变化
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        lesionState: d.lesionState === "uncertain" ? null : "uncertain",
                      }))
                    }
                    className={draft.lesionState === "uncertain" ? pillBlue : pillIdle}
                  >
                    不确定
                  </button>
                </div>

                {draft.lesionState === "changed" ? (
                  <div className="space-y-3 rounded-xl border border-line bg-canvas p-3.5">
                    <div className="flex items-center justify-between text-muted">
                      <span>细分皮损变化条目</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            lesionItems: [
                              ...d.lesionItems,
                              {
                                id: `item-${Date.now()}-${d.lesionItems.length}`,
                                area: "额头",
                                lesion: "闭口",
                                kind: "new",
                                count: 1,
                              },
                            ],
                          }))
                        }
                        className="cursor-pointer font-bold text-primary hover:underline"
                      >
                        + 添加条目
                      </button>
                    </div>
                    {draft.lesionItems.map((item) => (
                      <div key={item.id} className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="部位"
                          value={item.area}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              lesionItems: d.lesionItems.map((x) =>
                                x.id === item.id
                                  ? { ...x, area: e.target.value as LesionDeltaItem["area"] }
                                  : x,
                              ),
                            }))
                          }
                          className="h-8 rounded-md border border-line bg-surface px-2 text-xs text-ink"
                        >
                          {AREA_OPTIONS.map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label="类型"
                          value={item.lesion}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              lesionItems: d.lesionItems.map((x) =>
                                x.id === item.id
                                  ? {
                                      ...x,
                                      lesion: e.target.value as LesionDeltaItem["lesion"],
                                    }
                                  : x,
                              ),
                            }))
                          }
                          className="h-8 rounded-md border border-line bg-surface px-2 text-xs text-ink"
                        >
                          {LESION_OPTIONS.map((l) => (
                            <option key={l} value={l}>
                              {l}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              lesionItems: d.lesionItems.map((x) =>
                                x.id === item.id
                                  ? { ...x, kind: x.kind === "new" ? "resolved" : "new" }
                                  : x,
                              ),
                            }))
                          }
                          className={
                            item.kind === "new"
                              ? "cursor-pointer rounded-full bg-accent-soft px-2.5 py-1 font-bold text-accent"
                              : "cursor-pointer rounded-full bg-mist px-2.5 py-1 font-bold text-primary"
                          }
                        >
                          {item.kind === "new" ? "+1 新增" : "-1 消退"}
                        </button>
                      </div>
                    ))}
                    <label className="flex cursor-pointer items-center gap-2 pt-1 text-muted">
                      <input
                        type="checkbox"
                        checked={draft.marksNoticeable}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, marksNoticeable: e.target.checked }))
                        }
                      />
                      <span>痘印/痕迹较明显</span>
                    </label>
                  </div>
                ) : null}
              </div>

              {/* 2. Oil & Sensitivity */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
                  <h3 className="font-sans text-sm font-bold text-ink">2. 出油与敏感体感</h3>
                  <span className="text-muted">（可跳过）</span>
                </div>
                <div className="space-y-1.5">
                  <span className="block text-muted">出油状况</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(OIL_LABEL) as OilLevel[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            oilLevel: d.oilLevel === key ? null : key,
                          }))
                        }
                        className={draft.oilLevel === key ? pillBlue : pillIdle}
                      >
                        {OIL_LABEL[key]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-muted">紧绷与干燥</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(TIGHTNESS_LABEL) as TightnessLevel[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            tightness: d.tightness === key ? null : key,
                          }))
                        }
                        className={draft.tightness === key ? pillBlue : pillIdle}
                      >
                        {TIGHTNESS_LABEL[key]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-muted">敏感不适感受</span>
                  <div className="flex flex-wrap gap-1.5">
                    {SENSITIVITY_OPTIONS.map((tag) => {
                      const active = draft.sensitivity.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              sensitivity: toggleListItem(d.sensitivity, tag),
                            }))
                          }
                          className={
                            active
                              ? tag === "暂时没有"
                                ? pillBlue
                                : pillWarm
                              : pillIdle
                          }
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 3. Skincare & Handling */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-muted" />
                  <h3 className="font-sans text-sm font-bold text-ink">3. 护肤与皮肤处理</h3>
                  <span className="text-muted">（可跳过）</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CARE_OPTIONS.map((tag) => {
                    const active = draft.careRoutine.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            careRoutine: toggleListItem(d.careRoutine, tag),
                          }))
                        }
                        className={
                          active
                            ? tag === "启用新产品" || tag === "停用某产品"
                              ? pillWarm
                              : pillBlue
                            : pillIdle
                        }
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {HANDLING_OPTIONS.map((tag) => {
                    const active = draft.handling.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            handling: toggleListItem(d.handling, tag),
                          }))
                        }
                        className={active ? pillBlue : pillIdle}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Local Photo (Voluntary) */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
                  <h3 className="font-sans text-sm font-bold text-ink">4. 本地照片（自愿）</h3>
                  <span className="text-muted">（可跳过）</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {PHOTO_ANGLES.map((angle) => (
                    <button
                      key={angle}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, photoAngle: angle }))}
                      className={draft.photoAngle === angle ? pillBlue : pillIdle}
                    >
                      {angle}
                    </button>
                  ))}
                </div>
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line bg-canvas p-4 text-center hover:border-primary">
                  <span className="font-bold text-ink">选择本地照片</span>
                  <span className="text-muted">仅本机预览，绝不上传任何服务器</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      const url = URL.createObjectURL(file);
                      setDraft((d) => ({
                        ...d,
                        photos: [
                          ...d.photos,
                          { id: `p-${Date.now()}`, url, angle: d.photoAngle },
                        ],
                      }));
                    }}
                  />
                </label>
              </div>

              {/* 5. Free Note */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-muted" />
                  <h3 className="font-sans text-sm font-bold text-ink">5. 自由补充</h3>
                  <span className="text-muted">（可跳过）</span>
                </div>
                <textarea
                  rows={3}
                  value={draft.note}
                  onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
                  placeholder="记录标签覆盖不到的个人感受或细节…"
                  className="w-full rounded-xl border border-line bg-canvas p-3 text-xs text-ink placeholder:text-muted/70"
                />
              </div>

              {errorMsg ? (
                <p className="rounded-lg bg-accent-soft px-3 py-2 text-xs font-medium text-accent">
                  {errorMsg}
                </p>
              ) : null}
            </div>

            <div className="sticky bottom-0 z-10 flex items-center justify-between border-t border-line bg-surface/95 px-6 py-4 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  for (const p of draft.photos) URL.revokeObjectURL(p.url);
                  setDraft(emptyDraft());
                  setErrorMsg(null);
                }}
                className="cursor-pointer text-xs text-muted hover:text-ink"
              >
                清空当前输入
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="cursor-pointer rounded-lg border border-line px-4 py-2 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className={`${primaryButtonClass} min-h-9 rounded-lg px-5 py-2 text-xs`}
                >
                  保存这笔记录
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
