"use client";

import Link from "next/link";
import { useMemo } from "react";
import { PlaceFrame } from "@/shared/components/place-frame";
import { primaryButtonClass, quietLinkClass } from "@/shared/content/ui";
import { useRecordDraft } from "../first-record/components/record-draft";
import {
  countFilledCells,
  deriveFirstRecordStatus,
} from "../first-record/lib/first-record";
import { ProfileSummaryCard } from "./profile-summary-card";

export function SkinOverview() {
  const { draft } = useRecordDraft();

  const recordStats = useMemo(() => countFilledCells(draft.cells), [draft.cells]);
  const recordStatus = useMemo(
    () => deriveFirstRecordStatus(draft.cells, draft.photos.length, draft.view),
    [draft.cells, draft.photos.length, draft.view],
  );

  return (
    <PlaceFrame title="皮肤管理" kicker="皮肤管理">
      <p className="mt-5 rounded-md bg-chip px-4 py-3 text-base font-bold leading-relaxed text-ink">
        当前为前端交互原型阶段：皮肤档案与分区记录仅保存在本次访问内存中，刷新或关闭页面后会清除，不会上传服务器。
      </p>

      <div className="mt-6 grid gap-6">
        <ProfileSummaryCard />

        <section
          aria-labelledby="skin-baseline-heading"
          data-baseline-status={recordStatus}
          className="rounded-lg border border-line bg-paper p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="skin-baseline-heading" className="text-2xl leading-snug">
              {recordStatus === "completed"
                ? "首次分区基线已整理"
                : "首次分区记录"}
            </h2>
            <span className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-purple">
              {recordStatus === "completed"
                ? "已归档为本次起点基线"
                : recordStatus === "in_progress"
                  ? "草稿进行中"
                  : "5 区域 × 5 类皮损"}
            </span>
          </div>

          {recordStatus === "unstarted" ? (
            <>
              <p className="mt-3 text-base leading-relaxed text-ink">
                按额头、鼻子、左脸颊、右脸颊、下巴记录当下状态并自动汇总 T 区。开始时不会替你默认填 0，未填、明确为 0 与不确定都会分开保留。
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/first-record" className={primaryButtonClass}>
                  建立我的首次记录
                </Link>
              </div>
            </>
          ) : null}

          {recordStatus === "in_progress" ? (
            <>
              <p className="mt-3 text-base leading-relaxed text-ink">
                本次访问已保留你的分区记录进度：已记明确数值{" "}
                <strong className="text-purple">{recordStats.counted}</strong> 格、标为不确定{" "}
                <strong className="text-purple">{recordStats.uncertain}</strong> 格、尚有未填{" "}
                <strong className="text-purple">{recordStats.empty}</strong> 格
                {draft.photos.length > 0
                  ? `，另含 ${draft.photos.length} 张本地预览照片`
                  : ""}
                。
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/first-record" className={primaryButtonClass}>
                  继续本次分区记录
                </Link>
              </div>
            </>
          ) : null}

          {recordStatus === "completed" ? (
            <>
              <p className="mt-3 text-base leading-relaxed text-ink">
                本次基线已整理完成（明确数值 {recordStats.counted} 格 · 不确定{" "}
                {recordStats.uncertain} 格 · 未填 {recordStats.empty} 格
                {draft.photos.length > 0
                  ? ` · 本地照片 ${draft.photos.length} 张`
                  : ""}
                ）。后续日常轻记录与周期对比将以此为起点参考。
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/first-record" className={quietLinkClass}>
                  查看或微调基线记录
                </Link>
              </div>
            </>
          ) : null}
        </section>

        <section
          aria-label="其他站内板块入口"
          className="flex flex-col gap-3 sm:flex-row sm:flex-wrap"
        >
          <Link href="/community" className={quietLinkClass}>
            逛逛互助社区
          </Link>
          <Link href="/checkin" className={quietLinkClass}>
            记录今日生活
          </Link>
        </section>
      </div>
    </PlaceFrame>
  );
}
