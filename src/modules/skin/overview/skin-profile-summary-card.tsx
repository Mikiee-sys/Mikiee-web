"use client";

import { useState } from "react";
import type { ProfileSummaryResult } from "./lib/observation-data";

export function SkinProfileSummaryCard({
  summary,
  onEdit,
  onReset,
}: {
  summary: ProfileSummaryResult;
  onEdit: () => void;
  onReset: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-skin-line bg-skin-surface p-6 shadow-card">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold text-skin-ink">
            我的皮肤画像小结
          </h2>
          <span className="rounded-full bg-skin-primary-soft px-3 py-1 text-xs font-medium text-skin-primary">
            {summary.hasAnyAnswer
              ? `已完成自述 · ${summary.answeredQuestions} / ${summary.totalQuestions} 项`
              : `示例预览 · 0 / ${summary.totalQuestions} 项`}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-skin-muted">
          仅反映你在初次档案中的主观自述，不作为皮肤科诊断结论。
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-skin-mist px-4 py-3">
            <p className="text-xs text-skin-muted">自述肤质</p>
            <p className="mt-1 text-sm font-bold text-skin-ink">
              {summary.highlights.skinType}
            </p>
          </div>
          <div className="rounded-xl bg-skin-mist px-4 py-3">
            <p className="text-xs text-skin-muted">敏感表现</p>
            <p className="mt-1 text-sm font-bold text-skin-ink">
              {summary.highlights.sensitivity}
            </p>
          </div>
          <div className="rounded-xl bg-skin-mist px-4 py-3">
            <p className="text-xs text-skin-muted">主要皮肤困扰</p>
            <p className="mt-1 text-sm font-bold text-skin-ink">
              {summary.highlights.concerns}
            </p>
          </div>
          <div className="rounded-xl bg-skin-mist px-4 py-3">
            <p className="text-xs text-skin-muted">主要出现部位</p>
            <p className="mt-1 text-sm font-bold text-skin-ink">
              {summary.highlights.areas}
            </p>
          </div>
        </div>

        {expanded ? (
          <div className="mt-4 space-y-2 border-t border-skin-line pt-4">
            {summary.dimensions.map((dim) => (
              <div
                key={dim.id}
                className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-skin-canvas px-3 py-2 text-xs"
              >
                <span className="font-bold text-skin-ink">
                  {dim.title}（{dim.answeredCount}/{dim.totalCount}）
                </span>
                <span className="text-skin-muted">{dim.summaryText}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-skin-line pt-4">
        <button
          type="button"
          className="cursor-pointer text-xs font-bold text-skin-primary hover:underline"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? "收起 5 维度自述" : "展开完整 5 维度自述"}
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="min-h-9 cursor-pointer rounded-lg border border-skin-line bg-skin-canvas px-3.5 text-xs font-bold text-skin-ink transition-colors hover:border-skin-primary/50"
            onClick={onEdit}
          >
            修改档案
          </button>
          <button
            type="button"
            className="min-h-9 cursor-pointer rounded-lg px-3 text-xs text-skin-muted hover:text-skin-ink"
            onClick={onReset}
          >
            清空重填
          </button>
        </div>
      </div>
    </section>
  );
}
