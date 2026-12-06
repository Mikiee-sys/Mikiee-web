import Link from "next/link";
import { OpenPreviewButton } from "@/modules/skin";
import { SiteFooter, SiteHeader } from "@/shared/components/site-shell";
import { labels, quietLinkClass } from "@/shared/content/ui";

const entries = [
  {
    href: "/checkin",
    title: "睡眠、运动与心情",
    note: "三块都可以只填一部分。留空表示没填，不会当成 0。记录只留在这次访问里。",
    action: "去记录",
  },
  {
    href: "/trends",
    title: "趋势与对照",
    note: "只看这次访问里记下的日子。缺记录保持留白，不补成 0，也不说明谁导致了谁。",
    action: "查看趋势",
  },
] as const;

export function DailyOverview() {
  return (
    <>
      <a className="skip-link" href="#daily-main">
        {labels.skip}
      </a>
      <SiteHeader
        activeNav="daily"
        cta={
          <OpenPreviewButton className="rounded-lg px-5 py-2.5 text-sm">
            {labels.start}
          </OpenPreviewButton>
        }
      />
      <main
        id="daily-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl px-6 py-12 lg:px-8 lg:py-16"
      >
        <p className="inline-flex items-center gap-2 rounded-full bg-mist px-3.5 py-1 text-xs font-medium text-primary">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          日常生活 · 按自己的节奏
        </p>
        <h1 className="mt-4 font-serif text-[clamp(1.85rem,4vw,2.75rem)] leading-tight font-bold">
          日常生活
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
          这里记睡眠、运动和当天的感受。没有连续打卡，也没有断签催促。皮肤当天的变化在皮肤管理里另记。
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {entries.map((entry) => (
            <article
              key={entry.href}
              className="flex flex-col justify-between rounded-xl border border-line bg-surface p-7 shadow-card"
            >
              <div>
                <h2 className="font-serif text-xl font-bold">{entry.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">{entry.note}</p>
              </div>
              <Link href={entry.href} className={`${quietLinkClass} mt-6 w-fit text-sm`}>
                {entry.action}
              </Link>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
