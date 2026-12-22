"use client";

import Link from "next/link";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { LiquidSegmentedTrack } from "@/shared/components/liquid-pagination";
import { BetaFeedbackButton } from "@/modules/feedback";
import { OpticalBackLink } from "@/shared/components/optical-back-link";
import { labels, primaryButtonClass, quietLinkClass, trackOpticalGlare } from "@/shared/content/ui";
import {
  AreaLesionList,
  FaceAreaGrid,
} from "../../first-record/components/area-lesion-controls";
import { useRecordDraft } from "../../first-record/components/record-draft";
import {
  countFilledCells,
  formatZoneRollup,
  lesionTypes,
  recordAreas,
  tZoneRollup,
  type AreaId,
} from "../../first-record/lib/first-record";
import {
  CLEANSE_SUNSCREEN_OPTIONS,
  CONTACT_ENV_OPTIONS,
  DEFAULT_TODAY_ISO,
  DRYNESS_OPTIONS,
  GENTLE_SIGNAL_OPTIONS,
  MARKS_OPTIONS,
  OIL_OPTIONS,
  ROUTINE_OPTIONS,
  SENSITIVITY_OPTIONS,
  TEXTURE_PAIN_OPTIONS,
  TIME_SLOT_OPTIONS,
  emptySurveyDraft,
  findPreviousCellsSource,
  formatChineseDate,
  hasAnySurveyContent,
  inferTimeSlot,
  shiftIsoDate,
  timeSlotLabel,
  toggleExclusiveMulti,
  type DailySurveyDraft,
  type DailyTimeEntry,
} from "../lib/daily-log";
import { useDailySkinLog } from "./daily-log-provider";
import { SkinBackButton } from "../../shared/skin-back-button";

const chipIdleClass =
  "optical-glass-btn inline-flex min-h-9 cursor-pointer items-center justify-center px-3.5 py-1.5 text-sm font-medium text-ink";
const chipActiveClass =
  "inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full bg-mist px-3.5 py-1.5 text-sm font-semibold text-primary ring-1 ring-primary/35 shadow-[0_2px_8px_rgba(0,102,204,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 active:scale-[0.96]";

function MultiChipGroup({
  legend,
  badge,
  options,
  selected,
  onToggle,
}: {
  legend: string;
  badge?: string;
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <fieldset className="min-w-0 border-0 p-0">
      <div className="flex flex-wrap items-center gap-2">
        <legend className="text-sm font-bold text-purple">{legend}</legend>
        {badge ? (
          <span className="rounded-full bg-chip px-2.5 py-0.5 text-xs font-bold text-purple">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(option)}
              className={active ? chipActiveClass : chipIdleClass}
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function TimelineEntryCard({
  entry,
  onEdit,
  onDelete,
}: {
  entry: DailyTimeEntry;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const oilSummary =
    entry.oilScope === "split"
      ? [
          entry.oilTZone ? `T 区：${entry.oilTZone}` : "",
          entry.oilCheeks ? `两颊：${entry.oilCheeks}` : "",
        ]
          .filter(Boolean)
          .join(" · ")
      : entry.oilOverall;

  const rows: { label: string; items: string[] }[] = [
    {
      label: "出油与干燥",
      items: [oilSummary, entry.dryness].filter(Boolean),
    },
    { label: "敏感表现", items: entry.sensitivity },
    {
      label: "护肤变动与步骤",
      items: [
        ...entry.routine,
        entry.routineNote.trim() ? `备注：${entry.routineNote.trim()}` : "",
      ].filter(Boolean),
    },
    { label: "清洁与防晒", items: entry.cleanseSunscreen },
    { label: "痘印与痕迹", items: entry.marks },
    { label: "触感与痛感", items: entry.texturePain },
    { label: "手部与环境", items: entry.contactEnv },
    { label: "今日温和信号", items: entry.gentleSignals },
  ].filter((row) => row.items.length > 0);

  return (
    <article
      data-daily-entry={entry.id}
      className="rounded-lg border border-line bg-paper p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block size-2.5 rounded-full bg-purple"
          />
          <h3 className="text-base font-bold text-purple">
            {entry.time} · {timeSlotLabel(entry.slot)}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex min-h-9 cursor-pointer items-center rounded-md border border-line bg-cream px-2.5 py-1 text-sm font-bold text-purple hover:border-purple"
          >
            编辑
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex min-h-9 cursor-pointer items-center rounded-md px-2 py-1 text-sm font-bold text-ink/80 underline hover:text-purple"
          >
            删除
          </button>
        </div>
      </div>

      <dl className="mt-3 grid gap-2 text-sm">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-wrap items-center gap-1.5"
          >
            <dt className="font-bold text-purple">{row.label}：</dt>
            <dd className="m-0 flex flex-wrap gap-1.5">
              {row.items.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-chip px-2.5 py-0.5 font-bold text-ink"
                >
                  {item}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

function subscribeNoop() {
  return () => {};
}

function readClientTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function DailySkinWorkbench() {
  const { draft: firstRecordDraft } = useRecordDraft();
  const {
    daysByDate,
    getDay,
    updateDayCell,
    replaceDayCells,
    addTimeEntry,
    updateTimeEntry,
    deleteTimeEntry,
  } = useDailySkinLog();

  const todayIso = useSyncExternalStore(
    subscribeNoop,
    readClientTodayIso,
    () => DEFAULT_TODAY_ISO,
  );
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const selectedDate = pickedDate ?? todayIso;
  const setSelectedDate = (updater: (prev: string) => string) => {
    setPickedDate((prev) => updater(prev ?? todayIso));
  };
  const [selectedAreaId, setSelectedAreaId] = useState<AreaId>("chin");
  const [carryNotice, setCarryNotice] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(true);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [form, setForm] = useState<DailySurveyDraft>(() => emptySurveyDraft());
  const [formError, setFormError] = useState("");

  const timeInputId = useId();
  const routineNoteId = useId();

  const day = getDay(selectedDate);
  const currentArea =
    recordAreas.find((item) => item.id === selectedAreaId) ?? recordAreas[0];
  const cellStats = useMemo(() => countFilledCells(day.cells), [day.cells]);

  function handleCarryOver() {
    const source = findPreviousCellsSource(
      daysByDate,
      selectedDate,
      firstRecordDraft.cells,
    );
    if (!source) {
      setCarryNotice(
        "本机还没有更早的区域记录或首次基线，先直接点选下方各区域记录即可。",
      );
      return;
    }
    replaceDayCells(selectedDate, source.cells);
    setCarryNotice(
      `已从「${source.sourceLabel}」带入各区域数据，你可以直接微调今天有变化的项目。`,
    );
  }

  function openNewEntryForm() {
    setEditingEntryId(null);
    setForm(emptySurveyDraft());
    setFormError("");
    setFormOpen(true);
  }

  function startEditEntry(entry: DailyTimeEntry) {
    setEditingEntryId(entry.id);
    setForm({
      time: entry.time,
      slot: entry.slot,
      oilScope: entry.oilScope,
      oilOverall: entry.oilOverall,
      oilTZone: entry.oilTZone,
      oilCheeks: entry.oilCheeks,
      dryness: entry.dryness,
      sensitivity: [...entry.sensitivity],
      routine: [...entry.routine],
      routineNote: entry.routineNote,
      contactEnv: [...entry.contactEnv],
      gentleSignals: [...entry.gentleSignals],
      marks: [...entry.marks],
      cleanseSunscreen: [...entry.cleanseSunscreen],
      texturePain: [...entry.texturePain],
    });
    setFormError("");
    setFormOpen(true);
  }

  function handleSaveEntry() {
    if (!hasAnySurveyContent(form)) {
      setFormError("请至少勾选一项体感、护理或温和信号，再保存这一笔记录。");
      return;
    }
    if (editingEntryId) {
      updateTimeEntry(selectedDate, editingEntryId, form);
    } else {
      addTimeEntry(selectedDate, form);
    }
    setEditingEntryId(null);
    setForm(emptySurveyDraft());
    setFormError("");
    setFormOpen(false);
  }

  return (
    <>
      <a className="skip-link" href="#daily-skin-main">
        {labels.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-canvas/75 backdrop-blur-2xl backdrop-saturate-180 shadow-[inset_0_-1px_0_rgba(255,255,255,0.6)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-2.5 sm:px-8">
          <OpticalBackLink href="/" label="返回首页" />
          <nav
            aria-label="站内页面导航"
            className="flex flex-wrap items-center gap-1.5"
          >
            <Link
              href="/skin"
              className="inline-flex min-h-9 items-center rounded-full bg-mist px-3.5 text-sm font-semibold text-primary ring-1 ring-primary/15"
            >
              皮肤管理
            </Link>
            <Link
              href="/checkin"
              className="inline-flex min-h-9 items-center rounded-full px-3.5 text-sm font-medium text-ink-muted transition-colors hover:bg-black/[0.045] hover:text-ink"
            >
              日常生活
            </Link>
            <Link
              href="/community"
              className="inline-flex min-h-9 items-center rounded-full px-3.5 text-sm font-medium text-ink-muted transition-colors hover:bg-black/[0.045] hover:text-ink"
            >
              社区分享
            </Link>
            <BetaFeedbackButton />
          </nav>
        </div>
      </header>

      <main
        id="daily-skin-main"
        tabIndex={-1}
        className="apple-enter mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10"
      >
        <section aria-labelledby="daily-skin-heading">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-purple">皮肤管理 · 每日记录</p>
              <h1
                id="daily-skin-heading"
                className="mt-1.5 text-[clamp(1.8rem,4vw,2.6rem)] leading-snug"
              >
                今日皮肤记录
              </h1>
            </div>
            <SkinBackButton label="← 返回上一页" fallbackHref="/skin" />
          </div>
          <p className="mt-3 rounded-md border border-line bg-chip px-4 py-3 text-sm font-bold leading-relaxed text-ink sm:text-base">
            仅保存在本机浏览器中，不上传服务器；所有项均可跳过，未填与不确定绝不当作 0。
          </p>

          {/* Date switcher bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="liquid-pagination gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedDate((prev) => shiftIsoDate(prev, -1));
                  setCarryNotice(null);
                }}
                className="min-h-9 cursor-pointer rounded-full px-3 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
              >
                &lt; 前一天
              </button>
              <span
                data-selected-date={selectedDate}
                className="inline-flex min-h-9 items-center rounded-full bg-surface px-4 text-sm font-semibold tabular-nums text-ink shadow-[0_2px_8px_rgba(0,0,0,0.1)]"
              >
                {formatChineseDate(selectedDate)}
                {selectedDate === todayIso ? " · 今天" : ""}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedDate((prev) => shiftIsoDate(prev, 1));
                  setCarryNotice(null);
                }}
                className="min-h-9 cursor-pointer rounded-full px-3 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
              >
                后一天 &gt;
              </button>
            </div>

            <span className="rounded-full bg-mist px-3.5 py-1.5 text-sm font-semibold tabular-nums text-primary ring-1 ring-primary/15">
              当日已记 {day.entries.length} 笔时段调查 · 区域明确记录{" "}
              {cellStats.counted} 格
            </span>
          </div>
        </section>

        {/* Two-column Desktop Workbench */}
        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,11fr)_minmax(0,13fr)] lg:items-start">
          {/* LEFT COLUMN: 5-Zone Lesion Self-Check */}
          <section
            aria-labelledby="daily-area-heading"
            className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="daily-area-heading" className="text-2xl leading-snug">
                今日区域自查
              </h2>
              <button
                type="button"
                onClick={handleCarryOver}
                onPointerMove={trackOpticalGlare}
                className="optical-glass-btn inline-flex min-h-9 cursor-pointer items-center px-3.5 py-1.5 text-sm font-medium text-primary"
              >
                <span>沿用上次记录微调</span>
              </button>
            </div>

            {carryNotice ? (
              <p
                role="status"
                className="mt-3 rounded-md bg-chip px-3.5 py-2.5 text-sm font-bold text-purple"
              >
                {carryNotice}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-ink">
              <span className="font-bold text-purple">选择观察区域</span>
              <span>左右以本人为准：画面左侧是你的左脸颊</span>
            </div>

            <div className="mt-3 rounded-lg bg-cream p-3">
              <FaceAreaGrid
                selectedAreaId={selectedAreaId}
                onSelect={setSelectedAreaId}
              />
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold leading-snug">
                  {currentArea.label}
                  {"side" in currentArea ? `（${currentArea.side}）` : ""}
                </h3>
                <span className="text-xs font-bold text-ink/80">
                  闭口/黑头按范围选择 · 点「?」看形态说明
                </span>
              </div>
              <div className="mt-3">
                <AreaLesionList
                  areaLabel={currentArea.label}
                  areaCells={day.cells[currentArea.id]}
                  onUpdateCell={(lesionId, next) =>
                    updateDayCell(selectedDate, currentArea.id, lesionId, next)
                  }
                />
              </div>
            </div>

            {/* T-Zone Rollup Summary */}
            <div className="mt-5 rounded-lg border border-line bg-chip p-4">
              <h3 className="text-base font-bold text-purple">
                T 区（额头 + 鼻子）自动汇总
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink">
                红肿痘/脓包痘/囊肿痘自动求和；闭口/黑头并列展示额头与鼻子档位；缺项绝不按 0 相加。
              </p>
              <ul className="mt-3 grid gap-1.5 p-0 text-sm list-none">
                {lesionTypes.map((lesion) => {
                  const rollup = tZoneRollup(
                    day.cells.forehead[lesion.id],
                    day.cells.nose[lesion.id],
                    lesion.inputMode,
                  );
                  return (
                    <li
                      key={lesion.id}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span className="text-ink">{lesion.label}</span>
                      <span className="font-bold text-purple">
                        {formatZoneRollup(rollup)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* RIGHT COLUMN: Multi-Slot Surveys + Intraday Timeline */}
          <section
            aria-labelledby="daily-survey-heading"
            className="grid gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="daily-survey-heading" className="text-2xl leading-snug">
                分时段状态与护理调查
              </h2>
              <button
                type="button"
                className={primaryButtonClass}
                onClick={openNewEntryForm}
              >
                + 记一笔
              </button>
            </div>

            {formOpen ? (
              <div
                aria-label="分时段皮肤调查表单"
                className="rounded-2xl bg-surface p-5 ring-1 ring-primary/25 shadow-[0_2px_6px_rgba(0,0,0,0.04),0_12px_28px_rgba(0,102,204,0.06)] sm:p-6"
              >
                {/* Time & Period Selector */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={timeInputId}
                      className="text-sm font-semibold text-primary"
                    >
                      时间
                    </label>
                    <input
                      id={timeInputId}
                      type="time"
                      value={form.time}
                      onChange={(event) => {
                        const nextTime = event.target.value;
                        setForm((prev) => ({
                          ...prev,
                          time: nextTime,
                          slot: inferTimeSlot(nextTime),
                        }));
                      }}
                      className="min-h-10 rounded-full border border-black/[0.08] bg-canvas px-3.5 py-1 text-base font-semibold tabular-nums text-ink"
                    />
                  </div>
                  <LiquidSegmentedTrack
                    ariaLabel="选择时段"
                    activeId={form.slot}
                    options={TIME_SLOT_OPTIONS.map((item) => ({
                      id: item.id,
                      label: item.label,
                    }))}
                    onSelect={(id) =>
                      setForm((prev) => ({
                        ...prev,
                        slot: id as DailySurveyDraft["slot"],
                      }))
                    }
                  />
                </div>

                <div className="mt-5 grid gap-5">
                  {/* 1. Oil & Dryness */}
                  <fieldset className="min-w-0 border-0 p-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <legend className="text-sm font-bold text-purple">
                        1. 出油与干燥紧绷体感
                      </legend>
                      <div
                        role="group"
                        aria-label="出油记录范围"
                        className="inline-flex rounded-full border border-line bg-cream p-0.5 text-xs font-bold"
                      >
                        <button
                          type="button"
                          aria-pressed={form.oilScope === "overall"}
                          onClick={() =>
                            setForm((prev) => ({ ...prev, oilScope: "overall" }))
                          }
                          className={
                            form.oilScope === "overall"
                              ? "cursor-pointer rounded-full bg-paper px-2.5 py-1 text-purple"
                              : "cursor-pointer rounded-full px-2.5 py-1 text-ink"
                          }
                        >
                          整体
                        </button>
                        <button
                          type="button"
                          aria-pressed={form.oilScope === "split"}
                          onClick={() =>
                            setForm((prev) => ({ ...prev, oilScope: "split" }))
                          }
                          className={
                            form.oilScope === "split"
                              ? "cursor-pointer rounded-full bg-paper px-2.5 py-1 text-purple"
                              : "cursor-pointer rounded-full px-2.5 py-1 text-ink"
                          }
                        >
                          分 T 区与两颊
                        </button>
                      </div>
                    </div>

                    {form.oilScope === "overall" ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {OIL_OPTIONS.map((opt) => {
                          const active = form.oilOverall === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={active}
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  oilOverall: prev.oilOverall === opt ? "" : opt,
                                }))
                              }
                              className={active ? chipActiveClass : chipIdleClass}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="mt-2 grid gap-2.5 rounded-md bg-cream p-3">
                        <div>
                          <p className="text-xs font-bold text-purple">T 区出油</p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {OIL_OPTIONS.map((opt) => {
                              const active = form.oilTZone === opt;
                              return (
                                <button
                                  key={`t-${opt}`}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() =>
                                    setForm((prev) => ({
                                      ...prev,
                                      oilTZone: prev.oilTZone === opt ? "" : opt,
                                    }))
                                  }
                                  className={active ? chipActiveClass : chipIdleClass}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-purple">两颊出油</p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {OIL_OPTIONS.map((opt) => {
                              const active = form.oilCheeks === opt;
                              return (
                                <button
                                  key={`c-${opt}`}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() =>
                                    setForm((prev) => ({
                                      ...prev,
                                      oilCheeks: prev.oilCheeks === opt ? "" : opt,
                                    }))
                                  }
                                  className={active ? chipActiveClass : chipIdleClass}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="mt-3 text-xs font-bold text-ink">干燥与紧绷感</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {DRYNESS_OPTIONS.map((opt) => {
                        const active = form.dryness === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                dryness: prev.dryness === opt ? "" : opt,
                              }))
                            }
                            className={active ? chipActiveClass : chipIdleClass}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* 2. Sensitivity */}
                  <MultiChipGroup
                    legend="2. 敏感与不适表现"
                    options={SENSITIVITY_OPTIONS}
                    selected={form.sensitivity}
                    onToggle={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        sensitivity: toggleExclusiveMulti(
                          prev.sensitivity,
                          val,
                          "暂时没有",
                        ),
                      }))
                    }
                  />

                  {/* 3. Routine & Changes */}
                  <div>
                    <MultiChipGroup
                      legend="3. 护肤变动与步骤"
                      badge="变动项将同步叠加到趋势图"
                      options={ROUTINE_OPTIONS}
                      selected={form.routine}
                      onToggle={(val) =>
                        setForm((prev) => ({
                          ...prev,
                          routine: toggleExclusiveMulti(prev.routine, val),
                        }))
                      }
                    />
                    <div className="mt-2.5">
                      <label
                        htmlFor={routineNoteId}
                        className="block text-xs font-bold text-ink"
                      >
                        变动简注（选填，例如：换了氨基酸洁面 / 暂停酸类）
                      </label>
                      <input
                        id={routineNoteId}
                        type="text"
                        maxLength={24}
                        value={form.routineNote}
                        onChange={(event) =>
                          setForm((prev) => ({
                            ...prev,
                            routineNote: event.target.value,
                          }))
                        }
                        placeholder="选填，方便在趋势图标记里一眼认出"
                        className="mt-1 min-h-10 w-full rounded-md border border-line bg-cream px-3 py-1.5 text-sm text-ink"
                      />
                    </div>
                  </div>

                  {/* 4. Cleanse & Sunscreen */}
                  <MultiChipGroup
                    legend="4. 清洁与防晒事实"
                    options={CLEANSE_SUNSCREEN_OPTIONS}
                    selected={form.cleanseSunscreen}
                    onToggle={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        cleanseSunscreen: toggleExclusiveMulti(
                          prev.cleanseSunscreen,
                          val,
                        ),
                      }))
                    }
                  />

                  {/* 5. Marks & Healing */}
                  <MultiChipGroup
                    legend="5. 痘印与恢复痕迹"
                    options={MARKS_OPTIONS}
                    selected={form.marks}
                    onToggle={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        marks: toggleExclusiveMulti(
                          prev.marks,
                          val,
                          "暂时不明显",
                        ),
                      }))
                    }
                  />

                  {/* 6. Texture & Local Pain */}
                  <MultiChipGroup
                    legend="6. 触感与局部痛感"
                    options={TEXTURE_PAIN_OPTIONS}
                    selected={form.texturePain}
                    onToggle={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        texturePain: toggleExclusiveMulti(
                          prev.texturePain,
                          val,
                          "无明显痛感",
                        ),
                      }))
                    }
                  />

                  {/* 7. Hand Contact & Environment */}
                  <MultiChipGroup
                    legend="7. 手部接触与外部环境"
                    options={CONTACT_ENV_OPTIONS}
                    selected={form.contactEnv}
                    onToggle={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        contactEnv: toggleExclusiveMulti(prev.contactEnv, val),
                      }))
                    }
                  />

                  {/* 8. Today's Gentle Signals */}
                  <MultiChipGroup
                    legend="8. 今日温和信号"
                    options={GENTLE_SIGNAL_OPTIONS}
                    selected={form.gentleSignals}
                    onToggle={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        gentleSignals: toggleExclusiveMulti(
                          prev.gentleSignals,
                          val,
                        ),
                      }))
                    }
                  />
                </div>

                {formError ? (
                  <p
                    role="alert"
                    className="mt-4 rounded-md bg-chip px-3.5 py-2 text-sm font-bold text-purple"
                  >
                    {formError}
                  </p>
                ) : null}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    className={primaryButtonClass}
                    onClick={handleSaveEntry}
                  >
                    {editingEntryId ? "保存修改" : "保存这一笔"}
                  </button>
                  <button
                    type="button"
                    className={quietLinkClass}
                    onClick={() => {
                      setFormOpen(false);
                      setEditingEntryId(null);
                      setFormError("");
                    }}
                  >
                    收起
                  </button>
                </div>
              </div>
            ) : null}

            {/* Intraday Timeline Feed */}
            <div className="grid gap-3">
              <h3 className="text-lg font-bold text-purple">
                当日时间流（{day.entries.length}）
              </h3>
              {day.entries.length > 0 ? (
                day.entries.map((entry) => (
                  <TimelineEntryCard
                    key={entry.id}
                    entry={entry}
                    onEdit={() => startEditEntry(entry)}
                    onDelete={() => deleteTimeEntry(selectedDate, entry.id)}
                  />
                ))
              ) : (
                <div className="rounded-lg border border-line bg-paper p-5 text-sm leading-relaxed text-ink">
                  这一天还没有时段调查记录。不强迫每天打卡，有感触时点上方「+ 记一笔」即可。
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="mt-10 border-t border-line px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <SkinBackButton label="← 返回" fallbackHref="/skin" />
            <Link
              href="/skin"
              className="inline-flex min-h-11 items-center font-bold text-purple"
            >
              前往皮肤管理
            </Link>
            <Link
              href="/first-record"
              className="inline-flex min-h-11 items-center font-bold text-purple"
            >
              查看首次分区基线
            </Link>
          </div>
          <p className="text-sm font-bold text-ink">
            真正的改变始于理解，而不是焦虑。
          </p>
        </div>
      </footer>
    </>
  );
}
