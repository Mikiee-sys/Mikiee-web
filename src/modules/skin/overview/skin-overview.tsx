import Link from "next/link";
import { PlaceFrame } from "@/shared/components/place-frame";
import { quietLinkClass } from "@/shared/content/ui";
import { OpenPreviewButton } from "../profile-wizard/components/preview-provider";

const cardClass =
  "flex h-full flex-col justify-between rounded-2xl border border-black/[0.06] bg-surface p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-[0_2px_4px_rgba(0,0,0,0.04),0_10px_24px_rgba(0,0,0,0.06)]";

export function SkinOverview() {
  return (
    <PlaceFrame title="皮肤管理" kicker="皮肤管理">
      <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-muted">
        当前为前端交互原型阶段。你可以先完成初次皮肤了解，或在本次访问中体验分区记录，所有内容均不会上传服务器。
      </p>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-black/[0.06] bg-surface/80 px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03),inset_0_1px_0_rgba(255,255,255,0.7)]">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-mist text-primary">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
          </svg>
        </span>
        <p className="text-[0.9375rem] leading-relaxed text-ink-muted">
          <strong className="font-medium text-ink">隐私边界说明：</strong>
          所有皮肤档案、分区计数与本地照片预览仅保留在本次访问内存中，没有连续打卡要求，所有项均可跳过。
        </p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <article className={cardClass}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-mist px-3 py-1 text-xs font-medium text-primary">
                约 2 分钟 · 可随时中断
              </span>
              <span className="text-sm font-medium tabular-nums text-ink-muted">
                01
              </span>
            </div>
            <h2 className="mt-4 font-sans text-xl font-semibold leading-snug tracking-[-0.02em] text-ink">
              初次皮肤档案
            </h2>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-muted">
              通过 5 个温和步骤梳理基础肤质、反复困扰、日常护理习惯与个人隐私边界，所有问题均可跳过或记为说不清。
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-black/[0.06]">
            <OpenPreviewButton className="w-full justify-between">
              <span>开始皮肤档案</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </OpenPreviewButton>
          </div>
        </article>

        <article className={cardClass}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-ink">
                五分区基线快照
              </span>
              <span className="text-sm font-medium tabular-nums text-ink-muted">
                02
              </span>
            </div>
            <h2 className="mt-4 font-sans text-xl font-semibold leading-snug tracking-[-0.02em] text-ink">
              建立我的首次记录
            </h2>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-muted">
              按额头、鼻子、左脸颊、右脸颊与下巴记录当前已有的 5 类皮损数量，自动汇总 T 区，严格区分「未填 / 不确定 / 明确为 0」。
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-black/[0.06]">
            <Link
              href="/first-record"
              className={`${quietLinkClass} group w-full justify-between`}
            >
              <span>建立我的首次记录</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4 text-ink-muted transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </Link>
          </div>
        </article>

        <article className={cardClass}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-black/[0.04] px-3 py-1 text-xs font-medium text-ink-muted">
                同伴支持 · 无比较
              </span>
              <span className="text-sm font-medium tabular-nums text-ink-muted">
                03
              </span>
            </div>
            <h2 className="mt-4 font-sans text-xl font-semibold leading-snug tracking-[-0.02em] text-ink">
              互助社区
            </h2>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-muted">
              在暂时没有改善、反复冒痘的阶段，看看别人的真实过程与护理感受，不必一个人扛着。
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-black/[0.06]">
            <Link
              href="/community"
              className={`${quietLinkClass} group w-full justify-between`}
            >
              <span>逛逛互助社区</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4 text-ink-muted transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </Link>
          </div>
        </article>
      </div>
    </PlaceFrame>
  );
}
