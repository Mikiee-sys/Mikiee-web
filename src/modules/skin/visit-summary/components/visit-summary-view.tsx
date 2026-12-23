"use client";

import { useMemo } from "react";
import { useCheckinSession } from "@/modules/daily";
import { SiteTopBar } from "@/shared/components/site-top-bar";
import { primaryButtonClass } from "@/shared/content/ui";
import { useDailySkinLog } from "../../daily-log/components/daily-log-provider";
import { extractRoutineEventsFromDaily } from "../../daily-log/lib/daily-log";
import { useRecordDraft } from "../../first-record/components/record-draft";
import {
  cellStatusLabel,
  countFilledCells,
  lesionTypes,
  recordAreas,
} from "../../first-record/lib/first-record";
import { useSkinProfile } from "../../profile-wizard/components/preview-provider";
import { extractProfileHighlights } from "../../profile-wizard/lib/profile-wizard";

export function VisitSummaryView() {
  const { answers, status: profileStatus } = useSkinProfile();
  const { draft } = useRecordDraft();
  const { daysByDate } = useDailySkinLog();
  const { records: checkinRecords } = useCheckinSession();

  const highlights = useMemo(() => extractProfileHighlights(answers), [answers]);
  const baselineStats = useMemo(() => countFilledCells(draft.cells), [draft.cells]);
  const recentSkinDays = useMemo(
    () =>
      Object.values(daysByDate)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 14),
    [daysByDate],
  );
  const routineEvents = useMemo(
    () => extractRoutineEventsFromDaily(daysByDate).slice(0, 10),
    [daysByDate],
  );
  const recentCheckins = useMemo(
    () => [...checkinRecords].sort((a, b) => b.localDate.localeCompare(a.localDate)).slice(0, 14),
    [checkinRecords],
  );

  return (
    <>
      <div className="print:hidden">
        <SiteTopBar
          activeNav="skin"
          backHref="/skin"
          rightSlot={
            <button
              type="button"
              onClick={() => window.print()}
              className={primaryButtonClass}
            >
              打印 / 存为 PDF
            </button>
          }
        />
      </div>

      <main
        id="visit-summary-main"
        tabIndex={-1}
        className="apple-enter mx-auto w-full max-w-5xl px-5 py-9 sm:px-8 lg:px-10 print:max-w-none print:px-0 print:py-0"
      >
        <article className="rounded-[28px] border border-line bg-surface p-6 shadow-soft sm:p-10 print:mt-0 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="border-b border-line pb-4">
          <p className="text-xs font-semibold text-primary">Serein · 静露 · 看诊一页纸</p>
          <h1 className="mt-1 font-sans text-2xl font-semibold text-ink sm:text-3xl">
            个人皮肤与日常观察摘要
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            仅供面诊沟通参考，非医疗诊断或因果定性；所有未填或不确定项均保留留白，绝不按 0 计算。数据仅来自本机浏览器。
          </p>
        </header>

        <section className="mt-6">
          <h2 className="font-sans text-lg font-semibold text-ink">
            一、皮肤档案自述（{profileStatus === "completed" ? "已完成" : profileStatus === "in_progress" ? "进行中" : "未填写"}）
          </h2>
          {highlights.length > 0 ? (
            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              {highlights.map((item) => (
                <div key={item.id} className="rounded-xl border border-line bg-canvas px-3.5 py-2.5">
                  <dt className="text-xs font-semibold text-primary">{item.label}</dt>
                  <dd className="mt-0.5 text-sm text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">暂未填写皮肤档案自述。</p>
          )}
        </section>

        <section className="mt-6">
          <h2 className="font-sans text-lg font-semibold text-ink">
            二、首次五分区基线记录
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            明确数值 {baselineStats.counted} 格 · 不确定 {baselineStats.uncertain} 格 · 未填 {baselineStats.empty} 格
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {recordAreas.map((area) => {
              const filled = lesionTypes
                .map((lesion) => ({
                  label: lesion.label,
                  status: cellStatusLabel(draft.cells[area.id][lesion.id]),
                  kind: draft.cells[area.id][lesion.id].kind,
                }))
                .filter((item) => item.kind !== "empty");
              return (
                <div key={area.id} className="rounded-xl border border-line bg-canvas px-3.5 py-2.5">
                  <p className="text-xs font-semibold text-ink">{area.label}</p>
                  {filled.length > 0 ? (
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {filled.map((f) => `${f.label}：${f.status}`).join(" · ")}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-ink-muted">未填</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="font-sans text-lg font-semibold text-ink">
            三、近期护肤变动事件（{routineEvents.length}）
          </h2>
          {routineEvents.length > 0 ? (
            <ul className="mt-2 grid gap-2 p-0 text-sm text-ink list-none">
              {routineEvents.map((ev) => (
                <li key={ev.id} className="rounded-xl border border-line bg-canvas px-3.5 py-2">
                  <span className="font-semibold tabular-nums text-primary">{ev.date}</span>
                  <span className="mx-2 text-ink-muted">·</span>
                  <span>{ev.title}</span>
                  {ev.note ? <span className="text-ink-muted">（{ev.note}）</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">暂未标记护肤变动事件。</p>
          )}
        </section>

        <section className="mt-6">
          <h2 className="font-sans text-lg font-semibold text-ink">
            四、近期每日记录概览（皮肤 {recentSkinDays.length} 天 / 日常 {recentCheckins.length} 天）
          </h2>
          {recentCheckins.length > 0 ? (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-ink-muted">
                    <th className="py-2 pr-3 font-semibold">日期</th>
                    <th className="py-2 pr-3 font-semibold">睡眠</th>
                    <th className="py-2 pr-3 font-semibold">运动</th>
                    <th className="py-2 pr-3 font-semibold">心情</th>
                    <th className="py-2 font-semibold">饮水/饮食</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCheckins.map((rec) => {
                    const sleepText = rec.sleep
                      ? `${rec.sleep.hours}h${rec.sleep.minutes > 0 ? `${rec.sleep.minutes}m` : ""}`
                      : "未填";
                    const totalExMin =
                      rec.exercise?.items.reduce((sum, it) => sum + it.minutes, 0) ?? 0;
                    const exerciseText =
                      rec.exercise?.status === "yes"
                        ? totalExMin > 0
                          ? `${totalExMin}分钟`
                          : "已运动"
                        : rec.exercise?.status === "no"
                          ? "无(0)"
                          : rec.exercise?.status === "unclear"
                            ? "记不清"
                            : "未填";
                    const moodText = rec.mood?.unclear
                      ? "说不清"
                      : rec.mood?.declined
                        ? "暂不回答"
                        : rec.mood?.tags?.length
                          ? rec.mood.tags.join("/")
                          : "未填";
                    const dietHydration = [
                      rec.hydration?.level ? `饮水:${rec.hydration.level}` : "",
                      rec.diet?.tags?.length ? `饮食:${rec.diet.tags.length}项` : "",
                    ]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <tr key={rec.localDate} className="border-b border-line/70 text-ink">
                        <td className="py-2 pr-3 tabular-nums font-medium">{rec.localDate}</td>
                        <td className="py-2 pr-3">{sleepText}</td>
                        <td className="py-2 pr-3">{exerciseText}</td>
                        <td className="py-2 pr-3">{moodText}</td>
                        <td className="py-2">{dietHydration || "未填"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">暂未录入日常打卡记录。</p>
          )}
        </section>
      </article>
      </main>
    </>
  );
}
