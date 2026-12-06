"use client";

import type { CyclePhase, CycleSymptom, TriggerTag } from "../../shared/lib/types";
import {
  altChipActiveClass,
  altChipClass,
  chipActiveClass,
  chipClass,
  helperTextClass,
  inputClass,
  optionalCardClosedClass,
  optionalCardOpenClass,
} from "./checkin-styles";

export type TriggerMode = "tags" | "none" | "unclear";

const CYCLE_PHASES: { key: CyclePhase; label: string; isAlt?: boolean }[] = [
  { key: "menstruating", label: "经期中" },
  { key: "premenstrual", label: "经前几天" },
  { key: "just_ended", label: "刚结束" },
  { key: "non_menstrual", label: "平时（非经期）" },
  { key: "unclear", label: "说不清", isAlt: true },
  { key: "declined", label: "暂不回答", isAlt: true },
];

const CYCLE_SYMPTOMS: { key: CycleSymptom; label: string }[] = [
  { key: "cramps", label: "小腹不适" },
  { key: "bloating", label: "易浮肿" },
  { key: "oily_skin", label: "体感偏油" },
  { key: "fatigue", label: "易疲惫" },
];

const ENV_TRIGGERS: { key: TriggerTag; label: string }[] = [
  { key: "sun_exposure", label: "暴晒" },
  { key: "humid_heat", label: "湿热/闷热" },
  { key: "dry_wind", label: "干燥/大风" },
  { key: "season_change", label: "温差大/换季" },
  { key: "long_mask", label: "长时间戴口罩" },
  { key: "long_makeup", label: "长时间带妆" },
];

const LIFE_TRIGGERS: { key: TriggerTag; label: string }[] = [
  { key: "high_stress", label: "高压/赶工" },
  { key: "travel", label: "出差/换水土" },
  { key: "dust_fumes", label: "环境灰尘/油烟多" },
];

interface CycleSectionProps {
  open: boolean;
  onToggleOpen: () => void;
  phase: CyclePhase | null;
  symptoms: CycleSymptom[];
  onSelectPhase: (next: CyclePhase | null) => void;
  onToggleSymptom: (symptom: CycleSymptom) => void;
}

export function CycleSection({
  open,
  onToggleOpen,
  phase,
  symptoms,
  onSelectPhase,
  onToggleSymptom,
}: CycleSectionProps) {
  const showSymptoms = phase != null && phase !== "unclear" && phase !== "declined";
  const phaseLabel = CYCLE_PHASES.find((item) => item.key === phase)?.label;
  const summaryText = phaseLabel
    ? `已选：${phaseLabel}${symptoms.length > 0 ? ` · ${symptoms.length} 项体感` : ""}`
    : "需要观察周期同步变化时再展开";

  return (
    <section className={open ? optionalCardOpenClass : optionalCardClosedClass}>
      <button
        type="button"
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 text-left"
        aria-expanded={open}
        aria-controls="cycle-section-panel"
        onClick={onToggleOpen}
      >
        <div>
          <span className="block font-serif text-xl font-bold leading-snug text-ink sm:text-2xl">
            生理周期
          </span>
          <span
            className={`mt-1 block text-sm leading-relaxed ${
              phaseLabel ? "font-medium text-purple" : "text-muted"
            }`}
          >
            {summaryText}
          </span>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-cream px-3.5 py-1.5 text-sm font-bold text-purple">
          {open ? "收起" : "展开"}
        </span>
      </button>

      {open ? (
        <div id="cycle-section-panel" className="mt-4 border-t border-line/80 pt-4">
          <p className="text-sm font-bold text-ink">当前所处阶段</p>
          <p className={`mt-1 ${helperTextClass}`}>再次点击可取消，留空表示这天未记录。</p>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="生理周期阶段">
            {CYCLE_PHASES.map((option) => {
              const checked = phase === option.key;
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
                  onClick={() => onSelectPhase(checked ? null : option.key)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {showSymptoms ? (
            <div className="mt-4 rounded-xl bg-cream/80 p-4">
              <p className="text-sm font-bold text-ink">伴随体感（选填，可多选）</p>
              <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="伴随体感">
                {CYCLE_SYMPTOMS.map((option) => {
                  const selected = symptoms.includes(option.key);
                  return (
                    <button
                      key={option.key}
                      type="button"
                      className={selected ? chipActiveClass : chipClass}
                      aria-pressed={selected}
                      onClick={() => onToggleSymptom(option.key)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

interface TriggersSectionProps {
  open: boolean;
  onToggleOpen: () => void;
  mode: TriggerMode;
  tags: TriggerTag[];
  note: string;
  onToggleTag: (tag: TriggerTag) => void;
  onToggleMode: (mode: Exclude<TriggerMode, "tags">) => void;
  onChangeNote: (next: string) => void;
}

export function TriggersSection({
  open,
  onToggleOpen,
  mode,
  tags,
  note,
  onToggleTag,
  onToggleMode,
  onChangeNote,
}: TriggersSectionProps) {
  const filled = mode !== "tags" || tags.length > 0 || note.trim().length > 0;
  const summary =
    mode === "none"
      ? "已选：无明显特殊情况"
      : mode === "unclear"
        ? "已选：记不清"
        : tags.length > 0 || note.trim().length > 0
          ? `已记 ${tags.length} 项${note.trim().length > 0 ? "及备注" : ""}`
          : "有暴晒、高压、出差等变化时再展开";

  return (
    <section className={open ? optionalCardOpenClass : optionalCardClosedClass}>
      <button
        type="button"
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 text-left"
        aria-expanded={open}
        aria-controls="triggers-section-panel"
        onClick={onToggleOpen}
      >
        <div>
          <span className="block font-serif text-xl font-bold leading-snug text-ink sm:text-2xl">
            环境与生活触发事件
          </span>
          <span
            className={`mt-1 block text-sm leading-relaxed ${
              filled ? "font-medium text-purple" : "text-muted"
            }`}
          >
            {summary}
          </span>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-cream px-3.5 py-1.5 text-sm font-bold text-purple">
          {open ? "收起" : "展开"}
        </span>
      </button>

      {open ? (
        <div id="triggers-section-panel" className="mt-4 border-t border-line/80 pt-4">
          <p className={helperTextClass}>
            仅帮自己回看“这天发生了什么”，不代表一定会导致皮肤变化。
          </p>

          <p className="mt-4 text-sm font-bold text-ink">环境与接触</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="环境与接触标签">
            {ENV_TRIGGERS.map((option) => {
              const selected = mode === "tags" && tags.includes(option.key);
              return (
                <button
                  key={option.key}
                  type="button"
                  className={selected ? chipActiveClass : chipClass}
                  aria-pressed={selected}
                  onClick={() => onToggleTag(option.key)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-sm font-bold text-ink">生活变动</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="生活变动标签">
            {LIFE_TRIGGERS.map((option) => {
              const selected = mode === "tags" && tags.includes(option.key);
              return (
                <button
                  key={option.key}
                  type="button"
                  className={selected ? chipActiveClass : chipClass}
                  aria-pressed={selected}
                  onClick={() => onToggleTag(option.key)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-line/70 pt-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="触发事件回答方式">
              <button
                type="button"
                className={mode === "none" ? altChipActiveClass : altChipClass}
                aria-pressed={mode === "none"}
                onClick={() => onToggleMode("none")}
              >
                无明显特殊情况
              </button>
              <button
                type="button"
                className={mode === "unclear" ? altChipActiveClass : altChipClass}
                aria-pressed={mode === "unclear"}
                onClick={() => onToggleMode("unclear")}
              >
                记不清
              </button>
            </div>
            <p className={`mt-2 ${helperTextClass}`}>
              「无明显特殊情况」和「记不清」与上面的标签和备注互斥。
            </p>
          </div>

          <label className="mt-4 block">
            <span className="flex items-center justify-between text-sm font-bold text-ink">
              <span>简短备注（选填）</span>
              {note.length > 0 ? (
                <span className="font-normal text-muted">{note.length} / 100</span>
              ) : null}
            </span>
            <input
              className={`mt-2 block w-full ${inputClass}`}
              type="text"
              maxLength={100}
              placeholder="如：户外暴晒两小时、换了酒店枕头"
              value={note}
              aria-label="触发事件补充备注"
              onChange={(event) => onChangeNote(event.target.value)}
            />
          </label>
        </div>
      ) : null}
    </section>
  );
}
