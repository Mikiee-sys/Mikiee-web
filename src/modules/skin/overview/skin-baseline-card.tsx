"use client";

import Link from "next/link";
import type { BaselineSummaryResult } from "./lib/observation-data";

export function SkinBaselineCard({
  baseline,
}: {
  baseline: BaselineSummaryResult;
}) {
  return (
    <section className="flex flex-col justify-between rounded-2xl border border-skin-line bg-skin-surface p-6 shadow-card">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold text-skin-ink">
            首次分区基线
          </h2>
          <span className="rounded-full bg-skin-accent-soft px-3 py-1 text-xs font-medium text-skin-accent">
            {baseline.hasAnyBaseline ? "已归档为起点基线" : "待建立起点基线"}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-skin-muted">
          作为后续对比的起点参考。未填与不确定格子不会折算为 0。
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {baseline.areas.map((area) => (
            <span
              key={area.id}
              className="inline-flex items-center gap-1.5 rounded-xl border border-skin-line bg-skin-canvas px-3 py-1.5 text-xs text-skin-ink"
            >
              <span className="font-medium">{area.label}</span>
              <span className="font-bold text-skin-primary">
                {area.hasData ? `${area.explicitTotal}` : "未记"}
              </span>
            </span>
          ))}
        </div>

        <div className="mt-4 rounded-xl bg-skin-primary-soft px-4 py-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-skin-primary">
              T 区（额头 + 鼻子）汇总
            </span>
            <span className="font-bold text-skin-primary">
              {baseline.hasAnyBaseline ? `${baseline.tZoneTotal} 处` : "待记录"}
            </span>
          </div>
          <p className="mt-1 text-skin-muted">
            仅汇总已明确填写数字的格子，留空格子不参与求和。
          </p>
        </div>

        <div className="mt-4 rounded-xl border border-skin-line bg-skin-canvas px-4 py-3 text-xs text-skin-muted">
          <p className="font-bold text-skin-ink">基线完整度分布</p>
          <p className="mt-1">
            明确数值 {baseline.explicitCells} 格 · 不确定{" "}
            {baseline.uncertainCells} 格 · 未填 {baseline.emptyCells} 格
          </p>
        </div>
      </div>

      <div className="mt-5 border-t border-skin-line pt-4">
        <Link
          href="/first-record"
          className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-skin-primary/30 bg-skin-primary-soft px-4 text-xs font-bold text-skin-primary transition-colors hover:bg-skin-primary hover:text-skin-surface"
        >
          查看或微调基线记录
        </Link>
      </div>
    </section>
  );
}
