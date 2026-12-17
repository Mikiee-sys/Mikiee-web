"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef } from "react";
import {
  applyMinus,
  applyPlus,
  applyTyped,
  cellInputValue,
  cellStatusLabel,
  countGaps,
  lesionTypes,
  recordAreas,
  toggleUncertain,
  tZoneRollup,
  type AreaId,
  type CellMap,
  type CountCell,
  type LesionId,
} from "../lib/first-record";
import { useResumePreview } from "../../profile-wizard/components/preview-provider";
import { useRecordDraft, type LocalPhoto } from "./record-draft";
import { OpticalBackLink } from "@/shared/components/optical-back-link";
import {
  labels,
  primaryButtonClass,
  quietLinkClass,
  trackOpticalGlare,
} from "@/shared/content/ui";

const lossNote =
  "刷新或关闭页面后，这次输入可能会丢失。这里没有保存成正式档案。";

function LesionMark({ id }: { id: LesionId }) {
  const common = "size-5 shrink-0 text-ink-muted";
  if (id === "closed") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={common}
      >
        <circle cx="12" cy="12" r="5" />
      </svg>
    );
  }
  if (id === "blackhead") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={common}
      >
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    );
  }
  if (id === "red") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5 shrink-0"
      >
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" fill="var(--color-accent)" />
      </svg>
    );
  }
  if (id === "pustule") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5 shrink-0"
      >
        <circle cx="12" cy="12" r="6.5" fill="var(--color-accent-soft)" />
        <circle cx="12" cy="12" r="2.2" fill="var(--color-surface)" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-primary)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
    >
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3.5" />
    </svg>
  );
}

function summarizeAreaCells(areaCells: Record<LesionId, CountCell>) {
  let filled = 0;
  let uncertain = 0;
  for (const lesion of lesionTypes) {
    const cell = areaCells[lesion.id];
    if (cell.kind === "count") filled += 1;
    else if (cell.kind === "uncertain") uncertain += 1;
  }
  if (filled === 0 && uncertain === 0) return "未填";
  const parts: string[] = [];
  if (filled > 0) parts.push(`已填 ${filled}`);
  if (uncertain > 0) parts.push(`不确定 ${uncertain}`);
  return parts.join(" · ");
}

function AreaButton({
  id,
  selected,
  summary,
  onSelect,
}: {
  id: AreaId;
  selected: boolean;
  summary: string;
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
          ? "flex min-h-[4.25rem] w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-[10px] bg-surface px-2.5 py-2 text-ink shadow-[0_2px_8px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.04] transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.96]"
          : "flex min-h-[4.25rem] w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-[10px] px-2.5 py-2 text-ink-muted transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/60 hover:text-ink active:scale-[0.96]"
      }
      onClick={() => onSelect(id)}
    >
      <span
        className={`text-[0.9375rem] font-medium leading-snug tracking-[-0.01em] ${
          selected ? "text-primary" : ""
        }`}
      >
        {area.label}
      </span>
      {side ? (
        <span className="text-[0.75rem] leading-snug text-ink-muted">
          {side}
        </span>
      ) : null}
      <span
        className={`mt-1 text-[0.75rem] leading-none tabular-nums ${
          selected ? "font-medium text-ink" : "text-ink-muted"
        }`}
      >
        {summary}
      </span>
    </button>
  );
}

function statusPillClass(cell: CountCell): string {
  if (cell.kind === "count") {
    return "inline-flex items-center rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium tabular-nums text-primary";
  }
  if (cell.kind === "uncertain") {
    return "inline-flex items-center rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-ink";
  }
  return "inline-flex items-center rounded-full bg-black/[0.045] px-2.5 py-0.5 text-xs font-medium text-ink-muted";
}

function quickCountItems(cell: CountCell): (number | "...")[] {
  if (cell.kind === "count" && cell.value > 5) {
    return [0, 1, 2, 3, "...", cell.value];
  }
  return [0, 1, 2, 3, 4, 5];
}

function CounterRow({
  areaLabel,
  lesionId,
  lesionLabel,
  cell,
  onChange,
}: {
  areaLabel: string;
  lesionId: LesionId;
  lesionLabel: string;
  cell: CountCell;
  onChange: (next: CountCell) => void;
}) {
  const inputId = useId();
  const statusId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const hasMountedRef = useRef(false);
  const status = cellStatusLabel(cell);
  const quickItems = quickCountItems(cell);
  const activeCount = cell.kind === "count" ? cell.value : null;

  const syncCountPill = useCallback((instant: boolean) => {
    const track = trackRef.current;
    const pill = pillRef.current;
    if (!track || !pill) return;
    const activeBtn = track.querySelector<HTMLButtonElement>(
      ".liquid-pagination__btn.is-active",
    );
    if (!activeBtn) {
      pill.style.opacity = "0";
      return;
    }
    if (instant) pill.style.transition = "none";
    pill.style.opacity = "1";
    pill.style.width = `${activeBtn.offsetWidth}px`;
    pill.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
    if (instant) {
      pill.getBoundingClientRect();
      pill.style.transition = "";
    }
  }, []);

  useLayoutEffect(() => {
    syncCountPill(!hasMountedRef.current);
    hasMountedRef.current = true;
  }, [activeCount, syncCountPill]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const handleResize = () => syncCountPill(true);
    window.addEventListener("resize", handleResize);
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncCountPill(true))
        : null;
    observer?.observe(track);
    return () => {
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [syncCountPill]);

  return (
    <div
      className="flex min-w-0 flex-col justify-between gap-3 px-4 py-3.5 transition-colors duration-200 hover:bg-black/[0.015] lg:flex-row lg:items-center sm:px-5"
      data-record-cell={`${areaLabel}:${lesionLabel}`}
      data-status={cell.kind}
      data-value={cell.kind === "count" ? String(cell.value) : ""}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-black/[0.035]">
          <LesionMark id={lesionId} />
        </span>
        <span className="text-[0.9375rem] font-medium text-ink" id={`${inputId}-name`}>
          {lesionLabel}
        </span>
        <span id={statusId} className={statusPillClass(cell)}>
          {status}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pl-11 lg:pl-0">
        <div
          ref={trackRef}
          className="liquid-pagination"
          role="group"
          aria-label={`${areaLabel}${lesionLabel}数量选择`}
        >
          <span
            ref={pillRef}
            aria-hidden="true"
            className="liquid-pagination__pill"
            style={{ opacity: 0 }}
          />
          <button
            type="button"
            className="liquid-pagination__btn"
            aria-label={`${areaLabel}${lesionLabel}减少`}
            onClick={() => onChange(applyMinus(cell))}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          {quickItems.map((item, index) =>
            item === "..." ? (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="liquid-pagination__ellipsis"
              >
                ···
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-pressed={activeCount === item}
                className={`liquid-pagination__btn ${
                  activeCount === item ? "is-active" : ""
                }`.trim()}
                onClick={() => onChange({ kind: "count", value: item })}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            className="liquid-pagination__btn"
            aria-label={`${areaLabel}${lesionLabel}增加`}
            onClick={() => onChange(applyPlus(cell))}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>

        <input
          id={inputId}
          aria-labelledby={`${inputId}-name`}
          aria-describedby={statusId}
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          placeholder={cell.kind === "uncertain" ? "不确定" : "直填"}
          value={cellInputValue(cell)}
          onChange={(event) => {
            const next = applyTyped(event.target.value);
            if (next) onChange(next);
          }}
          className="h-10 w-16 min-w-0 rounded-full border border-black/[0.08] bg-black/[0.03] px-2 text-center text-[0.9375rem] font-semibold tabular-nums text-ink transition-colors duration-200 placeholder:text-xs placeholder:font-normal placeholder:text-ink-muted focus:border-primary/40 focus:bg-surface"
        />

        <button
          type="button"
          aria-pressed={cell.kind === "uncertain"}
          aria-label={`${areaLabel}${lesionLabel}不确定`}
          onPointerMove={trackOpticalGlare}
          className={
            cell.kind === "uncertain"
              ? "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-accent/35 bg-accent-soft px-3.5 text-sm font-medium text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_8px_rgba(224,122,95,0.14)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.96] active:duration-90"
              : "optical-glass-btn inline-flex min-h-10 cursor-pointer items-center px-3.5 text-sm font-medium text-ink-muted hover:text-ink"
          }
          onClick={() => onChange(toggleUncertain(cell))}
        >
          <span>不确定</span>
        </button>
      </div>
    </div>
  );
}

function PhotoPreview({
  photos,
  onRemove,
}: {
  photos: LocalPhoto[];
  onRemove: (id: string) => void;
}) {
  if (photos.length === 0) return null;
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
      {photos.map((photo) => (
        <li
          key={photo.id}
          className="min-w-0 rounded-2xl bg-surface p-3 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
        >
          {/* Local blob preview only. The object URL is revoked when removed. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt=""
            className="max-h-48 w-full rounded-xl bg-black/[0.02] object-contain"
          />
          <button
            type="button"
            onPointerMove={trackOpticalGlare}
            className={`${quietLinkClass} mt-3 w-full`}
            onClick={() => onRemove(photo.id)}
          >
            <span>移除这张预览</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function FirstRecord() {
  const { draft, setDraft } = useRecordDraft();
  const resumePreview = useResumePreview();
  const area = recordAreas.find((item) => item.id === draft.areaId) ?? recordAreas[0];
  const gaps = countGaps(draft.cells);

  useLayoutEffect(() => {
    if (draft.view !== "summary") return;
    window.scrollTo(0, 0);
  }, [draft.view]);

  const updateCell = (lesionId: LesionId, next: CountCell) => {
    setDraft((current) => ({
      ...current,
      cells: {
        ...current.cells,
        [area.id]: { ...current.cells[area.id], [lesionId]: next },
      },
    }));
  };

  return (
    <>
      <a className="skip-link" href="#record-main">
        {labels.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-canvas/75 backdrop-blur-2xl backdrop-saturate-180 shadow-[inset_0_-1px_0_rgba(255,255,255,0.6)]">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
          <OpticalBackLink href="/" onClick={resumePreview} label="返回问卷" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3.5 py-1 text-xs font-medium text-ink ring-1 ring-black/[0.05] backdrop-blur-xl shadow-[0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.8)]">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            首次记录
          </span>
        </div>
      </header>

      <main
        id="record-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-4xl min-w-0 px-5 py-9 sm:px-8 [overflow-anchor:none]"
      >
        <h1 className="font-sans text-[clamp(1.75rem,3.6vw,2.5rem)] font-semibold leading-tight tracking-[-0.025em] text-ink">
          建立我的首次记录
        </h1>
        <p className="mt-2.5 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-muted">
          只记现在已经有的，不记新长出来的。这不是诊断。看不清可以记不确定。
        </p>
        <div className="mt-4 flex max-w-2xl items-center gap-2.5 rounded-2xl border border-white/80 bg-white/65 px-4 py-3 text-[0.875rem] leading-relaxed text-ink ring-1 ring-black/[0.05] backdrop-blur-xl shadow-[0_1px_4px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.85)]">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
          <p className="font-medium">{lossNote}</p>
        </div>

        {draft.view === "summary" ? (
          <Summary
            cells={draft.cells}
            photoCount={draft.photos.length}
            gaps={gaps}
            onEdit={(areaId) =>
              setDraft((current) => ({ ...current, view: "edit", areaId }))
            }
            onBack={() => setDraft((current) => ({ ...current, view: "edit" }))}
          />
        ) : (
          <div key="edit-view" className="apple-enter">
            <section className="mt-8" aria-labelledby="face-heading">
              <div className="flex items-baseline justify-between gap-2 px-1">
                <h2
                  id="face-heading"
                  className="font-sans text-[1.125rem] font-semibold tracking-[-0.015em] text-ink"
                >
                  选择区域
                </h2>
                <span className="text-xs font-medium text-ink-muted">
                  T 区由额头与鼻子自动汇总
                </span>
              </div>
              <p className="mt-1 px-1 text-[0.875rem] text-ink-muted">
                左右以你自己为准：画面左侧是你的左脸颊。
              </p>

              <div className="mt-3 rounded-2xl bg-surface p-4 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-5">
                <div className="mx-auto max-w-md rounded-2xl bg-black/[0.04] p-1.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    <span />
                    <AreaButton
                      id="forehead"
                      selected={draft.areaId === "forehead"}
                      summary={summarizeAreaCells(draft.cells.forehead)}
                      onSelect={(areaId) =>
                        setDraft((current) => ({ ...current, areaId }))
                      }
                    />
                    <span />
                    <AreaButton
                      id="leftCheek"
                      selected={draft.areaId === "leftCheek"}
                      summary={summarizeAreaCells(draft.cells.leftCheek)}
                      onSelect={(areaId) =>
                        setDraft((current) => ({ ...current, areaId }))
                      }
                    />
                    <AreaButton
                      id="nose"
                      selected={draft.areaId === "nose"}
                      summary={summarizeAreaCells(draft.cells.nose)}
                      onSelect={(areaId) =>
                        setDraft((current) => ({ ...current, areaId }))
                      }
                    />
                    <AreaButton
                      id="rightCheek"
                      selected={draft.areaId === "rightCheek"}
                      summary={summarizeAreaCells(draft.cells.rightCheek)}
                      onSelect={(areaId) =>
                        setDraft((current) => ({ ...current, areaId }))
                      }
                    />
                    <span />
                    <AreaButton
                      id="chin"
                      selected={draft.areaId === "chin"}
                      summary={summarizeAreaCells(draft.cells.chin)}
                      onSelect={(areaId) =>
                        setDraft((current) => ({ ...current, areaId }))
                      }
                    />
                    <span />
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-9" aria-labelledby="count-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
                <h2
                  id="count-heading"
                  className="font-sans text-[1.125rem] font-semibold tracking-[-0.015em] text-ink"
                >
                  {area.label}
                  {"side" in area ? `（${area.side}）` : ""}
                </h2>
                <span className="text-xs font-medium text-ink-muted">
                  未填、明确的 0、不确定互不混淆
                </span>
              </div>

              <div className="mt-3 overflow-hidden rounded-2xl bg-surface ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)]">
                {lesionTypes.map((lesion, index) => (
                  <div key={lesion.id}>
                    {index > 0 ? (
                      <div aria-hidden="true" className="optical-hairline ml-16" />
                    ) : null}
                    <CounterRow
                      areaLabel={area.label}
                      lesionId={lesion.id}
                      lesionLabel={lesion.label}
                      cell={draft.cells[area.id][lesion.id]}
                      onChange={(next) => updateCell(lesion.id, next)}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-9" aria-labelledby="photo-heading">
              <div className="px-1">
                <h2
                  id="photo-heading"
                  className="font-sans text-[1.125rem] font-semibold tracking-[-0.015em] text-ink"
                >
                  照片（自愿）
                </h2>
                <p className="mt-1 text-[0.875rem] text-ink-muted">
                  仅在本页生成本地预览，绝不上传。问卷里的选择不是上传或公开同意。
                </p>
              </div>
              <label className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-white/80 bg-white/55 px-6 py-7 text-center ring-1 ring-black/[0.05] backdrop-blur-xl shadow-[0_1px_3px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/85 active:scale-[0.99]">
                <span className="grid size-10 place-items-center rounded-full bg-black/[0.045] text-ink">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                    <circle cx="12" cy="13" r="3" />
                  </svg>
                </span>
                <span className="text-[0.9375rem] font-medium text-ink">
                  添加一张只在本页预览的照片
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    const url = URL.createObjectURL(file);
                    setDraft((current) => ({
                      ...current,
                      photos: [
                        ...current.photos,
                        { id: `${Date.now()}-${current.photos.length}`, file, url },
                      ],
                    }));
                  }}
                />
              </label>
              <PhotoPreview
                photos={draft.photos}
                onRemove={(id) =>
                  setDraft((current) => {
                    const target = current.photos.find((photo) => photo.id === id);
                    if (target) URL.revokeObjectURL(target.url);
                    return {
                      ...current,
                      photos: current.photos.filter((photo) => photo.id !== id),
                    };
                  })
                }
              />
            </section>

            <div className="mt-10 flex items-center justify-end border-t border-black/[0.06] pt-6">
              <button
                type="button"
                className={`${primaryButtonClass} w-full sm:w-auto`}
                onClick={() => {
                  setDraft((current) => ({ ...current, view: "summary" }));
                  requestAnimationFrame(() => window.scrollTo(0, 0));
                }}
              >
                完成这次记录
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

function Summary({
  cells,
  photoCount,
  gaps,
  onEdit,
  onBack,
}: {
  cells: CellMap;
  photoCount: number;
  gaps: { empty: number; uncertain: number };
  onEdit: (areaId: AreaId) => void;
  onBack: () => void;
}) {
  return (
    <section key="summary-view" className="apple-enter mt-8" aria-labelledby="summary-heading">
      <h2
        id="summary-heading"
        className="font-sans text-[1.25rem] font-semibold tracking-[-0.02em] text-ink"
      >
        这次记下的
      </h2>
      <p className="mt-1.5 text-[0.9375rem] font-medium leading-relaxed text-ink-muted">
        {gaps.empty > 0 || gaps.uncertain > 0
          ? `还有未填 ${gaps.empty} 处、不确定 ${gaps.uncertain} 处。可以回去改，也可以先停在这里。`
          : "每个格子都有明确个数。这仍然只是这次页面里的记录。"}
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {recordAreas.map((item) => (
          <article
            key={item.id}
            className="min-w-0 rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-sans text-[1.0625rem] font-semibold tracking-[-0.015em] text-ink">
                {item.label}
                {"side" in item ? `（${item.side}）` : ""}
              </h3>
              <button
                type="button"
                onPointerMove={trackOpticalGlare}
                className="optical-glass-btn inline-flex min-h-8 cursor-pointer items-center px-3 text-xs font-medium text-primary"
                onClick={() => onEdit(item.id)}
              >
                <span>修改此处</span>
              </button>
            </div>
            <ul className="mt-3 divide-y divide-black/[0.06]">
              {lesionTypes.map((lesion) => {
                const cell = cells[item.id][lesion.id];
                return (
                  <li
                    key={lesion.id}
                    className="flex min-w-0 items-center justify-between gap-3 py-2 text-[0.9375rem]"
                  >
                    <span className="text-ink-muted">{lesion.label}</span>
                    <span className={statusPillClass(cell)}>
                      {cellStatusLabel(cell)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
      <article className="mt-5 min-w-0 rounded-2xl bg-mist/75 p-5 ring-1 ring-primary/10">
        <h3 className="font-sans text-[1.0625rem] font-semibold tracking-[-0.015em] text-ink">
          T 区（额头 + 鼻子）
        </h3>
        <p className="mt-1 text-[0.875rem] leading-relaxed text-ink-muted">
          不另填写。未填或不确定不会被当成 0 相加。
        </p>
        <ul className="mt-3 divide-y divide-black/[0.06]">
          {lesionTypes.map((lesion) => {
            const rollup = tZoneRollup(cells.forehead[lesion.id], cells.nose[lesion.id]);
            return (
              <li
                key={lesion.id}
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2 text-[0.9375rem]"
              >
                <span className="text-ink">{lesion.label}</span>
                <span
                  className="font-medium tabular-nums text-primary"
                  data-tzone={lesion.label}
                >
                  {rollup.kind === "sum" ? `合计 ${rollup.value}` : rollup.notes.join("，")}
                </span>
              </li>
            );
          })}
        </ul>
      </article>
      {photoCount > 0 ? (
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-muted">
          本页有 {photoCount} 张本地预览，没有上传。
        </p>
      ) : null}
      <div className="mt-6">
        <button
          type="button"
          onPointerMove={trackOpticalGlare}
          className={`${quietLinkClass} group w-full sm:w-auto`}
          onClick={onBack}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 text-ink-muted transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-x-[2.5px]"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          <span>返回修改</span>
        </button>
      </div>
    </section>
  );
}
