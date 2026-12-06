"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { SiteFooter } from "@/shared/components/site-shell";
import { labels } from "@/shared/content/ui";
import { useRecordDraft } from "../first-record/components/record-draft";
import { useWizardProfile } from "../profile-wizard/components/preview-provider";
import {
  buildBaselineSummary,
  buildProfileSummary,
} from "./lib/observation-data";
import { SkinBaselineCard } from "./skin-baseline-card";
import { SkinProfileSummaryCard } from "./skin-profile-summary-card";
import { SkinTrendChartCard } from "./skin-trend-chart-card";

const noopSubscribe = () => () => {};

function getLocalToday(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function SkinOverview() {
  const today = useSyncExternalStore(
    noopSubscribe,
    getLocalToday,
    () => "2026-12-06",
  );
  const { answers, editPreview, resetAnswers } = useWizardProfile();
  const { draft, entriesByDate, routineEvents, addRoutineEvent } =
    useRecordDraft();

  const profileSummary = useMemo(
    () => buildProfileSummary(answers),
    [answers],
  );
  const baselineSummary = useMemo(
    () => buildBaselineSummary(draft.cells),
    [draft.cells],
  );
  const liveEntries = useMemo(
    () => Object.values(entriesByDate).flat(),
    [entriesByDate],
  );

  return (
    <div className="min-h-screen bg-skin-canvas text-skin-ink">
      <a className="skip-link" href="#skin-main">
        {labels.skip}
      </a>

      {/* 素肌观察 /skin independent top bar */}
      <header className="sticky top-0 z-40 border-b border-skin-line bg-skin-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 lg:px-12">
          <div className="flex items-center gap-4">
            <Link
              href="/skin"
              className="flex items-center gap-2.5 text-base font-bold text-skin-ink"
            >
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-xl bg-skin-primary text-xs font-bold text-skin-surface"
              >
                素
              </span>
              <span className="font-serif text-lg">素肌观察</span>
            </Link>
            <Link
              href="/"
              className="hidden text-xs font-medium text-skin-muted hover:text-skin-primary sm:inline-flex"
            >
              ← 返回 Mikee 首页
            </Link>
            <nav aria-label="其他板块" className="flex items-center gap-3">
              <Link
                href="/daily"
                className="text-xs font-medium text-skin-muted hover:text-skin-primary"
              >
                日常生活
              </Link>
              <Link
                href="/community"
                className="text-xs font-medium text-skin-muted hover:text-skin-primary"
              >
                同行互助
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/first-record"
              className="hidden min-h-9 items-center rounded-xl border border-skin-line bg-skin-surface px-3.5 text-xs font-bold text-skin-ink hover:border-skin-primary/40 sm:inline-flex"
            >
              首次记录
            </Link>
            <Link
              href="/daily-log"
              className="inline-flex min-h-9 items-center rounded-xl bg-skin-primary px-4 text-xs font-bold text-skin-surface shadow-soft transition-colors hover:bg-skin-primary-hover"
            >
              今日皮肤记录
            </Link>
          </div>
        </div>
      </header>

      <main
        id="skin-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl space-y-6 px-6 py-8 lg:px-12"
      >
        {/* Title & Privacy Strip */}
        <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-skin-primary-soft px-3.5 py-1 text-xs font-medium text-skin-primary">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-skin-primary"
              />
              个人观察空间 · 不做诊断，只陪你记变化
            </span>
            <h1 className="mt-3 font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight font-bold text-skin-ink">
              皮肤管理 · 个人观察空间
            </h1>
          </div>
          <Link
            href="/"
            className="text-xs font-medium text-skin-muted hover:text-skin-primary sm:hidden"
          >
            ← 返回 Mikee 首页
          </Link>
        </section>

        <div className="rounded-xl border border-skin-line bg-skin-surface px-4 py-3 text-xs leading-relaxed text-skin-muted shadow-soft">
          <span className="font-bold text-skin-ink">隐私与记录边界：</span>
          所有画像、基线和变化观察默认仅留在本次访问的内存里，不自动上传，也不折算成好坏评分。
        </div>

        {/* 12-col Asymmetric Top Status Row */}
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SkinProfileSummaryCard
              summary={profileSummary}
              onEdit={editPreview}
              onReset={resetAnswers}
            />
          </div>
          <div className="lg:col-span-5">
            <SkinBaselineCard baseline={baselineSummary} />
          </div>
        </div>

        {/* Primary Feature Section: Trend Chart & Skincare Events */}
        <SkinTrendChartCard
          today={today}
          liveEntries={liveEntries}
          routineEvents={routineEvents}
          onAddEvent={addRoutineEvent}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
