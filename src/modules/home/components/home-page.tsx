import Link from "next/link";
import { OpenPreviewButton } from "@/modules/skin";
import {
  mission,
  philosophy,
  slogan,
  valueEnglish,
  valueTexts,
} from "@/shared/content/original";
import { labels, quietLinkClass, stages } from "@/shared/content/ui";
import { ValueCard } from "./value-card";

const stageNotes = [
  "建立属于你的个体化基础档案，梳理皮肤历史与当下主要情况。",
  "轻量记下每天的皮肤变化，按自己的节奏观察，不赶进度。",
  "记下作息、压力和护理步骤，看看生活里哪些变化和皮肤波动同时出现。",
  "用一段时间的记录看同步变化，不把图表当成诊断。",
] as const;

const navLinkClass =
  "inline-flex min-h-11 items-center px-2 text-sm text-muted hover:text-ink";

const journeys = [
  {
    title: stages[0],
    note: stageNotes[0],
    kind: "wizard" as const,
    action: "开始皮肤档案",
  },
  {
    title: stages[1],
    note: stageNotes[1],
    kind: "link" as const,
    href: "/daily-log",
    action: "进入今日皮肤记录",
  },
  {
    title: stages[2],
    note: stageNotes[2],
    kind: "link" as const,
    href: "/checkin",
    action: "记录睡眠、运动与心情",
  },
  {
    title: stages[3],
    note: stageNotes[3],
    kind: "link" as const,
    href: "/trends",
    action: "查看趋势与对照",
  },
];

export function HomePage() {
  const comma = slogan.indexOf("，");
  const sloganLines =
    comma === -1
      ? [slogan]
      : [slogan.slice(0, comma + 1), slogan.slice(comma + 1)];

  return (
    <>
      <a className="skip-link" href="#main">
        {labels.skip}
      </a>
      <header
        id="top"
        className="sticky top-0 z-30 border-b border-line bg-cream/80 shadow-soft backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-3 lg:h-20 lg:px-12">
          <a href="#top" className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-purple" />
            <span aria-hidden="true" className="size-2.5 rounded-full bg-yellow" />
            <span className="ml-1 font-serif text-2xl font-bold tracking-tight">
              Mikee
            </span>
          </a>
          <nav aria-label={labels.nav} className="order-last flex w-full flex-wrap items-center gap-x-4 md:order-none md:w-auto md:gap-6">
            <a href="#values" className={`${navLinkClass} font-medium text-purple`}>
              {labels.values}
            </a>
            <a href="#philosophy" className={navLinkClass}>
              {labels.philosophy}
            </a>
            <Link href="/skin" className={navLinkClass}>
              皮肤管理
            </Link>
            <Link href="/checkin" className={navLinkClass}>
              日常生活
            </Link>
            <Link href="/community" className={navLinkClass}>
              社区分享
            </Link>
          </nav>
          <OpenPreviewButton className="shrink-0 rounded-lg px-5 py-2.5 text-sm">
            {labels.start}
          </OpenPreviewButton>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <section
          className="relative mx-auto flex max-w-6xl flex-col items-center px-6 pt-16 pb-20 text-center lg:px-12 md:pt-24 md:pb-28"
          aria-labelledby="hero-heading"
        >
          <p className="mb-8 inline-flex items-center gap-2 rounded-full bg-sand px-4 py-1.5 text-xs font-medium text-purple shadow-soft">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-yellow" />
            Mikee · 科学温和的皮肤探索空间
          </p>
          <p className="mb-6 max-w-xl text-sm text-muted md:text-base">{mission}</p>
          <h1
            id="hero-heading"
            className="mb-6 font-serif text-3xl leading-[1.28] font-bold tracking-tight sm:text-5xl md:text-6xl md:leading-[1.25]"
          >
            {sloganLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <div aria-hidden="true" className="mb-10 h-1 w-12 rounded-full bg-purple/80" />
          <div className="mb-16 flex flex-wrap items-center justify-center gap-4">
            <OpenPreviewButton className="rounded-lg px-8 py-3.5 text-sm shadow-card">
              {labels.start}
            </OpenPreviewButton>
            <a
              href="#philosophy"
              className={`${quietLinkClass} rounded-lg bg-paper px-8 py-3.5 text-sm text-ink shadow-soft ring-0`}
            >
              了解我们的理念
            </a>
          </div>
          <div className="w-full max-w-3xl rounded-xl bg-paper p-5 text-left shadow-card md:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold tracking-wider text-purple uppercase">
                  今日记录
                </p>
                <p className="mt-1 text-sm font-medium">
                  连续记录是观察，不是必须打卡的任务。
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-sand px-3 py-1 text-xs text-muted">
                  无滤镜真实记录
                </span>
                <span className="rounded-full bg-sand px-3 py-1 text-xs text-muted">
                  科学趋势追踪
                </span>
              </div>
            </div>
          </div>
        </section>

        <section id="values" aria-labelledby="values-heading" className="mx-auto max-w-6xl px-6 py-16 lg:px-12 md:py-24">
          <div className="mb-14 text-center">
            <p className="text-xs font-medium tracking-[0.2em] text-purple uppercase">
              Core Values
            </p>
            <h2 id="values-heading" className="mt-2 font-serif text-3xl font-bold">
              {labels.values}
            </h2>
            <div aria-hidden="true" className="mx-auto mt-3 h-0.5 w-8 rounded-full bg-yellow/60" />
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-6">
            {valueTexts.map((text, index) => (
              <div
                key={text}
                className={index < 3 ? "md:col-span-2" : "md:col-span-3"}
              >
                <ValueCard text={text} english={valueEnglish[index]} />
              </div>
            ))}
          </div>
        </section>

        <section id="philosophy" aria-labelledby="philosophy-heading" className="bg-sand/60 py-20 md:py-28">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-6 lg:grid-cols-12 lg:gap-16 lg:px-12">
            <div className="lg:col-span-5">
              <p className="mb-3 text-xs font-medium tracking-[0.2em] text-purple uppercase">
                Our Philosophy
              </p>
              <h2 id="philosophy-heading" className="mb-8 font-serif text-4xl font-bold">
                {labels.philosophy}
              </h2>
              <blockquote className="border-l-4 border-yellow pl-6 font-serif text-2xl leading-snug font-semibold">
                {sloganLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </blockquote>
            </div>
            <div className="rounded-xl bg-paper p-8 shadow-card sm:p-12 lg:col-span-7">
              <div className="space-y-6 text-base leading-relaxed text-muted sm:text-lg">
                {philosophy.map((paragraph, index) => (
                  <p
                    key={paragraph}
                    className={
                      index === philosophy.length - 1
                        ? "font-serif text-xl font-bold text-purple sm:text-2xl"
                        : undefined
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="next" aria-labelledby="next-heading" className="mx-auto max-w-6xl px-6 py-20 lg:px-12 md:py-28">
          <div className="mb-16 text-center">
            <p className="text-xs font-medium tracking-[0.2em] text-purple uppercase">
              Journey
            </p>
            <h2 id="next-heading" className="mt-2 font-serif text-3xl font-bold">
              {labels.next}
            </h2>
            <div aria-hidden="true" className="mx-auto mt-3 h-0.5 w-8 rounded-full bg-purple/60" />
          </div>
          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {journeys.map((stage, index) => (
              <li key={stage.title} className="flex flex-col rounded-xl bg-paper p-6 shadow-card">
                <div className="mb-5 flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-full bg-purple font-serif text-sm font-bold text-cream">
                    {index + 1}
                  </span>
                  <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs text-muted">
                    可以开始
                  </span>
                </div>
                <h3 className="mb-2 font-serif text-lg font-bold">{stage.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{stage.note}</p>
                <div className="mt-5">
                  {stage.kind === "wizard" ? (
                    <OpenPreviewButton className="min-h-11 rounded-lg px-4 py-2 text-sm">
                      {stage.action}
                    </OpenPreviewButton>
                  ) : (
                    <Link href={stage.href} className={`${quietLinkClass} min-h-11 px-4 text-sm`}>
                      {stage.action}
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-16 flex flex-col items-center gap-6 text-center">
            <p className="font-serif text-sm text-muted">
              从建立第一份平静温和的皮肤记录开始。
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <OpenPreviewButton className="rounded-lg px-10 py-3.5 text-sm shadow-card">
                {labels.start}
              </OpenPreviewButton>
              <Link href="/community" className={quietLinkClass}>
                进入无焦虑互助社区
              </Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="mt-12 border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-12 md:flex-row md:items-center lg:px-12">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-8">
            <span className="inline-flex items-center gap-2 font-serif text-lg font-bold">
              <span aria-hidden="true" className="size-2 rounded-full bg-purple" />
              <span aria-hidden="true" className="size-2 rounded-full bg-yellow" />
              Mikee
            </span>
            <p className="font-serif text-sm text-muted">{slogan}</p>
          </div>
          <a href="#top" className="inline-flex min-h-11 items-center text-sm text-muted">
            {labels.top}
          </a>
        </div>
      </footer>
    </>
  );
}
