"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { useCheckinSession } from "../../shared/components/checkin-session";
import { useVisitToday } from "../../shared/components/visit-clock";
import {
  MOOD_LABEL,
  RANGE_OPTIONS,
  buildTrends,
  isRangeKey,
  type Comparison,
  type RangeKey,
  type TrendsResult,
} from "../lib/analysis";
import { formatMinutes } from "../../shared/lib/date";
import { OpenPreviewButton } from "@/modules/skin";
import { SiteFooter, SiteHeader } from "@/shared/components/site-shell";
import { labels, primaryButtonClass, quietLinkClass } from "@/shared/content/ui";

const RANGE_LABEL: Record<RangeKey, string> = {
  7: "近 7 天",
  14: "近 14 天",
  30: "近 30 天",
};

const rangeListeners = new Set<() => void>();

function subscribeRange(onStoreChange: () => void): () => void {
  rangeListeners.add(onStoreChange);
  return () => rangeListeners.delete(onStoreChange);
}

function readRange(): RangeKey {
  const value = Number(new URLSearchParams(window.location.search).get("range"));
  return isRangeKey(value) ? value : 7;
}

function chooseRange(next: RangeKey) {
  window.history.replaceState(null, "", `/trends?range=${next}`);
  rangeListeners.forEach((listener) => listener());
}

export function TrendsView() {
  const { records } = useCheckinSession();
  const today = useVisitToday();
  const range = useSyncExternalStore(subscribeRange, readRange, () => 7 as RangeKey);
  const data = useMemo(
    () => (today ? buildTrends(records, { range, today }) : null),
    [records, range, today],
  );

  function choose(next: RangeKey) {
    chooseRange(next);
  }

  return (
    <>
      <a className="skip-link" href="#trends-main">
        {labels.skip}
      </a>
      <SiteHeader
        activeNav="daily"
        rightLink={
          <Link
            href="/checkin"
            className="inline-flex min-h-11 items-center text-sm font-bold text-primary hover:underline"
          >
            ← 回去打卡
          </Link>
        }
        cta={
          <OpenPreviewButton className="rounded-lg px-5 py-2.5 text-sm">
            {labels.start}
          </OpenPreviewButton>
        }
      />

      <main id="trends-main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-6 py-10 lg:px-12">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-mist px-3.5 py-1 text-xs font-medium text-primary">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              温和复盘 · 相关性不等于因果
            </p>
            <h1 className="mt-3 font-serif text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-bold text-ink">
              趋势与对照
            </h1>
            <p className="mt-2 text-sm text-muted">
              睡眠、运动、心情。只看这次访问里记下的日子。
            </p>
          </div>

          <div
            className="inline-flex w-fit items-center rounded-xl border border-line bg-surface p-1 shadow-soft"
            role="tablist"
            aria-label="时间范围"
          >
            {RANGE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={option === range}
                className={
                  option === range
                    ? "cursor-pointer rounded-lg bg-primary px-4 py-2 text-xs font-bold text-surface shadow-soft"
                    : "cursor-pointer rounded-lg px-4 py-2 text-xs font-medium text-muted hover:text-ink"
                }
                onClick={() => choose(option)}
              >
                {RANGE_LABEL[option]}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 rounded-xl border border-line bg-mist/75 px-5 py-3.5 text-sm font-medium leading-relaxed text-ink">
          科学边界说明：这些记录只存在这次访问里。刷新或关闭后会消失。缺记录不是 0，未记录的日期保持留白，绝不拉低均值。
        </p>

        {data ? (
          <>
            {data.coverage.recorded === 0 ? (
              <section className="mt-8 rounded-xl border border-line bg-surface p-8 shadow-card">
                <h2 className="font-serif text-2xl font-bold text-ink">
                  这段时间还没有记录
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                  记满几天以后，这里会出现睡眠、运动和心情的分布，以及它们在同一天的对照。对照只描述数字差别，不说明谁导致了谁。
                </p>
                <Link
                  href="/checkin"
                  className={`${primaryButtonClass} mt-6 inline-flex w-fit rounded-lg px-6 py-2.5 text-sm`}
                >
                  去打卡
                </Link>
              </section>
            ) : (
              <div className="mt-8 space-y-8">
                {/* 3-Column Objective Summary */}
                <section className="grid gap-5 md:grid-cols-3" aria-label="周期摘要">
                  <article className="rounded-xl border border-line bg-surface p-6 shadow-card">
                    <p className="text-xs font-medium text-muted">已记录天数 · 允许留白</p>
                    <p className="mt-3 font-serif text-3xl font-bold text-ink">
                      {data.coverage.recorded} 天
                      <span className="ml-2 font-sans text-sm font-normal text-muted">
                        / 近 {data.coverage.window} 天
                      </span>
                    </p>
                    <p className="mt-3 text-xs text-muted">
                      {data.coverage.missing > 0
                        ? `其余 ${data.coverage.missing} 天为自然留白，无需补卡`
                        : "这段时间每天都有记录"}
                      {data.coverage.partial > 0 ? ` · 部分记录 ${data.coverage.partial} 天` : ""}
                    </p>
                  </article>

                  <article className="rounded-xl border border-line bg-surface p-6 shadow-card">
                    <p className="text-xs font-medium text-muted">平均睡眠时长 · 基于已记夜晚</p>
                    <p className="mt-3 font-serif text-3xl font-bold text-ink">
                      {data.sleep.avgDisplay}
                    </p>
                    <p className="mt-3 text-xs text-muted">
                      {data.sleep.nights} 晚样本
                      {data.sleep.minMinutes != null && data.sleep.maxMinutes != null
                        ? ` · 最短 ${formatMinutes(data.sleep.minMinutes)} · 最长 ${formatMinutes(data.sleep.maxMinutes)}`
                        : ""}
                    </p>
                  </article>

                  <article className="rounded-xl border border-line bg-surface p-6 shadow-card">
                    <p className="text-xs font-medium text-muted">运动与活动记录</p>
                    <p className="mt-3 font-serif text-3xl font-bold text-ink">
                      {data.exercise.activeDays} 天有运动
                    </p>
                    <p className="mt-3 text-xs text-muted">
                      共 {data.exercise.totalMinutes} 分钟 · 没有运动 {data.exercise.restDays} 天
                      {data.exercise.unclearDays > 0 ? ` · 记不清 ${data.exercise.unclearDays} 天` : ""}
                    </p>
                  </article>
                </section>

                {/* Two-Column Visualization Area */}
                <section className="grid items-start gap-6 lg:grid-cols-12">
                  <div className="space-y-6 lg:col-span-8">
                    <SleepAndExerciseTimeline data={data} />
                  </div>
                  <div className="space-y-6 lg:col-span-4">
                    <MoodSummaryCard data={data} />
                  </div>
                </section>

                {/* Same-day Comparisons */}
                <section className="space-y-4">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-ink">对照</h2>
                    <p className="mt-1 text-sm text-muted">
                      只看一起出现的情况，不排好坏，也不推断因果，不是诊断。
                    </p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {data.comparisons.map((comparison) => (
                      <CompareCard key={comparison.id} comparison={comparison} />
                    ))}
                  </div>
                </section>

                {/* Diet, Water & Triggers Observation Summary */}
                <section className="rounded-xl border border-line bg-surface p-6 shadow-card">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-serif text-xl font-bold text-ink">
                      饮食、饮水与触发因素观察
                    </h2>
                    <span className="text-xs text-muted">仅陈述同步记录，不做因果定性</span>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-3">
                    <div className="rounded-xl bg-canvas p-4 ring-1 ring-line">
                      <p className="text-xs font-bold text-muted">
                        饮食记录（{data.lifestyle.dietRecordedDays} 天）
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {data.lifestyle.dietCounts.length > 0 ? (
                          data.lifestyle.dietCounts.map((item) => (
                            <span
                              key={item.key}
                              className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-primary"
                            >
                              {item.label} · {item.count} 天
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-muted">暂未标记具体饮食标签</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-xl bg-canvas p-4 ring-1 ring-line">
                      <p className="text-xs font-bold text-muted">
                        饮水量（{data.lifestyle.waterRecordedDays} 天）
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {data.lifestyle.waterCounts.length > 0 ? (
                          data.lifestyle.waterCounts.map((item) => (
                            <span
                              key={item.key}
                              className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-primary"
                            >
                              {item.label} · {item.count} 天
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-muted">留空天数不会算作没喝水</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-xl bg-canvas p-4 ring-1 ring-line">
                      <p className="text-xs font-bold text-muted">
                        按需补充（触发 {data.lifestyle.triggerRecordedDays} 天 · 周期{" "}
                        {data.lifestyle.cycleRecordedDays} 天）
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {data.lifestyle.triggerCounts.length > 0 ? (
                          data.lifestyle.triggerCounts.map((item) => (
                            <span
                              key={item.key}
                              className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent"
                            >
                              {item.label} · {item.count} 天
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-muted">暂未展开记录触发事件</span>
                        )}
                        {data.lifestyle.latestCycle ? (
                          <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-primary">
                            最近周期：{data.lifestyle.latestCycle}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </>
        ) : (
          <p className="mt-6 text-sm text-muted">正在按上海时区整理这几天。</p>
        )}
      </main>
      <SiteFooter
        rightAction={
          <Link href="/checkin" className={`${quietLinkClass} text-sm`}>
            去记录今天的生活状态 →
          </Link>
        }
      />
    </>
  );
}

function SleepAndExerciseTimeline({ data }: { data: TrendsResult }) {
  const sleepValues = data.days
    .map((day) => day.sleepMinutes)
    .filter((value): value is number => value != null);
  const scale = Math.max(600, ...sleepValues);

  return (
    <article className="rounded-xl border border-line bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-lg font-bold text-ink">
            睡眠与运动留白时间轴
          </h2>
          <p className="mt-1 text-xs text-muted">
            纵轴展示已记录夜晚的睡眠时长，虚线槽位代表未记录留白（不按 0 分钟算）
          </p>
        </div>
        <span className="rounded-full bg-mist px-3 py-1 text-xs text-muted">
          近 {data.coverage.window} 天
        </span>
      </div>

      <div
        className="mt-6 grid h-56 items-end gap-1.5"
        style={{ gridTemplateColumns: `repeat(${data.days.length}, minmax(0, 1fr))` }}
        role="img"
        aria-label="每天的实际睡眠时长与运动记录"
      >
        {data.days.map((day) => {
          const pct =
            day.sleepMinutes != null
              ? Math.max(12, Math.round((day.sleepMinutes / scale) * 100))
              : 0;
          const hasExercise = day.exerciseStatus === "yes";
          return (
            <div
              key={day.date}
              className="flex h-full min-w-0 flex-col items-center justify-end gap-1.5"
              title={`${day.monthDay} ${
                day.sleepMinutes != null ? formatMinutes(day.sleepMinutes) : "未记录"
              }`}
            >
              {day.sleepMinutes != null ? (
                <div
                  className="w-full max-w-6 rounded-lg bg-primary/85 transition-colors hover:bg-primary"
                  style={{ height: `${pct}%` }}
                />
              ) : (
                <div className="flex h-[72%] w-full max-w-6 items-center justify-center rounded-lg border border-dashed border-line bg-canvas">
                  <span className="text-[10px] text-muted [writing-mode:vertical-rl]">
                    留白
                  </span>
                </div>
              )}
              <div className="flex h-2.5 items-center justify-center">
                {hasExercise ? (
                  <span
                    aria-label="当日有运动记录"
                    className="size-2 rounded-full bg-accent"
                  />
                ) : null}
              </div>
              <span className="truncate text-[10px] text-muted">{day.dayOfMonth}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-line pt-4 text-xs text-muted">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-3 rounded bg-primary/85" />
          睡眠时长（已记录）
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-accent" />
          当日有运动记录
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-3 rounded border border-dashed border-line bg-canvas" />
          未记录留白（非 0）
        </span>
      </div>
    </article>
  );
}

function MoodSummaryCard({ data }: { data: TrendsResult }) {
  return (
    <article className="rounded-xl border border-line bg-surface p-6 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg font-bold text-ink">日常感受分布</h2>
        <span className="text-xs text-muted">{data.mood.answeredDays} 天已选</span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">
        「说不清」和「暂不回答」不进下面的次数统计。
      </p>

      <div className="mt-4 space-y-2">
        {data.mood.counts.length > 0 ? (
          data.mood.counts.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between rounded-lg bg-mist/60 px-3.5 py-2 text-xs"
            >
              <span className="font-medium text-ink">{item.label}</span>
              <span className="font-bold text-primary">{item.count} 天</span>
            </div>
          ))
        ) : (
          <p className="rounded-lg bg-canvas px-3.5 py-2.5 text-xs text-muted">
            这段时间没有选出具体感受
          </p>
        )}
      </div>

      <ul className="mt-5 space-y-2 border-t border-line pt-4 text-xs">
        {data.days.slice(-7).map((day) => (
          <li key={day.date} className="flex flex-wrap items-center gap-1.5">
            <span className="w-14 shrink-0 font-bold text-ink">{day.monthDay}</span>
            {day.moodState === "answered"
              ? day.moodTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-mist px-2.5 py-0.5 font-medium text-primary"
                  >
                    {MOOD_LABEL[tag]}
                  </span>
                ))
              : null}
            {day.moodState === "unclear" ? (
              <span className="text-muted">说不清</span>
            ) : null}
            {day.moodState === "declined" ? (
              <span className="text-muted">暂不回答</span>
            ) : null}
            {day.moodState === "missing" ? (
              <span className="text-muted">未记录</span>
            ) : null}
          </li>
        ))}
      </ul>
    </article>
  );
}

function CompareCard({ comparison }: { comparison: Comparison }) {
  const max = Math.max(1, ...comparison.groups.map((group) => group.value ?? 0));
  return (
    <article className="rounded-xl border border-line border-l-4 border-l-primary bg-surface p-6 shadow-card">
      <h3 className="font-serif text-lg font-bold leading-snug text-ink">
        {comparison.title}
      </h3>
      {comparison.hint ? (
        <p className="mt-1.5 text-xs leading-relaxed text-muted">{comparison.hint}</p>
      ) : null}
      <div className="mt-4 grid gap-3 text-sm">
        {comparison.groups.map((group) => (
          <div key={group.label}>
            <div className="flex justify-between gap-3">
              <span className="text-ink">
                {group.label}
                <span className="ml-2 text-xs text-muted">
                  {group.n > 0 ? `${group.n} 天` : "无记录"}
                </span>
              </span>
              <span className="font-bold text-primary">{group.display}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-mist">
              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width:
                    group.value == null
                      ? "0%"
                      : `${Math.max(4, Math.round((group.value / max) * 100))}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
      {comparison.status === "ok" && comparison.conclusion ? (
        <p className="mt-4 text-xs leading-relaxed text-muted">
          {comparison.conclusion} 这是同一批记录里的共同出现，不代表因果，也不是诊断。
        </p>
      ) : (
        <p className="mt-4 text-xs leading-relaxed text-muted">
          样本还不够。{comparison.insufficientNote ?? "再多记几天就能比较。"}
        </p>
      )}
    </article>
  );
}
