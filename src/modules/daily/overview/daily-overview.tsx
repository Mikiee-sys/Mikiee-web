import Link from "next/link";
import { PlaceFrame } from "@/shared/components/place-frame";
import { primaryButtonClass, quietLinkClass } from "@/shared/content/ui";

const cardClass =
  "flex h-full flex-col justify-between rounded-2xl bg-surface p-6 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-[0_2px_6px_rgba(0,0,0,0.05),0_12px_28px_rgba(0,0,0,0.05)]";

export function DailyOverview() {
  return (
    <PlaceFrame title="日常生活" kicker="日常生活" backHref="/" activeNav="daily">
      <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-muted">
        记录睡眠、运动、心情、饮食与饮水量，按需补充周期与环境变化。所有记录仅保存在本机浏览器中，不上传服务器。
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <article className={cardClass}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-mist px-3 py-1 text-xs font-medium text-primary">
                睡眠 · 运动 · 心情 · 饮食 · 饮水
              </span>
              <span className="text-sm font-medium tabular-nums text-ink-muted">
                01
              </span>
            </div>
            <h2 className="mt-4 font-sans text-xl font-semibold leading-snug tracking-[-0.02em] text-ink">
              今日日常生活记录
            </h2>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-muted">
              每一项都可以留空，留空代表未记录，绝不当成 0。支持随时补充或覆盖今天与前几天的记录。
            </p>
          </div>
          <div className="mt-6">
            <div className="optical-hairline mb-4" />
            <Link href="/checkin" className={`${primaryButtonClass} w-full justify-between`}>
              <span>去记录这一天</span>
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
            </Link>
          </div>
        </article>

        <article className={cardClass}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-black/[0.045] px-3 py-1 text-xs font-medium text-ink-muted">
                曲线 · 柱状图 · 对照
              </span>
              <span className="text-sm font-medium tabular-nums text-ink-muted">
                02
              </span>
            </div>
            <h2 className="mt-4 font-sans text-xl font-semibold leading-snug tracking-[-0.02em] text-ink">
              近期趋势与留白观察
            </h2>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-muted">
              按近 7 天、14 天、30 天查看睡眠曲线、运动分布、饮食饮水与同日对照。只呈现客观分布，不推断因果。
            </p>
          </div>
          <div className="mt-6">
            <div className="optical-hairline mb-4" />
            <Link href="/trends" className={`${quietLinkClass} group w-full justify-between`}>
              <span>查看趋势与对照</span>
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
