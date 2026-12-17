"use client";

import {
  CYCLE_PHASE_LABEL,
  CYCLE_SYMPTOM_LABEL,
  DIET_LABEL,
  HYDRATION_LABEL,
  TRIGGER_LABEL,
  type TrendsResult,
} from "../lib/analysis";

const cardClass =
  "rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6";
const helperClass = "text-[0.875rem] leading-relaxed text-ink-muted";
const badgeIdleClass =
  "inline-flex shrink-0 items-center rounded-full bg-black/[0.045] px-3 py-1 text-xs font-medium text-ink-muted";
const badgeActiveClass =
  "inline-flex shrink-0 items-center rounded-full bg-mist px-3 py-1 text-xs font-semibold text-primary ring-1 ring-primary/15";

export function DietCard({ data }: { data: TrendsResult }) {
  const { diet } = data;
  const totalLogged = diet.answeredDays + diet.usualDays + diet.unclearDays + diet.declinedDays;

  return (
    <section className={cardClass}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl leading-snug">饮食特征</h2>
          <p className={`mt-1.5 ${helperClass}`}>
            {diet.answeredDays} 天记了具体特征
            {diet.usualDays > 0 ? ` · ${diet.usualDays} 天和平常差不多` : ""}
            {diet.unclearDays > 0 ? ` · ${diet.unclearDays} 天记不清` : ""}
            {diet.declinedDays > 0 ? ` · ${diet.declinedDays} 天暂不回答` : ""}
            。仅做客观出现次数统计，不做热量与好坏评判。
          </p>
        </div>
        <span className={totalLogged > 0 ? badgeActiveClass : badgeIdleClass}>
          {totalLogged > 0 ? `${totalLogged} 天有记` : "暂未记录"}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {diet.counts.length > 0 ? (
          diet.counts.map((item) => (
            <span
              key={item.key}
              className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-purple"
            >
              {item.label} {item.count} 天
            </span>
          ))
        ) : (
          <span className="rounded-full bg-cream px-3 py-1 text-sm text-muted">
            这段时间没有选出具体饮食特征
          </span>
        )}
      </div>

      <ul className="mt-4 grid gap-2 border-t border-line/70 pt-4 text-sm">
        {data.days.map((day) => (
          <li key={day.date} className="flex flex-wrap items-center gap-2">
            <span className="w-14 shrink-0 font-bold text-ink">{day.monthDay}</span>
            {day.dietState === "answered" ? (
              <>
                {day.dietTags.map((tag) => (
                  <span key={tag} className="rounded-full bg-chip px-2.5 py-0.5 text-ink">
                    {DIET_LABEL[tag]}
                  </span>
                ))}
                {day.dietNote ? <span className="text-muted">备注：{day.dietNote}</span> : null}
              </>
            ) : null}
            {day.dietState === "usual" ? (
              <span className="rounded-full bg-cream px-2.5 py-0.5 text-muted">和平常差不多</span>
            ) : null}
            {day.dietState === "unclear" ? <span className="text-muted">记不清</span> : null}
            {day.dietState === "declined" ? <span className="text-muted">暂不回答</span> : null}
            {day.dietState === "missing" ? <span className="text-muted">未记录</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HydrationCard({ data }: { data: TrendsResult }) {
  const { hydration } = data;
  const totalLogged = hydration.recordedDays + hydration.unclearDays;
  const maxCount = Math.max(1, ...hydration.counts.map((item) => item.count));

  return (
    <section className={cardClass}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl leading-snug">饮水量</h2>
          <p className={`mt-1.5 ${helperClass}`}>
            {hydration.recordedDays} 天有估算档位
            {hydration.unclearDays > 0 ? ` · ${hydration.unclearDays} 天记不清` : ""}
            。未记录不会当成没喝水。
          </p>
        </div>
        <span className={totalLogged > 0 ? badgeActiveClass : badgeIdleClass}>
          {totalLogged > 0 ? `${totalLogged} 天有记` : "暂未记录"}
        </span>
      </div>

      {hydration.counts.length > 0 ? (
        <div className="mt-4 grid gap-2.5">
          {hydration.counts.map((item) => (
            <div key={item.key}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-ink">{item.label}</span>
                <span className="font-bold text-purple">{item.count} 天</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-chip">
                <div
                  className="h-2 rounded-full bg-purple"
                  style={{ width: `${Math.max(8, Math.round((item.count / maxCount) * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4">
          <span className="rounded-full bg-cream px-3 py-1 text-sm text-muted">
            这段时间还没有饮水档位记录
          </span>
        </p>
      )}

      <ul className="mt-4 grid gap-2 border-t border-line/70 pt-4 text-sm">
        {data.days.map((day) => (
          <li key={day.date} className="flex flex-wrap items-center gap-2">
            <span className="w-14 shrink-0 font-bold text-ink">{day.monthDay}</span>
            {day.hydrationLevel == null ? (
              <span className="text-muted">未记录</span>
            ) : day.hydrationLevel === "unclear" ? (
              <span className="text-muted">记不清</span>
            ) : (
              <span className="rounded-full bg-chip px-2.5 py-0.5 text-ink">
                {HYDRATION_LABEL[day.hydrationLevel]}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CycleCard({ data }: { data: TrendsResult }) {
  const { cycle } = data;
  if (cycle.totalDays === 0) return null;

  return (
    <section className={cardClass}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl leading-snug">生理周期（按需记录）</h2>
          <p className={`mt-1.5 ${helperClass}`}>
            {cycle.answeredDays} 天记了阶段
            {cycle.unclearDays > 0 ? ` · ${cycle.unclearDays} 天说不清` : ""}
            {cycle.declinedDays > 0 ? ` · ${cycle.declinedDays} 天暂不回答` : ""}
            。仅作周期同步回看。
          </p>
        </div>
        <span className={badgeActiveClass}>{cycle.totalDays} 天有记</span>
      </div>

      {cycle.phaseCounts.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {cycle.phaseCounts.map((item) => (
            <span
              key={item.key}
              className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-purple"
            >
              {item.label} {item.count} 天
            </span>
          ))}
        </div>
      ) : null}

      {cycle.symptomCounts.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-muted">伴随体感：</span>
          {cycle.symptomCounts.map((item) => (
            <span key={item.key} className="rounded-full bg-cream px-2.5 py-0.5 text-xs text-ink">
              {item.label} {item.count} 天
            </span>
          ))}
        </div>
      ) : null}

      <ul className="mt-4 grid gap-2 border-t border-line/70 pt-4 text-sm">
        {data.days
          .filter((day) => day.cyclePhase != null)
          .map((day) => (
            <li key={day.date} className="flex flex-wrap items-center gap-2">
              <span className="w-14 shrink-0 font-bold text-ink">{day.monthDay}</span>
              {day.cyclePhase ? (
                <span
                  className={
                    day.cyclePhase === "unclear" || day.cyclePhase === "declined"
                      ? "text-muted"
                      : "rounded-full bg-chip px-2.5 py-0.5 text-ink"
                  }
                >
                  {CYCLE_PHASE_LABEL[day.cyclePhase]}
                </span>
              ) : null}
              {day.cycleSymptoms.map((symptom) => (
                <span key={symptom} className="rounded-full bg-cream px-2.5 py-0.5 text-muted">
                  {CYCLE_SYMPTOM_LABEL[symptom]}
                </span>
              ))}
            </li>
          ))}
      </ul>
    </section>
  );
}

export function TriggersCard({ data }: { data: TrendsResult }) {
  const { triggers } = data;
  if (triggers.totalDays === 0) return null;

  return (
    <section className={cardClass}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl leading-snug">环境与生活触发事件（按需记录）</h2>
          <p className={`mt-1.5 ${helperClass}`}>
            {triggers.answeredDays} 天记了具体变化
            {triggers.noneDays > 0 ? ` · ${triggers.noneDays} 天无明显特殊情况` : ""}
            {triggers.unclearDays > 0 ? ` · ${triggers.unclearDays} 天记不清` : ""}
            。仅帮助回看背景事件，不做因果判断。
          </p>
        </div>
        <span className={badgeActiveClass}>{triggers.totalDays} 天有记</span>
      </div>

      {triggers.counts.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {triggers.counts.map((item) => (
            <span
              key={item.key}
              className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-purple"
            >
              {item.label} {item.count} 天
            </span>
          ))}
        </div>
      ) : null}

      <ul className="mt-4 grid gap-2 border-t border-line/70 pt-4 text-sm">
        {data.days
          .filter((day) => day.triggerState !== "missing")
          .map((day) => (
            <li key={day.date} className="flex flex-wrap items-center gap-2">
              <span className="w-14 shrink-0 font-bold text-ink">{day.monthDay}</span>
              {day.triggerState === "answered" ? (
                <>
                  {day.triggerTags.map((tag) => (
                    <span key={tag} className="rounded-full bg-chip px-2.5 py-0.5 text-ink">
                      {TRIGGER_LABEL[tag]}
                    </span>
                  ))}
                  {day.triggerNote ? (
                    <span className="text-muted">备注：{day.triggerNote}</span>
                  ) : null}
                </>
              ) : null}
              {day.triggerState === "none" ? (
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-muted">
                  无明显特殊情况
                </span>
              ) : null}
              {day.triggerState === "unclear" ? <span className="text-muted">记不清</span> : null}
            </li>
          ))}
      </ul>
    </section>
  );
}
