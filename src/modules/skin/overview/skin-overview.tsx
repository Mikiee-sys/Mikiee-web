import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/shared/components/site-shell";
import { labels, primaryButtonClass } from "@/shared/content/ui";
import { OpenPreviewButton } from "../profile-wizard/components/preview-provider";

const cardClass =
  "flex flex-col justify-between rounded-xl border border-line bg-surface p-7 shadow-card transition-shadow hover:shadow-md";

const secondaryActionClass =
  "inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-mist px-4 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-mist/80";

export function SkinOverview() {
  return (
    <>
      <a className="skip-link" href="#skin-main">
        {labels.skip}
      </a>
      <SiteHeader
        activeNav="skin"
        cta={
          <OpenPreviewButton className="rounded-lg px-5 py-2.5 text-sm">
            {labels.start}
          </OpenPreviewButton>
        }
      />
      <main
        id="skin-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl px-6 py-12 lg:px-8 lg:py-16"
      >
        <section aria-labelledby="skin-heading">
          <p className="inline-flex items-center gap-2 rounded-full bg-mist px-3.5 py-1 text-xs font-medium text-primary">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            皮肤管理 · 按你的节奏认识皮肤
          </p>
          <h1
            id="skin-heading"
            className="mt-4 font-serif text-[clamp(1.85rem,4vw,2.75rem)] leading-tight font-bold text-ink"
          >
            皮肤管理
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
            无论是第一次梳理自己的皮肤背景，还是随手记下今天的一点细微感受，这里都没有连续打卡要求，所有项均可跳过。
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-soft">
            <span
              aria-hidden="true"
              className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-mist text-xs font-bold text-primary"
            >
              盾
            </span>
            <p className="text-sm leading-relaxed text-muted">
              <strong className="font-bold text-ink">隐私边界说明：</strong>
              当前为本地前端交互原型阶段。所有皮肤档案、分区计数与照片均仅保留在本次访问内存中，绝不上传任何服务器。
            </p>
          </div>
        </section>

        <section
          aria-label="皮肤管理核心功能入口"
          className="mt-10 grid gap-6 md:grid-cols-3"
        >
          <article className={cardClass}>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-primary">
                  约 2 分钟 · 可随时中断
                </span>
                <span className="font-serif text-sm font-bold text-muted">01</span>
              </div>
              <h2 className="mt-5 font-serif text-xl font-bold text-ink">
                初次皮肤档案
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                通过 5 个温和步骤梳理基础肤质、反复困扰、日常护理习惯与个人隐私边界，所有问题均可跳过或记为说不清。
              </p>
            </div>
            <div className="mt-6">
              <div className="mb-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted ring-1 ring-line">
                  无标准答案
                </span>
                <span className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted ring-1 ring-line">
                  支持随时返回修改
                </span>
              </div>
              <OpenPreviewButton
                className={`${primaryButtonClass} w-full rounded-lg py-2.5 text-sm shadow-soft`}
              >
                开始皮肤档案 →
              </OpenPreviewButton>
            </div>
          </article>

          <article className={cardClass}>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
                  五分区基线快照
                </span>
                <span className="font-serif text-sm font-bold text-muted">02</span>
              </div>
              <h2 className="mt-5 font-serif text-xl font-bold text-ink">
                建立我的首次记录
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                按额头、鼻子、左脸颊、右脸颊与下巴记录当前已有的 5 类皮损数量，自动汇总 T 区，严格区分「未填 / 不确定 / 明确记为 0」。
              </p>
            </div>
            <div className="mt-6">
              <div className="mb-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted ring-1 ring-line">
                  缺失不等于 0
                </span>
                <span className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted ring-1 ring-line">
                  自愿本地照片预览
                </span>
              </div>
              <Link href="/first-record" className={secondaryActionClass}>
                建立我的首次记录 →
              </Link>
            </div>
          </article>

          <article className={cardClass}>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-primary">
                  日内时间流 · 不限次数
                </span>
                <span className="font-serif text-sm font-bold text-muted">03</span>
              </div>
              <h2 className="mt-5 font-serif text-xl font-bold text-ink">
                今日皮肤记录
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                一天内可随时记一笔皮损增减、出油紧绷与泛红体感、以及启用新产品或痘痘贴等护理变动，无需连续打卡。
              </p>
            </div>
            <div className="mt-6">
              <div className="mb-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted ring-1 ring-line">
                  5 大模块皆可跳过
                </span>
                <span className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted ring-1 ring-line">
                  自动提炼全天脉络
                </span>
              </div>
              <Link href="/daily-log" className={secondaryActionClass}>
                进入今日皮肤记录 →
              </Link>
            </div>
          </article>
        </section>

        <section
          aria-label="同伴社区引导"
          className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-line bg-surface p-6 shadow-soft sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-accent" />
            <p className="text-sm text-ink">
              在暂时没有改善、反复冒痘的阶段，你也不必一个人扛着。
            </p>
          </div>
          <Link
            href="/community"
            className="inline-flex min-h-11 shrink-0 items-center text-sm font-bold text-primary hover:underline"
          >
            逛逛互助社区 →
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
