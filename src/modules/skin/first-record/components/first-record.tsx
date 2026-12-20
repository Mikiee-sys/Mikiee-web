"use client";

import Link from "next/link";
import { useLayoutEffect } from "react";
import {
  cellStatusLabel,
  countGaps,
  formatZoneRollup,
  lesionTypes,
  recordAreas,
  tZoneRollup,
  type AreaId,
  type CellMap,
  type CountCell,
  type LesionId,
} from "../lib/first-record";
import { AreaLesionList, FaceAreaGrid } from "./area-lesion-controls";
import { useRecordDraft, type LocalPhoto } from "./record-draft";
import { SkinBackButton } from "../../shared/skin-back-button";
import { BetaFeedbackButton } from "@/modules/feedback";
import { OpticalBackLink } from "@/shared/components/optical-back-link";
import { labels, primaryButtonClass, quietLinkClass } from "@/shared/content/ui";

const lossNote =
  "你的记录仅保存在本机浏览器中，刷新或关闭页面后仍会保留，不会上传服务器。清理浏览器数据前可到「皮肤管理」导出备份。";

function PhotoPreview({
  photos,
  onRemove,
}: {
  photos: LocalPhoto[];
  onRemove: (id: string) => void;
}) {
  if (photos.length === 0) return null;
  return (
    <ul className="mt-3 grid gap-3">
      {photos.map((photo) => (
        <li key={photo.id} className="min-w-0 rounded-lg border border-line bg-paper p-3">
          {/* Local blob preview only. The object URL is revoked when removed. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt=""
            className="max-h-48 w-full rounded-md object-contain"
          />
          <button
            type="button"
            className={`${quietLinkClass} mt-3 w-full sm:w-auto`}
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
        id="record-main"
        tabIndex={-1}
        className="apple-enter mx-auto w-full max-w-6xl min-w-0 px-5 py-8 sm:px-8 [overflow-anchor:none]"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="max-w-[12em] text-[clamp(1.7rem,4.2vw,3rem)] leading-snug">
            建立我的首次记录
          </h1>
          <SkinBackButton label="← 返回上一页" fallbackHref="/skin" />
        </div>
        <p className="mt-4 max-w-3xl leading-relaxed">
          只记现在已经有的，不记新长出来的。这不是诊断。看不清可以记不确定。
        </p>
        <p className="mt-3 max-w-3xl rounded-md bg-chip px-4 py-3 font-bold leading-relaxed">
          {lossNote}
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
          <>
            <section className="mt-8" aria-labelledby="face-heading">
              <h2 id="face-heading" className="text-[clamp(1.5rem,2.5vw,2rem)] leading-snug">
                选择区域
              </h2>
              <p className="mt-3 leading-relaxed">
                左右以你自己为准：画面左侧是你的左脸颊。
              </p>
              <p className="mt-2 leading-relaxed">
                T 区只汇总额头和鼻子，这里不另填。
              </p>
              <div className="mt-5">
                <FaceAreaGrid
                  selectedAreaId={draft.areaId}
                  onSelect={(areaId) => setDraft((current) => ({ ...current, areaId }))}
                />
              </div>
            </section>

            <section className="mt-10" aria-labelledby="count-heading">
              <h2 id="count-heading" className="text-[clamp(1.5rem,2.5vw,2rem)] leading-snug">
                {area.label}
                {"side" in area ? `（${area.side}）` : ""}
              </h2>
              <p className="mt-3 leading-relaxed">
                未填、明确的 0（或没有）、不确定是三件不同的事。开始时不会替你填 0；闭口与黑头按范围选择，点「?」可查看形态说明。
              </p>
              <div className="mt-4">
                <AreaLesionList
                  areaLabel={area.label}
                  areaCells={draft.cells[area.id]}
                  onUpdateCell={updateCell}
                />
              </div>
            </section>

            <section className="mt-10" aria-labelledby="photo-heading">
              <h2 id="photo-heading" className="text-[clamp(1.5rem,2.5vw,2rem)] leading-snug">
                照片（自愿）
              </h2>
              <p className="mt-3 leading-relaxed">
                照片只在这台设备的当前页面里预览，不会上传。问卷里的选择不是上传或公开同意。
              </p>
              <label className={`${quietLinkClass} mt-4 cursor-pointer`}>
                添加一张只在本页预览的照片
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

            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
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
              <SkinBackButton
                label="← 返回"
                fallbackHref="/skin"
                className="w-full sm:w-auto"
              />
            </div>
          </>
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
    <section className="mt-8" aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="text-[clamp(1.5rem,2.5vw,2rem)] leading-snug">
        这次记下的
      </h2>
      <p className="mt-3 font-bold leading-relaxed">
        {gaps.empty > 0 || gaps.uncertain > 0
          ? `还有未填 ${gaps.empty} 处、不确定 ${gaps.uncertain} 处。可以回去改，也可以先停在这里。`
          : "每个格子都有明确个数。这仍然只是这次页面里的记录。"}
      </p>
      <div className="mt-5 grid gap-4">
        {recordAreas.map((item) => (
          <article key={item.id} className="min-w-0 rounded-lg border border-line bg-paper p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-2xl leading-snug">
                {item.label}
                {"side" in item ? `（${item.side}）` : ""}
              </h3>
              <button type="button" className={quietLinkClass} onClick={() => onEdit(item.id)}>
                修改此处
              </button>
            </div>
            <ul className="mt-3 grid gap-2">
              {lesionTypes.map((lesion) => {
                const cell = cells[item.id][lesion.id];
                return (
                  <li key={lesion.id} className="flex min-w-0 items-center justify-between gap-3">
                    <span>{lesion.label}</span>
                    <span className="font-bold text-purple">{cellStatusLabel(cell)}</span>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
      <article className="mt-4 min-w-0 rounded-lg border border-line bg-chip p-4">
        <h3 className="text-2xl leading-snug">T 区（额头 + 鼻子）</h3>
        <p className="mt-2 leading-relaxed">不另填写。未填或不确定不会被当成 0 相加。</p>
        <ul className="mt-3 grid gap-2">
          {lesionTypes.map((lesion) => {
            const rollup = tZoneRollup(
              cells.forehead[lesion.id],
              cells.nose[lesion.id],
              lesion.inputMode,
            );
            return (
              <li key={lesion.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <span>{lesion.label}</span>
                <span className="font-bold text-purple" data-tzone={lesion.label}>
                  {formatZoneRollup(rollup)}
                </span>
              </li>
            );
          })}
        </ul>
      </article>
      {photoCount > 0 ? (
        <p className="mt-4 leading-relaxed">
          本页有 {photoCount} 张本地预览，没有上传。
        </p>
      ) : null}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button type="button" className={`${primaryButtonClass} w-full sm:w-auto`} onClick={onBack}>
          返回修改
        </button>
        <SkinBackButton
          label="← 返回"
          fallbackHref="/skin"
          className="w-full sm:w-auto"
        />
      </div>
    </section>
  );
}
