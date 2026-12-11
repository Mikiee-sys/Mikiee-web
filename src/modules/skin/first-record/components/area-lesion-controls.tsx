"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { LiquidSegmentedTrack } from "@/shared/components/liquid-pagination";
import { trackOpticalGlare } from "@/shared/content/ui";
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
        <circle cx="12" cy="12" r="5" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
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
        <circle cx="12" cy="12" r="6" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
        <circle cx="12" cy="12" r="2" fill="var(--color-accent)" />
      </svg>
    );
  }
  if (id === "pustule") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={common}>
        <circle cx="12" cy="12" r="6" fill="var(--color-mist)" stroke="var(--color-primary)" strokeWidth="2" />
        <circle cx="12" cy="12" r="2" fill="var(--color-surface)" stroke="var(--color-primary)" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={common}>
      <circle cx="12" cy="12" r="7" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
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
      onPointerMove={trackOpticalGlare}
      className={
        selected
          ? "flex min-h-14 w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-2xl bg-primary px-2.5 py-2 text-surface shadow-[0_2px_10px_rgba(0,102,204,0.24)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.96]"
          : "optical-glass-btn flex min-h-14 w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-2xl px-2.5 py-2 text-ink"
      }
      onClick={() => onSelect(id)}
    >
      <span className="text-[0.9375rem] font-semibold leading-snug">{area.label}</span>
      {side ? (
        <span className={`text-[11px] leading-snug ${selected ? "text-surface/80" : "text-ink-muted"}`}>
          {side}
        </span>
      ) : null}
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
    <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-2.5">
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
      className="min-w-0 rounded-2xl bg-surface p-4 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.03),0_6px_18px_rgba(0,0,0,0.02)]"
      data-record-cell={`${areaLabel}:${lesionLabel}`}
      data-input-mode={inputMode}
      data-status={cell.kind}
      data-value={dataValue}
    >
      <div className="flex flex-wrap items-center gap-2">
        <LesionMark id={lesionId} />
        <span className="font-semibold text-ink" id={`${inputId}-name`}>
          {lesionLabel}
        </span>
        <button
          type="button"
          aria-expanded={hintOpen}
          aria-controls={hintId}
          aria-label={`查看${lesionLabel}形态说明`}
          onClick={() => setHintOpen((prev) => !prev)}
          onPointerMove={trackOpticalGlare}
          className="optical-glass-orb inline-grid size-7 shrink-0 cursor-pointer place-items-center text-xs font-semibold text-primary"
        >
          <span>?</span>
        </button>
        <span
          id={statusId}
          className="ml-auto rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold tabular-nums text-primary"
        >
          {status}
        </span>
      </div>

      {hintOpen ? (
        <p
          id={hintId}
          className="mt-2.5 rounded-xl bg-canvas px-3.5 py-2.5 text-[0.875rem] leading-relaxed text-ink-muted"
        >
          {description}
        </p>
      ) : null}

      {inputMode === "range" ? (
        <div className="mt-3">
          <LiquidSegmentedTrack
            ariaLabelledBy={`${inputId}-name`}
            ariaDescribedBy={statusId}
            activeId={
              cell.kind === "range"
                ? cell.level
                : cell.kind === "uncertain"
                  ? "uncertain"
                  : null
            }
            options={[
              ...RANGE_LEVELS.map((opt) => ({
                id: opt.id,
                label: opt.label,
                ariaLabel: `${areaLabel}${lesionLabel}${opt.label}`,
                title: opt.hint,
              })),
              {
                id: "uncertain",
                label: "不确定",
                ariaLabel: `${areaLabel}${lesionLabel}不确定`,
              },
            ]}
            onSelect={(id) => {
              if (id === "uncertain") {
                onChange(toggleUncertain(cell));
                return;
              }
              const matched = RANGE_LEVELS.find((item) => item.id === id);
              if (matched) onChange(applyRange(cell, matched.id));
            }}
          />
        </div>
      ) : (
        <LiquidCountTrack
          inputId={inputId}
          statusId={statusId}
          areaLabel={areaLabel}
          lesionLabel={lesionLabel}
          cell={cell}
          onChange={onChange}
        />
      )}
    </div>
  );
}

function LiquidCountTrack({
  inputId,
  statusId,
  areaLabel,
  lesionLabel,
  cell,
  onChange,
}: {
  inputId: string;
  statusId: string;
  areaLabel: string;
  lesionLabel: string;
  cell: CountCell;
  onChange: (next: CountCell) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const countGroupRef = useRef<HTMLDivElement>(null);
  const uncertainRef = useRef<HTMLButtonElement>(null);
  const hadActiveRef = useRef(false);

  const activeKind =
    cell.kind === "count"
      ? "count"
      : cell.kind === "uncertain"
        ? "uncertain"
        : null;

  const syncPill = useCallback(
    (instant: boolean) => {
      const pill = pillRef.current;
      if (!pill) return;
      const targetEl =
        activeKind === "count"
          ? countGroupRef.current
          : activeKind === "uncertain"
            ? uncertainRef.current
            : null;

      if (!targetEl) {
        pill.style.opacity = "0";
        hadActiveRef.current = false;
        return;
      }

      const shouldSnap = instant || !hadActiveRef.current;
      if (shouldSnap) pill.style.transition = "none";
      pill.style.width = `${targetEl.offsetWidth}px`;
      pill.style.transform = `translateX(${targetEl.offsetLeft}px)`;
      pill.style.opacity = "1";
      if (shouldSnap) {
        pill.getBoundingClientRect();
        pill.style.transition = "";
      }
      hadActiveRef.current = true;
    },
    [activeKind],
  );

  useLayoutEffect(() => {
    syncPill(false);
  }, [syncPill]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const handleResize = () => syncPill(true);
    window.addEventListener("resize", handleResize);
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncPill(true))
        : null;
    observer?.observe(track);
    return () => {
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [syncPill]);

  return (
    <div className="mt-3">
      <div ref={trackRef} className="liquid-pagination max-w-full gap-1">
        <span
          ref={pillRef}
          aria-hidden="true"
          className="liquid-pagination__pill"
          style={{ opacity: 0 }}
        />

        <div
          ref={countGroupRef}
          className="relative z-2 inline-flex items-center"
        >
          <button
            type="button"
            className="liquid-pagination__btn px-2.5 text-lg"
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
            placeholder={cell.kind === "uncertain" ? "—" : "未填"}
            value={cellInputValue(cell)}
            onChange={(event) => {
              const next = applyTyped(event.target.value);
              if (next) onChange(next);
            }}
            className="h-9 w-14 min-w-0 bg-transparent text-center text-base font-semibold tabular-nums text-ink placeholder:text-xs placeholder:font-normal placeholder:text-ink-muted"
          />
          <button
            type="button"
            className="liquid-pagination__btn px-2.5 text-lg"
            aria-label={`${areaLabel}${lesionLabel}增加`}
            onClick={() => onChange(applyPlus(cell))}
          >
            +
          </button>
        </div>

        <span
          aria-hidden="true"
          className="relative z-2 mx-0.5 h-5 w-px bg-black/[0.08]"
        />

        <button
          ref={uncertainRef}
          type="button"
          aria-pressed={cell.kind === "uncertain"}
          aria-label={`${areaLabel}${lesionLabel}不确定`}
          className={`liquid-pagination__btn px-3.5 ${
            cell.kind === "uncertain" ? "is-active" : ""
          }`.trim()}
          onClick={() => onChange(toggleUncertain(cell))}
        >
          不确定
        </button>
      </div>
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
