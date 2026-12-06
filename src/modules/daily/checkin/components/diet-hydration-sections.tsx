"use client";

import type { DietTag, HydrationLevel } from "../../shared/lib/types";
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

export type DietMode = "tags" | "usual" | "unclear" | "declined";

const DIET_GROUPS: {
  id: string;
  title: string;
  ariaLabel: string;
  items: { key: DietTag; label: string }[];
}[] = [
  {
    id: "sugar-drinks",
    title: "糖分与饮品",
    ariaLabel: "糖分与饮品标签",
    items: [
      { key: "sweet_drink", label: "奶茶 / 含糖饮料" },
      { key: "dessert", label: "甜点 / 糕点 / 糖果" },
      { key: "refined_carb", label: "精制碳水偏多" },
      { key: "caffeine", label: "咖啡 / 浓茶" },
      { key: "alcohol", label: "酒精饮品" },
    ],
  },
  {
    id: "ingredients-cooking",
    title: "常见关注食材与烹调",
    ariaLabel: "常见关注食材与烹调标签",
    items: [
      { key: "milk", label: "牛奶（纯奶/低脂/脱脂）" },
      { key: "fermented_dairy", label: "酸奶 / 芝士 / 奶油" },
      { key: "fried_bbq", label: "油炸 / 烧烤" },
      { key: "spicy", label: "辛辣 / 麻辣" },
      { key: "heavy_oil_salt", label: "重油 / 高盐" },
      { key: "whey_protein", label: "乳清蛋白粉" },
    ],
  },
  {
    id: "rhythm-context",
    title: "进食节奏与场景",
    ariaLabel: "进食节奏与场景标签",
    items: [
      { key: "late_eating", label: "睡前 2 小时内进食" },
      { key: "irregular_meals", label: "进餐不规律 / 漏餐" },
      { key: "overfull_meal", label: "单餐明显偏饱" },
      { key: "eating_out", label: "外食 / 聚餐偏多" },
    ],
  },
];

const HYDRATION_OPTIONS: { key: HydrationLevel; label: string; isAlt?: boolean }[] = [
  { key: "almost_none", label: "几乎没喝" },
  { key: "cups_1_3", label: "1–3 杯" },
  { key: "cups_4_6", label: "4–6 杯" },
  { key: "cups_7_8", label: "7–8 杯" },
  { key: "cups_over_8", label: "8 杯以上" },
  { key: "unclear", label: "记不清", isAlt: true },
];

interface DietSectionProps {
  mode: DietMode;
  tags: DietTag[];
  note: string;
  onToggleTag: (tag: DietTag) => void;
  onToggleMode: (mode: Exclude<DietMode, "tags">) => void;
  onChangeNote: (next: string) => void;
}

export function DietSection({
  mode,
  tags,
  note,
  onToggleTag,
  onToggleMode,
  onChangeNote,
}: DietSectionProps) {
  const filled = mode !== "tags" || tags.length > 0 || note.trim().length > 0;
  const badgeText =
    mode === "usual"
      ? "和平常差不多"
      : mode === "unclear"
        ? "记不清"
        : mode === "declined"
          ? "暂不回答"
          : tags.length > 0
            ? `已选 ${tags.length} 项`
            : note.trim().length > 0
              ? "已写备注"
              : "可留空";

  return (
    <section id="sec-diet" className={checkinCardClass}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl leading-snug">饮食</h2>
          <p className={`mt-1.5 ${helperTextClass}`}>
            按饮品、食材与进食节奏记录客观特征，不算卡路里，也不评判好坏。可多选。
          </p>
        </div>
        <span className={filled ? statusBadgeFilledClass : statusBadgeIdleClass}>{badgeText}</span>
      </div>

      <div className="mt-4 grid gap-4">
        {DIET_GROUPS.map((group) => (
          <div key={group.id}>
            <p className="text-sm font-bold text-ink">{group.title}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={group.ariaLabel}>
              {group.items.map((option) => {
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
          </div>
        ))}
      </div>

      <div className="mt-4 border-t border-line/70 pt-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="饮食回答方式">
          <button
            type="button"
            className={mode === "usual" ? altChipActiveClass : altChipClass}
            aria-pressed={mode === "usual"}
            onClick={() => onToggleMode("usual")}
          >
            和平常差不多
          </button>
          <button
            type="button"
            className={mode === "unclear" ? altChipActiveClass : altChipClass}
            aria-pressed={mode === "unclear"}
            onClick={() => onToggleMode("unclear")}
          >
            记不清
          </button>
          <button
            type="button"
            className={mode === "declined" ? altChipActiveClass : altChipClass}
            aria-pressed={mode === "declined"}
            onClick={() => onToggleMode("declined")}
          >
            暂不回答
          </button>
        </div>
        <p className={`mt-2 ${helperTextClass}`}>
          「和平常差不多」「记不清」「暂不回答」三项互相互斥，也与上面的具体标签和备注互斥。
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
          placeholder="如：下午喝了一杯甜饮、晚上聚餐偏油"
          value={note}
          aria-label="饮食补充备注"
          onChange={(event) => onChangeNote(event.target.value)}
        />
      </label>
    </section>
  );
}

interface HydrationSectionProps {
  level: HydrationLevel | null;
  onSelect: (next: HydrationLevel | null) => void;
}

export function HydrationSection({ level, onSelect }: HydrationSectionProps) {
  const currentLabel = HYDRATION_OPTIONS.find((item) => item.key === level)?.label;

  return (
    <section id="sec-hydration" className={checkinCardClass}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl leading-snug">饮水量</h2>
          <p className={`mt-1.5 ${helperTextClass}`}>
            按约 250ml / 杯估算，凭大致印象点选即可。再次点击可取消。
          </p>
        </div>
        <span className={currentLabel ? statusBadgeFilledClass : statusBadgeIdleClass}>
          {currentLabel ?? "可留空"}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="当天饮水量">
        {HYDRATION_OPTIONS.map((option) => {
          const checked = level === option.key;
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
              onClick={() => onSelect(checked ? null : option.key)}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <p className={`mt-3 ${helperTextClass}`}>
        留空表示这天没有记饮水，不会当成没喝水；选「几乎没喝」才会明确记为偏低。
      </p>
    </section>
  );
}
