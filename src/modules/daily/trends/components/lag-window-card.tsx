"use client";

import { useMemo } from "react";
import type { CheckinRecord } from "../../shared/lib/types";
import { computeLagWindowSummary } from "../lib/lag-window";

export function LagWindowCard({
  records,
  skinDates,
}: {
  records: CheckinRecord[];
  skinDates: string[];
}) {
  const rows = useMemo(
    () => computeLagWindowSummary(records, skinDates),
    [records, skinDates],
  );

  return (
    <section
      aria-labelledby="lag-window-heading"
      className="mt-6 rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="lag-window-heading"
          className="font-sans text-lg font-semibold tracking-[-0.015em] text-ink"
        >
          1–5 天滞后窗口同步观察
        </h2>
        <span className="text-xs text-ink-muted">仅陈述时间配对 · 非因果定性</span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
        将日常记录（睡眠 / 饮食 / 心情）与后续 1–5 天的皮肤记录按日期对齐，帮你观察同步变化。空白与不确定项不会按 0 补齐。
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line text-ink-muted">
              <th className="py-2 pr-3 font-semibold">滞后窗口</th>
              <th className="py-2 pr-3 font-semibold">睡眠配对</th>
              <th className="py-2 pr-3 font-semibold">饮食配对</th>
              <th className="py-2 pr-3 font-semibold">心情配对</th>
              <th className="py-2 font-semibold">说明</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.lagDays} className="border-b border-line/60 text-ink">
                <td className="py-2 pr-3 font-semibold tabular-nums text-primary">
                  +{row.lagDays} 天
                </td>
                <td className="py-2 pr-3 tabular-nums">{row.sleepRecordedPairs}</td>
                <td className="py-2 pr-3 tabular-nums">{row.dietRecordedPairs}</td>
                <td className="py-2 pr-3 tabular-nums">{row.moodRecordedPairs}</td>
                <td className="py-2 text-ink-muted">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
