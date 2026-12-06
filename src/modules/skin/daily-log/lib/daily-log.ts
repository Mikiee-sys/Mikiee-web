/** Pure types and helpers for session-only daily skin log entries. */

export type PeriodSlot = "morning" | "daytime" | "evening";

export type LesionChangeState = "none_explicit" | "changed" | "uncertain";

export type LesionDeltaKind = "new" | "resolved";

export interface LesionDeltaItem {
  id: string;
  area: "额头" | "鼻子" | "左脸颊" | "右脸颊" | "下巴";
  lesion: "闭口" | "黑头" | "红肿痘" | "脓包痘" | "囊肿痘";
  kind: LesionDeltaKind;
  count: number;
}

export type OilLevel = "almost_none" | "balanced" | "mild" | "noticeable";

export type TightnessLevel = "comfortable" | "slightly_dry" | "tight_peeling";

export type SensitivityTag = "泛红" | "刺痛" | "发痒" | "发热" | "暂时没有";

export type CareRoutineTag =
  | "照常护肤"
  | "启用新产品"
  | "停用某产品"
  | "功效类"
  | "敷面膜";

export type HandlingTag =
  | "痘痘贴"
  | "外用药"
  | "口服药"
  | "摸脸较多"
  | "挤或抠过";

export type PhotoAngle = "正面" | "左侧" | "右侧" | "局部";

export interface DailySkinPhoto {
  id: string;
  url: string;
  angle: PhotoAngle;
}

export interface DailySkinEntry {
  id: string;
  localDate: string;
  time: string;
  period: PeriodSlot;
  lesionState: LesionChangeState | null;
  lesionItems: LesionDeltaItem[];
  marksNoticeable: boolean;
  oilLevel: OilLevel | null;
  oilNote: string;
  tightness: TightnessLevel | null;
  sensitivity: SensitivityTag[];
  careRoutine: CareRoutineTag[];
  handling: HandlingTag[];
  photos: DailySkinPhoto[];
  note: string;
}

export const PERIOD_LABEL: Record<PeriodSlot, string> = {
  morning: "早晨",
  daytime: "日间",
  evening: "晚间",
};

export const OIL_LABEL: Record<OilLevel, string> = {
  almost_none: "几乎不出油",
  balanced: "比较平衡",
  mild: "轻微出油",
  noticeable: "出油明显",
};

export const TIGHTNESS_LABEL: Record<TightnessLevel, string> = {
  comfortable: "舒适不紧绷",
  slightly_dry: "轻微干燥",
  tight_peeling: "紧绷或起皮",
};

export const AREA_OPTIONS = ["额头", "鼻子", "左脸颊", "右脸颊", "下巴"] as const;
export const LESION_OPTIONS = ["闭口", "黑头", "红肿痘", "脓包痘", "囊肿痘"] as const;
export const SENSITIVITY_OPTIONS: SensitivityTag[] = [
  "泛红",
  "刺痛",
  "发痒",
  "发热",
  "暂时没有",
];
export const CARE_OPTIONS: CareRoutineTag[] = [
  "照常护肤",
  "启用新产品",
  "停用某产品",
  "功效类",
  "敷面膜",
];
export const HANDLING_OPTIONS: HandlingTag[] = [
  "痘痘贴",
  "外用药",
  "口服药",
  "摸脸较多",
  "挤或抠过",
];
export const PHOTO_ANGLES: PhotoAngle[] = ["正面", "左侧", "右侧", "局部"];

export function shiftLocalDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function formatChineseDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

export function sortEntriesChronologically(entries: DailySkinEntry[]): DailySkinEntry[] {
  return [...entries].sort((a, b) => a.time.localeCompare(b.time));
}

export function hasAnyEntryField(entry: Omit<DailySkinEntry, "id" | "localDate">): boolean {
  return (
    entry.lesionState !== null ||
    entry.oilLevel !== null ||
    entry.tightness !== null ||
    entry.sensitivity.length > 0 ||
    entry.careRoutine.length > 0 ||
    entry.handling.length > 0 ||
    entry.photos.length > 0 ||
    entry.note.trim().length > 0
  );
}

export function seedEntriesForDate(localDate: string): DailySkinEntry[] {
  return [
    {
      id: "seed-morning",
      localDate,
      time: "08:30",
      period: "morning",
      lesionState: "none_explicit",
      lesionItems: [],
      marksNoticeable: false,
      oilLevel: "balanced",
      oilNote: "",
      tightness: "comfortable",
      sensitivity: ["暂时没有"],
      careRoutine: ["照常护肤"],
      handling: [],
      photos: [],
      note: "",
    },
    {
      id: "seed-daytime",
      localDate,
      time: "14:20",
      period: "daytime",
      lesionState: "changed",
      lesionItems: [
        { id: "d1", area: "额头", lesion: "闭口", kind: "new", count: 1 },
        { id: "d2", area: "下巴", lesion: "红肿痘", kind: "resolved", count: 1 },
      ],
      marksNoticeable: true,
      oilLevel: "mild",
      oilNote: "T区为主",
      tightness: null,
      sensitivity: ["泛红"],
      careRoutine: ["启用新产品"],
      handling: ["痘痘贴"],
      photos: [],
      note: "下午在空调房待久了，两颊稍微有点发红，下巴昨天那颗红肿痘贴完痘痘贴已经平了一点。",
    },
  ];
}

export function summarizeDayEntries(entries: DailySkinEntry[]) {
  const sorted = sortEntriesChronologically(entries);
  const lesionChanges: LesionDeltaItem[] = [];
  let sawExplicitZero = false;
  let sawUncertain = false;
  const careHighlights = new Set<string>();

  for (const entry of sorted) {
    if (entry.lesionState === "none_explicit") sawExplicitZero = true;
    if (entry.lesionState === "uncertain") sawUncertain = true;
    for (const item of entry.lesionItems) {
      lesionChanges.push(item);
    }
    for (const tag of entry.careRoutine) {
      if (tag !== "照常护肤") careHighlights.add(tag);
    }
    for (const tag of entry.handling) {
      careHighlights.add(tag);
    }
  }

  const timelineSnippets = sorted.map((entry) => {
    const parts: string[] = [];
    if (entry.oilLevel) parts.push(OIL_LABEL[entry.oilLevel]);
    if (entry.sensitivity.length > 0 && !entry.sensitivity.includes("暂时没有")) {
      parts.push(entry.sensitivity.join("、"));
    }
    if (parts.length === 0 && entry.tightness) {
      parts.push(TIGHTNESS_LABEL[entry.tightness]);
    }
    return {
      id: entry.id,
      label: `${entry.time} ${PERIOD_LABEL[entry.period]}`,
      detail: parts.length > 0 ? parts.join("、") : "仅记录其他维度",
    };
  });

  return {
    lesionChanges,
    sawExplicitZero,
    sawUncertain,
    timelineSnippets,
    careHighlights: [...careHighlights],
  };
}
