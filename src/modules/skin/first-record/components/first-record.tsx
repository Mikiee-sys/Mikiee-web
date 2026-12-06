"use client";

import Link from "next/link";
import { useId, useLayoutEffect } from "react";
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
import { SiteFooter } from "@/shared/components/site-shell";
import { labels, primaryButtonClass, quietLinkClass } from "@/shared/content/ui";

const lossNote =
  "刷新或关闭页面后，这次输入可能会丢失。这里没有保存成正式档案。";

function LesionMark({ id }: { id: LesionId }) {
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

function summarizeAreaCounts(cells: Record<LesionId, CountCell>): string {
  let counted = 0;
  let uncertain = 0;
  for (const lesion of lesionTypes) {
    const c = cells[lesion.id];
    if (c.kind === "count") counted += 1;
    else if (c.kind === "uncertain") uncertain += 1;
  }
  if (counted === 0 && uncertain === 0) return "未填";
  const parts: string[] = [];
  if (counted > 0) parts.push(`已填 ${counted} 项`);
  if (uncertain > 0) parts.push(`不确定 ${uncertain}`);
  return parts.join(" · ");
}

function AreaButton({
  id,
  selected,
  summaryText,
  onSelect,
}: {
  id: AreaId;
  selected: boolean;
  summaryText: string;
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
          ? "flex min-h-20 w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-primary bg-mist px-2 py-2.5 text-primary shadow-soft"
          : "flex min-h-20 w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-xl border border-line bg-surface px-2 py-2.5 text-ink hover:border-primary/50"
      }
      onClick={() => onSelect(id)}
    >
      <span className="text-sm font-bold leading-snug">{area.label}</span>
      {side ? <span className="text-xs leading-snug text-muted">（{side}）</span> : null}
      <span className="mt-1 text-[11px] text-muted">{summaryText}</span>
    </button>
  );
}

function Counter({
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
  const status = cellStatusLabel(cell);
  const badgeClass =
    cell.kind === "uncertain"
      ? "ml-auto rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent"
      : cell.kind === "count" && cell.value > 0
        ? "ml-auto rounded-full bg-mist px-2.5 py-0.5 text-xs font-bold text-primary"
        : "ml-auto rounded-full bg-canvas px-2.5 py-0.5 text-xs font-medium text-muted ring-1 ring-line";

  return (
    <div
      className="min-w-0 rounded-xl border border-line bg-surface p-3.5 shadow-soft"
      data-record-cell={`${areaLabel}:${lesionLabel}`}
      data-status={cell.kind}
      data-value={cell.kind === "count" ? String(cell.value) : ""}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <LesionMark id={lesionId} />
          <span className="text-sm font-bold text-ink" id={`${inputId}-name`}>
            {lesionLabel}
          </span>
          <span id={statusId} className={badgeClass}>
            {status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg border border-line bg-canvas text-xl font-bold text-ink hover:border-primary hover:text-primary"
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
            className="h-11 w-16 min-w-0 rounded-lg border border-line bg-canvas text-center text-lg font-bold text-ink"
          />
          <button
            type="button"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg border border-line bg-canvas text-xl font-bold text-ink hover:border-primary hover:text-primary"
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
                ? "inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-accent/40 bg-accent-soft px-3 text-xs font-bold text-accent"
                : "inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-line bg-canvas px-3 text-xs font-medium text-muted hover:text-ink"
            }
            onClick={() => onChange(toggleUncertain(cell))}
          >
            不确定
          </button>
        </div>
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
        <li key={photo.id} className="min-w-0 rounded-xl border border-line bg-canvas p-3">
          {/* Local blob preview only. The object URL is revoked when removed. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt=""
            className="max-h-44 w-full rounded-lg object-contain"
          />
          <button
            type="button"
            className={`${quietLinkClass} mt-3 w-full text-xs`}
            onClick={() => onRemove(photo.id)}
          >
            移除这张预览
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
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 shadow-soft backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3 lg:h-20 lg:px-12">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              onClick={resumePreview}
              className="inline-flex min-h-11 items-center text-sm font-bold text-muted hover:text-primary"
            >
              ← 返回问卷
            </Link>
            <span aria-hidden="true" className="text-line">
              |
            </span>
            <Link href="/" className="inline-flex items-center gap-2 font-serif text-lg font-bold text-ink">
              <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
              <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
              Mikee
            </Link>
          </div>
          <nav aria-label="皮肤记录" className="flex flex-wrap items-center gap-2">
            <span className="hidden rounded-full bg-mist px-3 py-1 text-xs font-medium text-primary sm:inline-flex">
              首次记录 · 五分区基线快照
            </span>
            <Link
              href="/skin"
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-muted hover:text-ink"
            >
              皮肤管理
            </Link>
            <Link
              href="/daily-log"
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-primary"
            >
              今日皮肤记录
            </Link>
          </nav>
        </div>
      </header>

      <main
        id="record-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl min-w-0 px-6 py-8 lg:px-12 [overflow-anchor:none]"
      >
        <p className="inline-flex items-center gap-2 rounded-full bg-mist px-3 py-1 text-xs font-medium text-primary">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
          BASELINE SNAPSHOT · 五分区基线快照
        </p>
        <h1 className="mt-3 font-serif text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-bold text-ink">
          建立我的首次记录
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
          只记现在已经有的，不记新长出来的。这不是诊断。看不清可以记不确定。
        </p>
        <p className="mt-4 max-w-4xl rounded-xl border border-line bg-mist/70 px-4 py-3 text-sm font-medium leading-relaxed text-ink">
          {lossNote} 未填与不确定会如实保留，绝不会被默认当成 0 相加。
        </p>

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
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            {/* Left 7 Columns: Zone Pad + Counters + Photo */}
            <div className="space-y-6 lg:col-span-7">
              <section
                className="rounded-xl border border-line bg-surface p-6 shadow-card"
                aria-labelledby="face-heading"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="face-heading" className="font-serif text-xl font-bold text-ink">
                    选择区域
                  </h2>
                  <span className="rounded-full bg-canvas px-3 py-1 text-xs text-muted ring-1 ring-line">
                    五分区空间定位
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  左右以你自己为准：画面左侧是你的左脸颊。T 区只汇总额头和鼻子，这里不另填。
                </p>
                <div className="mx-auto mt-5 grid w-full max-w-md grid-cols-3 gap-2.5">
                  <span />
                  <AreaButton
                    id="forehead"
                    selected={draft.areaId === "forehead"}
                    summaryText={summarizeAreaCounts(draft.cells.forehead)}
                    onSelect={(areaId) => setDraft((current) => ({ ...current, areaId }))}
                  />
                  <span />
                  <AreaButton
                    id="leftCheek"
                    selected={draft.areaId === "leftCheek"}
                    summaryText={summarizeAreaCounts(draft.cells.leftCheek)}
                    onSelect={(areaId) => setDraft((current) => ({ ...current, areaId }))}
                  />
                  <AreaButton
                    id="nose"
                    selected={draft.areaId === "nose"}
                    summaryText={summarizeAreaCounts(draft.cells.nose)}
                    onSelect={(areaId) => setDraft((current) => ({ ...current, areaId }))}
                  />
                  <AreaButton
                    id="rightCheek"
                    selected={draft.areaId === "rightCheek"}
                    summaryText={summarizeAreaCounts(draft.cells.rightCheek)}
                    onSelect={(areaId) => setDraft((current) => ({ ...current, areaId }))}
                  />
                  <span />
                  <AreaButton
                    id="chin"
                    selected={draft.areaId === "chin"}
                    summaryText={summarizeAreaCounts(draft.cells.chin)}
                    onSelect={(areaId) => setDraft((current) => ({ ...current, areaId }))}
                  />
                  <span />
                </div>
              </section>

              <section
                className="rounded-xl border border-line bg-surface p-6 shadow-card"
                aria-labelledby="count-heading"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="count-heading" className="font-serif text-xl font-bold text-ink">
                    {area.label}
                    {"side" in area ? `（${area.side}）` : ""}
                  </h2>
                  <span className="text-xs text-muted">点击 +/- 计数，或设为不确定</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  未填、明确的 0、不确定是三件不同的事。开始时不会替你填 0。
                </p>
                <div className="mt-4 grid gap-3">
                  {lesionTypes.map((lesion) => (
                    <Counter
                      key={lesion.id}
                      areaLabel={area.label}
                      lesionId={lesion.id}
                      lesionLabel={lesion.label}
                      cell={draft.cells[area.id][lesion.id]}
                      onChange={(next) => updateCell(lesion.id, next)}
                    />
                  ))}
                </div>
              </section>

              <section
                className="rounded-xl border border-line bg-surface p-6 shadow-card"
                aria-labelledby="photo-heading"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="photo-heading" className="font-serif text-xl font-bold text-ink">
                    照片（自愿）
                  </h2>
                  <span className="rounded-full bg-canvas px-3 py-1 text-xs text-muted ring-1 ring-line">
                    本地沙盒预览
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  照片只在这台设备的当前页面里预览，不会上传。问卷里的选择不是上传或公开同意。
                </p>
                <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-line bg-canvas p-6 text-center transition-colors hover:border-primary">
                  <span className="text-sm font-bold text-primary">
                    添加一张只在本页预览的照片
                  </span>
                  <span className="mt-1 text-xs text-muted">
                    仅在本机浏览器生成临时预览，绝不上传服务器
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
            </div>

            {/* Right 5 Columns: Sticky Live Baseline Rollup */}
            <aside className="lg:sticky lg:top-28 lg:col-span-5">
              <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-xl font-bold text-ink">这次记下的</h2>
                  <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  还有未填 {gaps.empty} 处、不确定 {gaps.uncertain} 处。不必填满所有格子，记下你在意的区域即可。
                </p>

                <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-canvas px-4">
                  {recordAreas.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <span className="text-ink">
                        <strong className="font-bold">{item.label}</strong>：
                        <span className="text-muted">
                          {summarizeAreaCounts(draft.cells[item.id])}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((current) => ({ ...current, areaId: item.id }))
                        }
                        className="cursor-pointer font-bold text-primary hover:underline"
                      >
                        定位此区
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 rounded-xl bg-mist/70 p-4">
                  <h3 className="font-serif text-base font-bold text-ink">
                    T 区自动汇总（额头 + 鼻子）
                  </h3>
                  <p className="mt-1 text-xs text-muted">
                    未填或不确定不会被当成 0 相加
                  </p>
                  <ul className="mt-3 space-y-2 text-xs">
                    {lesionTypes.map((lesion) => {
                      const rollup = tZoneRollup(
                        draft.cells.forehead[lesion.id],
                        draft.cells.nose[lesion.id],
                      );
                      return (
                        <li
                          key={lesion.id}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="text-ink">{lesion.label}</span>
                          <span
                            className={
                              rollup.kind === "sum"
                                ? "font-bold text-primary"
                                : "font-medium text-muted"
                            }
                          >
                            {rollup.kind === "sum"
                              ? `合计 ${rollup.value}`
                              : rollup.notes.join("，")}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <button
                  type="button"
                  className={`${primaryButtonClass} mt-6 w-full rounded-lg py-3 text-sm shadow-soft`}
                  onClick={() => {
                    setDraft((current) => ({ ...current, view: "summary" }));
                    requestAnimationFrame(() => window.scrollTo(0, 0));
                  }}
                >
                  完成这次记录
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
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
    <section className="mt-8" aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="font-serif text-[clamp(1.5rem,2.5vw,2rem)] font-bold leading-snug text-ink">
        这次记下的
      </h2>
      <p className="mt-3 font-bold leading-relaxed text-ink">
        {gaps.empty > 0 || gaps.uncertain > 0
          ? `还有未填 ${gaps.empty} 处、不确定 ${gaps.uncertain} 处。可以回去改，也可以先停在这里。`
          : "每个格子都有明确个数。这仍然只是这次页面里的记录。"}
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {recordAreas.map((item) => (
          <article key={item.id} className="min-w-0 rounded-xl border border-line bg-surface p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif text-xl font-bold leading-snug text-ink">
                {item.label}
                {"side" in item ? `（${item.side}）` : ""}
              </h3>
              <button type="button" className={quietLinkClass} onClick={() => onEdit(item.id)}>
                修改此处
              </button>
            </div>
            <ul className="mt-3 grid gap-2 text-sm">
              {lesionTypes.map((lesion) => {
                const cell = cells[item.id][lesion.id];
                return (
                  <li key={lesion.id} className="flex min-w-0 items-center justify-between gap-3">
                    <span className="text-muted">{lesion.label}</span>
                    <span className="font-bold text-primary">{cellStatusLabel(cell)}</span>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
      <article className="mt-4 min-w-0 rounded-xl border border-line bg-mist/70 p-5 shadow-soft">
        <h3 className="font-serif text-xl font-bold leading-snug text-ink">T 区（额头 + 鼻子）</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          不另填写。未填或不确定不会被当成 0 相加。
        </p>
        <ul className="mt-3 grid gap-2 text-sm">
          {lesionTypes.map((lesion) => {
            const rollup = tZoneRollup(cells.forehead[lesion.id], cells.nose[lesion.id]);
            return (
              <li key={lesion.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <span className="text-muted">{lesion.label}</span>
                <span className="font-bold text-primary" data-tzone={lesion.label}>
                  {rollup.kind === "sum" ? `合计 ${rollup.value}` : rollup.notes.join("，")}
                </span>
              </li>
            );
          })}
        </ul>
      </article>
      {photoCount > 0 ? (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          本页有 {photoCount} 张本地预览，没有上传。
        </p>
      ) : null}
      <button type="button" className={`${primaryButtonClass} mt-6 w-full sm:w-auto`} onClick={onBack}>
        返回修改
      </button>
    </section>
  );
}
