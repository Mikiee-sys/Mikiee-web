"use client";

import { useMemo, useState } from "react";
import { primaryButtonClass, quietLinkClass } from "@/shared/content/ui";
import { useSkinProfile } from "../profile-wizard/components/preview-provider";
import {
  buildProfileSummary,
  extractProfileHighlights,
  totalQuestionCount,
} from "../profile-wizard/lib/profile-wizard";

const subtleButtonClass =
  "optical-glass-btn inline-flex min-h-10 cursor-pointer items-center justify-center px-3.5 py-1.5 text-sm font-medium text-ink";

export function ProfileSummaryCard() {
  const {
    status,
    answers,
    answeredCount,
    openPreview,
    resumePreview,
    openEditProfile,
    resetProfile,
  } = useSkinProfile();
  const [expanded, setExpanded] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const totalCount = useMemo(() => totalQuestionCount(), []);
  const highlights = useMemo(
    () => extractProfileHighlights(answers),
    [answers],
  );
  const summaryGroups = useMemo(() => buildProfileSummary(answers), [answers]);

  if (status === "unstarted") {
    return (
      <section
        aria-labelledby="skin-profile-heading"
        data-profile-status="unstarted"
        className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="skin-profile-heading" className="text-2xl leading-snug">
            初次皮肤档案
          </h2>
          <span className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-purple">
            随时可开始 · 可跳过
          </span>
        </div>
        <p className="mt-3 text-base leading-relaxed text-ink">
          这是一段轻轻的自我了解，帮助你梳理肤质、敏感倾向与当前关注方向。不是诊断，也没有标准答案，不确定时可以先跳过。
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            className={primaryButtonClass}
            onClick={openPreview}
          >
            开始皮肤档案
          </button>
        </div>
      </section>
    );
  }

  if (status === "in_progress") {
    return (
      <section
        aria-labelledby="skin-profile-heading"
        data-profile-status="in_progress"
        className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="skin-profile-heading" className="text-2xl leading-snug">
            继续我的皮肤档案
          </h2>
          <span className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-purple">
            进行中 · 已自述 {answeredCount} / {totalCount} 项
          </span>
        </div>
        <p className="mt-3 text-base leading-relaxed text-ink">
          已为你保留本次访问里选好的内容，不用一次写完，随时可以接着往下填。
        </p>
        {highlights.length > 0 ? (
          <ul
            aria-label="已记录的皮肤自述摘要"
            className="mt-4 flex flex-wrap gap-2 p-0 list-none"
          >
            {highlights.map((item) => (
              <li
                key={item.id}
                className="rounded-md bg-cream px-3 py-1.5 text-sm font-bold text-ink"
              >
                <span className="text-purple">{item.label}：</span>
                <span>{item.value}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            className={primaryButtonClass}
            onClick={resumePreview}
          >
            继续上次进度
          </button>
          <button
            type="button"
            className={quietLinkClass}
            onClick={openPreview}
          >
            从头重填
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="skin-profile-heading"
      data-profile-status="completed"
      className="rounded-lg border border-line bg-paper p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block size-2.5 rounded-full bg-yellow"
          />
          <h2 id="skin-profile-heading" className="text-2xl leading-snug">
            我的皮肤画像小结
          </h2>
        </div>
        <span className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-purple">
          已完成自述 · {answeredCount} / {totalCount} 项
        </span>
      </div>
      <p className="mt-2 text-base leading-relaxed text-ink">
        以下为你的个人自述整理，不是诊断；换季或皮肤状态变化时，随时可以按维度更新。
      </p>

      {highlights.length > 0 ? (
        <dl className="mt-4 grid gap-3 rounded-md bg-cream p-4 sm:grid-cols-2">
          {highlights.map((item) => (
            <div key={item.id} className="min-w-0">
              <dt className="text-sm font-bold text-purple">{item.label}</dt>
              <dd className="m-0 mt-0.5 break-words text-base leading-relaxed text-ink">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-4 rounded-md bg-cream p-4 text-base leading-relaxed text-ink">
          本次走完了初次了解，具体选项暂未填写。想记录时，点下方「修改档案」即可随时补充。
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-expanded={expanded}
          className={subtleButtonClass}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? "收起完整 5 维度自述" : "展开完整 5 维度自述"}
        </button>
        <button
          type="button"
          className={subtleButtonClass}
          onClick={() => openEditProfile(0)}
        >
          修改档案
        </button>
        {confirmingReset ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border-2 border-purple bg-chip px-3 py-1.5 text-sm font-bold text-purple"
              onClick={() => {
                resetProfile();
                setExpanded(false);
                setConfirmingReset(false);
              }}
            >
              确认清空并重填
            </button>
            <button
              type="button"
              className={subtleButtonClass}
              onClick={() => setConfirmingReset(false)}
            >
              取消
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md px-3 py-1.5 text-sm font-bold text-ink/80 underline hover:text-purple"
            onClick={() => setConfirmingReset(true)}
          >
            清空重填
          </button>
        )}
      </div>

      {expanded ? (
        <div className="mt-5 grid gap-4 border-t border-line pt-5">
          {summaryGroups.map((group) => (
            <article
              key={group.stepId}
              className="rounded-md border border-line bg-cream p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg leading-snug">
                  {group.stepIndex + 1}. {group.title}
                </h3>
                <button
                  type="button"
                  className="inline-flex min-h-9 cursor-pointer items-center rounded-md border border-line bg-paper px-3 py-1 text-sm font-bold text-purple hover:border-purple"
                  onClick={() => openEditProfile(group.stepIndex)}
                >
                  修改此步
                </button>
              </div>
              <dl className="mt-3 grid gap-2.5 text-base leading-relaxed">
                {group.items.map((item) => (
                  <div
                    key={item.questionId}
                    className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2"
                  >
                    <dt className="shrink-0 text-sm font-bold text-purple">
                      {item.label}：
                    </dt>
                    <dd className="m-0 break-words text-sm text-ink sm:text-base">
                      {item.values.length > 0 ? item.values.join("、") : "暂未填写"}
                      {item.note ? `（补充：${item.note}）` : ""}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
