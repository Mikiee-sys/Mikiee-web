"use client";

import Link from "next/link";
import { useMemo } from "react";
import { BetaFeedbackButton } from "@/modules/feedback";
import { OpticalBackLink } from "@/shared/components/optical-back-link";
import { PrivacyBoundaryButton } from "@/shared/components/privacy-boundary-button";
import { labels, primaryButtonClass, quietLinkClass } from "@/shared/content/ui";
import { useRecordDraft } from "../first-record/components/record-draft";
import {
  countFilledCells,
  deriveFirstRecordStatus,
  formatZoneRollup,
  lesionTypes,
  recordAreas,
  tZoneRollup,
} from "../first-record/lib/first-record";
import { SkinTrendPanel } from "../routine-timeline/components/skin-trend-panel";
import { LocalDataCard } from "./local-data-card";
import { ProfileSummaryCard } from "./profile-summary-card";

const cardClass =
  "flex h-full flex-col justify-between rounded-2xl border border-black/[0.06] bg-surface p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-[0_2px_4px_rgba(0,0,0,0.04),0_10px_24px_rgba(0,0,0,0.06)]";

export function SkinOverview() {
  const { draft } = useRecordDraft();

  const recordStats = useMemo(() => countFilledCells(draft.cells), [draft.cells]);
  const recordStatus = useMemo(
    () => deriveFirstRecordStatus(draft.cells, draft.photos.length, draft.view),
    [draft.cells, draft.photos.length, draft.view],
  );

  const tZoneSummaryLine = useMemo(() => {
    const parts: string[] = [];
    for (const lesion of lesionTypes) {
      const rollup = tZoneRollup(
        draft.cells.forehead[lesion.id],
        draft.cells.nose[lesion.id],
        lesion.inputMode,
      );
      if (rollup.kind === "sum" || rollup.kind === "range_pair") {
        parts.push(`${lesion.label} ${formatZoneRollup(rollup)}`);
      }
    }
    if (parts.length > 0) {
      return `T 区（额头 + 鼻子）：${parts.join(" · ")}（其余未填或不确定项不按 0 相加）`;
    }
    return "T 区（额头 + 鼻子）：待额头与鼻子均记明确状态后自动汇总，未填与不确定绝不按 0 相加。";
  }, [draft.cells]);

  return (
    <>
      <a className="skip-link" href="#skin-main">
        {labels.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-canvas/75 backdrop-blur-2xl backdrop-saturate-180 shadow-[inset_0_-1px_0_rgba(255,255,255,0.6)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-2.5 sm:px-8">
          <OpticalBackLink href="/" label="返回首页" />
          <nav
            aria-label="站内页面导航"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span
              aria-current="page"
              className="inline-flex min-h-9 items-center rounded-full bg-mist px-3.5 text-sm font-semibold text-primary ring-1 ring-primary/15"
            >
              皮肤管理
            </span>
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
        id="skin-main"
        tabIndex={-1}
        className="apple-enter mx-auto w-full max-w-5xl px-5 py-9 sm:px-8 sm:py-11"
      >
        <section aria-labelledby="skin-page-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-purple">皮肤管理 · 个人观察空间</p>
              <h1
                id="skin-page-heading"
                className="mt-2 text-[clamp(1.85rem,4vw,2.75rem)] leading-snug"
              >
                皮肤管理
              </h1>
              <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink">
                看清自己的变化，而不是给自己打分。所有记录仅用于个人观察，不是诊断。
              </p>
            </div>
            <Link href="/skin/daily" className={primaryButtonClass}>
              进入今日皮肤记录
            </Link>
          </div>
          <p className="mt-4 rounded-md border border-line bg-chip px-4 py-3 text-sm font-bold leading-relaxed text-ink sm:text-base">
            你的皮肤档案、基线与日常记录仅保存在本机浏览器中，刷新或关闭页面后仍会保留，不会上传服务器。
          </p>
        </section>

        {/* 60 / 40 Asymmetric Top Status Row */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
          <ProfileSummaryCard />

          <section
            aria-labelledby="skin-baseline-heading"
            data-baseline-status={recordStatus}
            className="flex flex-col justify-between rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="skin-baseline-heading" className="text-2xl leading-snug">
                  {recordStatus === "completed"
                    ? "首次分区基线"
                    : "首次分区记录"}
                </h2>
                <span className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-purple">
                  {recordStatus === "completed"
                    ? "已归档为起点基线"
                    : recordStatus === "in_progress"
                      ? "草稿进行中"
                      : "5 区域 × 5 皮损"}
                </span>
              </div>

              <ul
                aria-label="面部五个记录区域"
                className="mt-4 flex flex-wrap gap-1.5 p-0 list-none"
              >
                {recordAreas.map((area) => (
                  <li
                    key={area.id}
                    className="rounded-full border border-line bg-cream px-2.5 py-0.5 text-sm font-bold text-ink"
                  >
                    {area.label}
                  </li>
                ))}
              </ul>

              <p className="mt-4 rounded-md bg-cream px-3.5 py-2.5 text-sm leading-relaxed text-ink">
                {tZoneSummaryLine}
              </p>

              <div className="mt-4 border-t border-line pt-3">
                <p className="text-xs font-bold text-purple">基线完整度分布</p>
                <p className="mt-1 text-sm font-bold leading-relaxed text-ink">
                  明确数值 {recordStats.counted} 格 · 不确定{" "}
                  {recordStats.uncertain} 格 · 未填 {recordStats.empty} 格
                  {draft.photos.length > 0
                    ? ` · 本地照片 ${draft.photos.length} 张`
                    : ""}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/first-record"
                className={
                  recordStatus === "completed"
                    ? quietLinkClass
                    : primaryButtonClass
                }
              >
                {recordStatus === "completed"
                  ? "查看或微调基线记录"
                  : recordStatus === "in_progress"
                    ? "继续本次分区记录"
                    : "建立我的首次记录"}
              </Link>
            </div>
          </section>
        </div>

        {/* Full-Width Single-Dimension Trends + Skincare Routine Event Overlays */}
        <div className="mt-8">
          <SkinTrendPanel />
        </div>

        {/* Local Data Backup & Restore */}
        <div className="mt-8">
          <LocalDataCard />
        </div>
      </main>

      <footer className="mt-10 border-t border-line px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center font-bold text-purple"
            >
              返回首页
            </Link>
            <Link
              href="/community"
              className="inline-flex min-h-11 items-center font-bold text-purple"
            >
              逛逛互助社区
            </Link>
            <Link
              href="/checkin"
              className="inline-flex min-h-11 items-center font-bold text-purple"
            >
              去记录今日生活
            </Link>
            <PrivacyBoundaryButton />
          </div>
          <p className="text-sm font-bold text-ink">
            真正的改变始于理解，而不是焦虑。
          </p>
        </div>
      </footer>
    </>
  );
}
