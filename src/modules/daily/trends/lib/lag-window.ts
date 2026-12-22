import type { CheckinRecord } from "../../shared/lib/types";

export interface LagWindowRow {
  lagDays: number;
  sleepRecordedPairs: number;
  dietRecordedPairs: number;
  moodRecordedPairs: number;
  note: string;
}

function shiftIsoDate(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

/**
 * 纯函数：按 1–5 天滞后窗口统计生活记录与皮肤观察日期的配对覆盖数。
 * 严格遵循「缺失不等于 0」与「仅陈述同步观察，不做因果定性」原则。
 */
export function computeLagWindowSummary(
  records: CheckinRecord[],
  skinDates: string[],
): LagWindowRow[] {
  const byDate = new Map<string, CheckinRecord>();
  for (const rec of records) {
    byDate.set(rec.localDate, rec);
  }
  const uniqueSkinDates = [...new Set(skinDates)].sort();

  return [1, 2, 3, 4, 5].map((lagDays) => {
    let sleepRecordedPairs = 0;
    let dietRecordedPairs = 0;
    let moodRecordedPairs = 0;

    for (const skinDate of uniqueSkinDates) {
      const priorDate = shiftIsoDate(skinDate, -lagDays);
      const prior = byDate.get(priorDate);
      if (!prior) continue;
      if (prior.sleep != null) sleepRecordedPairs += 1;
      if (prior.diet?.tags && prior.diet.tags.length > 0) dietRecordedPairs += 1;
      if (
        prior.mood &&
        !prior.mood.unclear &&
        !prior.mood.declined &&
        prior.mood.tags.length > 0
      ) {
        moodRecordedPairs += 1;
      }
    }

    const total = sleepRecordedPairs + dietRecordedPairs + moodRecordedPairs;
    return {
      lagDays,
      sleepRecordedPairs,
      dietRecordedPairs,
      moodRecordedPairs,
      note:
        total === 0
          ? "样本不足（未填与不确定不按 0 配对）"
          : `观察到 ${total} 组可配对时间点（仅作同步记录参考）`,
    };
  });
}
