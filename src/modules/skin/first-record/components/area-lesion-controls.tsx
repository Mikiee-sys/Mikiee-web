"use client";

import { useId, useState } from "react";
import {
  RANGE_LEVELS,
  applyMinus,
  applyPlus,
  applyRange,
  applyTyped,
  cellInputValue,
  cellStatusLabel,
  lesionTypes,
  recordAreas,
  toggleUncertain,
  type AreaId,
  type CountCell,
  type LesionId,
  type LesionInputMode,
} from "../lib/first-record";

export function LesionMark({ id }: { id: LesionId }) {
  const common = "h-6 w-6 shrink-0";
  if (id === "closed") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={common}>
        <circle cx="12" cy="12" r="5" fill="none" stroke="var(--color-purple)" strokeWidth="2" />
      </svg>
    );
  }
  if (id === "blackhead") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={common}>
        <circle cx="12" cy="12" r="3.5" fill="var(--color-ink)" />
      </svg>
    );
  }
  if (id === "red") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={common}>
        <circle cx="12" cy="12" r="6" fill="none" stroke="var(--color-purple)" strokeWidth="2" />
        <circle cx="12" cy="12" r="2" fill="var(--color-yellow)" />
      </svg>
    );
  }
  if (id === "pustule") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={common}>
        <circle cx="12" cy="12" r="6" fill="var(--color-chip)" stroke="var(--color-purple)" strokeWidth="2" />
        <circle cx="12" cy="12" r="2" fill="var(--color-paper)" stroke="var(--color-purple)" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={common}>
      <circle cx="12" cy="12" r="7" fill="none" stroke="var(--color-purple)" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="var(--color-purple)" strokeWidth="2" />
    </svg>
  );
}

export function AreaButton({
  id,
  selected,
  onSelect,
}: {
  id: AreaId;
  selected: boolean;
  onSelect: (id: AreaId) => void;
}) {
  const area = recordAreas.find((item) => item.id === id);
  if (!area) return null;
  const side = "side" in area ? area.side : null;
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={
        selected
          ? "flex min-h-16 w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-md border-2 border-purple bg-chip px-2 py-2 text-purple"
          : "flex min-h-16 w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-md border border-line bg-paper px-2 py-2 text-ink hover:border-purple"
      }
      onClick={() => onSelect(id)}
    >
      <span aria-hidden="true" className="mb-1 h-1 w-6 bg-yellow" />
      <span className="text-base font-bold leading-snug">{area.label}</span>
      {side ? <span className="text-xs leading-snug">{side}</span> : null}
    </button>
  );
}

export function FaceAreaGrid({
  selectedAreaId,
  onSelect,
}: {
  selectedAreaId: AreaId;
  onSelect: (id: AreaId) => void;
}) {
  return (
    <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-2">
      <span />
      <AreaButton id="forehead" selected={selectedAreaId === "forehead"} onSelect={onSelect} />
      <span />
      <AreaButton id="leftCheek" selected={selectedAreaId === "leftCheek"} onSelect={onSelect} />
      <AreaButton id="nose" selected={selectedAreaId === "nose"} onSelect={onSelect} />
      <AreaButton id="rightCheek" selected={selectedAreaId === "rightCheek"} onSelect={onSelect} />
      <span />
      <AreaButton id="chin" selected={selectedAreaId === "chin"} onSelect={onSelect} />
      <span />
    </div>
  );
}

export function LesionCellCard({
  areaLabel,
  lesionId,
  lesionLabel,
  inputMode,
  description,
  cell,
  onChange,
}: {
  areaLabel: string;
  lesionId: LesionId;
  lesionLabel: string;
  inputMode: LesionInputMode;
  description: string;
  cell: CountCell;
  onChange: (next: CountCell) => void;
}) {
  const inputId = useId();
  const statusId = useId();
  const hintId = useId();
  const [hintOpen, setHintOpen] = useState(false);

  const status = cellStatusLabel(cell);
  const dataValue =
    cell.kind === "count"
      ? String(cell.value)
      : cell.kind === "range"
        ? cell.level
        : "";

  return (
    <div
      className="min-w-0 rounded-lg border border-line bg-paper p-3"
      data-record-cell={`${areaLabel}:${lesionLabel}`}
      data-input-mode={inputMode}
      data-status={cell.kind}
      data-value={dataValue}
    >
      <div className="flex flex-wrap items-center gap-2">
        <LesionMark id={lesionId} />
        <span className="font-bold text-ink" id={`${inputId}-name`}>
          {lesionLabel}
        </span>
        <button
          type="button"
          aria-expanded={hintOpen}
          aria-controls={hintId}
          aria-label={`查看${lesionLabel}形态说明`}
          onClick={() => setHintOpen((prev) => !prev)}
          className="inline-grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-cream text-sm font-bold text-purple hover:border-purple"
        >
          ?
        </button>
        <span id={statusId} className="ml-auto text-sm font-bold text-purple sm:text-base">
          {status}
        </span>
      </div>

      {hintOpen ? (
        <p
          id={hintId}
          className="mt-2 rounded-md bg-cream px-3 py-2 text-sm leading-relaxed text-ink"
        >
          {description}
        </p>
      ) : null}

      {inputMode === "range" ? (
        <div
          role="group"
          aria-labelledby={`${inputId}-name`}
          aria-describedby={statusId}
          className="mt-3 flex flex-wrap items-center gap-2"
        >
          {RANGE_LEVELS.map((opt) => {
            const active = cell.kind === "range" && cell.level === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                aria-label={`${areaLabel}${lesionLabel}${opt.label}`}
                title={opt.hint}
                onClick={() => onChange(applyRange(cell, opt.id))}
                className={
                  active
                    ? "inline-flex min-h-11 cursor-pointer items-center rounded-md border-2 border-purple bg-chip px-3.5 py-1.5 text-base font-bold text-purple"
                    : "inline-flex min-h-11 cursor-pointer items-center rounded-md border border-line bg-cream px-3.5 py-1.5 text-base font-bold text-ink hover:border-purple"
                }
              >
                {opt.label}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={cell.kind === "uncertain"}
            aria-label={`${areaLabel}${lesionLabel}不确定`}
            className={
              cell.kind === "uncertain"
                ? "inline-flex min-h-11 cursor-pointer items-center rounded-md border-2 border-purple bg-yellow px-3 py-1.5 text-base font-bold text-purple"
                : "inline-flex min-h-11 cursor-pointer items-center rounded-md bg-chip px-3 py-1.5 text-base font-bold text-ink hover:text-purple"
            }
            onClick={() => onChange(toggleUncertain(cell))}
          >
            不确定
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-md bg-purple text-2xl font-bold text-cream hover:bg-purple-deep"
            aria-label={`${areaLabel}${lesionLabel}减少`}
            onClick={() => onChange(applyMinus(cell))}
          >
            −
          </button>
          <input
            id={inputId}
            aria-labelledby={`${inputId}-name`}
            aria-describedby={statusId}
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="done"
            placeholder={cell.kind === "uncertain" ? "不确定" : "未填"}
            value={cellInputValue(cell)}
            onChange={(event) => {
              const next = applyTyped(event.target.value);
              if (next) onChange(next);
            }}
            className="h-12 w-20 min-w-0 rounded-md border border-line bg-cream text-center text-2xl font-bold text-ink"
          />
          <button
            type="button"
            className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-md bg-purple text-2xl font-bold text-cream hover:bg-purple-deep"
            aria-label={`${areaLabel}${lesionLabel}增加`}
            onClick={() => onChange(applyPlus(cell))}
          >
            +
          </button>
          <button
            type="button"
            aria-pressed={cell.kind === "uncertain"}
            aria-label={`${areaLabel}${lesionLabel}不确定`}
            className={
              cell.kind === "uncertain"
                ? "inline-flex min-h-12 cursor-pointer items-center rounded-md border-2 border-purple bg-yellow px-3 font-bold text-purple"
                : "inline-flex min-h-12 cursor-pointer items-center rounded-md bg-chip px-3 font-bold text-ink hover:text-purple"
            }
            onClick={() => onChange(toggleUncertain(cell))}
          >
            不确定
          </button>
        </div>
      )}
    </div>
  );
}

export function AreaLesionList({
  areaLabel,
  areaCells,
  onUpdateCell,
}: {
  areaLabel: string;
  areaCells: Record<LesionId, CountCell>;
  onUpdateCell: (lesionId: LesionId, next: CountCell) => void;
}) {
  return (
    <div className="grid gap-3">
      {lesionTypes.map((lesion) => (
        <LesionCellCard
          key={lesion.id}
          areaLabel={areaLabel}
          lesionId={lesion.id}
          lesionLabel={lesion.label}
          inputMode={lesion.inputMode}
          description={lesion.description}
          cell={areaCells[lesion.id]}
          onChange={(next) => onUpdateCell(lesion.id, next)}
        />
      ))}
    </div>
  );
}
