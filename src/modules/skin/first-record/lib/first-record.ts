/** Session-only skin zone record. Counts and ranges are never defaulted to zero/none. */

export const recordAreas = [
  { id: "forehead", label: "额头" },
  { id: "nose", label: "鼻子" },
  { id: "leftCheek", label: "左脸颊", side: "你的左侧" },
  { id: "rightCheek", label: "右脸颊", side: "你的右侧" },
  { id: "chin", label: "下巴" },
] as const;

export type LesionInputMode = "range" | "count";

export type RangeLevel = "none" | "few" | "moderate" | "many";

export const RANGE_LEVELS: {
  id: RangeLevel;
  label: string;
  hint: string;
  score: number;
}[] = [
  { id: "none", label: "没有", hint: "明确记为没有", score: 0 },
  { id: "few", label: "少量", hint: "几颗或局部零星", score: 1 },
  { id: "moderate", label: "中等", hint: "小片聚集", score: 2 },
  { id: "many", label: "较多", hint: "成片明显", score: 3 },
];

export const lesionTypes = [
  {
    id: "closed",
    label: "闭口",
    inputMode: "range" as LesionInputMode,
    description: "肤色小凸起，表面无明显开口或红肿，迎光或轻摸时更明显。",
  },
  {
    id: "blackhead",
    label: "黑头",
    inputMode: "range" as LesionInputMode,
    description: "毛孔口可见深色或灰黑色小点，表面偏平，常见于鼻翼或额头。",
  },
  {
    id: "red",
    label: "红肿痘",
    inputMode: "count" as LesionInputMode,
    description: "局部发红、微微凸起，按压常有轻微胀痛感，表面暂未见白头。",
  },
  {
    id: "pustule",
    label: "脓包痘",
    inputMode: "count" as LesionInputMode,
    description: "红肿顶端可见黄白色小点，属于表层较明显的炎性凸起。",
  },
  {
    id: "cyst",
    label: "囊肿痘",
    inputMode: "count" as LesionInputMode,
    description: "位于皮下较深、摸起来偏硬或范围较大，消退通常更慢。",
  },
] as const;

export type AreaId = (typeof recordAreas)[number]["id"];
export type LesionId = (typeof lesionTypes)[number]["id"];

export type CountCell =
  | { kind: "empty" }
  | { kind: "uncertain" }
  | { kind: "count"; value: number }
  | { kind: "range"; level: RangeLevel };

export const COUNT_MAX = 999;

export type CellMap = Record<AreaId, Record<LesionId, CountCell>>;

export function emptyCells(): CellMap {
  const cells = {} as CellMap;
  for (const area of recordAreas) {
    cells[area.id] = {} as Record<LesionId, CountCell>;
    for (const lesion of lesionTypes) {
      cells[area.id][lesion.id] = { kind: "empty" };
    }
  }
  return cells;
}

export function cloneCells(source: CellMap): CellMap {
  const cells = {} as CellMap;
  for (const area of recordAreas) {
    cells[area.id] = {} as Record<LesionId, CountCell>;
    for (const lesion of lesionTypes) {
      cells[area.id][lesion.id] = { ...source[area.id][lesion.id] };
    }
  }
  return cells;
}

export function rangeLevelLabel(level: RangeLevel): string {
  return RANGE_LEVELS.find((item) => item.id === level)?.label ?? level;
}

export function rangeLevelScore(level: RangeLevel): number {
  return RANGE_LEVELS.find((item) => item.id === level)?.score ?? 0;
}

export function cellInputValue(cell: CountCell): string {
  return cell.kind === "count" ? String(cell.value) : "";
}

export function cellStatusLabel(cell: CountCell): string {
  if (cell.kind === "empty") return "未填";
  if (cell.kind === "uncertain") return "不确定";
  if (cell.kind === "range") {
    return cell.level === "none"
      ? "明确记为没有"
      : `已记为 ${rangeLevelLabel(cell.level)}`;
  }
  return cell.value === 0 ? "明确记为 0" : `已记为 ${cell.value}`;
}

export function applyRange(cell: CountCell, level: RangeLevel): CountCell {
  if (cell.kind === "range" && cell.level === level) {
    return { kind: "empty" };
  }
  return { kind: "range", level };
}

/** Reject the keystroke by returning null. Empty, explicit 0, and other integers stay distinct. */
export function applyTyped(raw: string): CountCell | null {
  const trimmed = raw.trim();
  if (trimmed === "") return { kind: "empty" };
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value > COUNT_MAX) return null;
  return { kind: "count", value };
}

export function applyMinus(cell: CountCell): CountCell {
  if (cell.kind !== "count") return cell;
  if (cell.value <= 0) return { kind: "count", value: 0 };
  return { kind: "count", value: cell.value - 1 };
}

export function applyPlus(cell: CountCell): CountCell {
  if (cell.kind === "uncertain" || cell.kind === "empty") {
    return { kind: "count", value: 1 };
  }
  if (cell.kind !== "count") return cell;
  if (cell.value >= COUNT_MAX) return cell;
  return { kind: "count", value: cell.value + 1 };
}

export function toggleUncertain(cell: CountCell): CountCell {
  if (cell.kind === "uncertain") return { kind: "empty" };
  return { kind: "uncertain" };
}

export type ZoneRollup =
  | { kind: "sum"; value: number }
  | { kind: "range_pair"; label: string }
  | { kind: "incomplete"; notes: string[] };

export function tZoneRollup(
  forehead: CountCell,
  nose: CountCell,
  inputMode: LesionInputMode = "count",
): ZoneRollup {
  const notes: string[] = [];
  if (forehead.kind === "empty") notes.push("额头未填");
  if (forehead.kind === "uncertain") notes.push("额头不确定");
  if (nose.kind === "empty") notes.push("鼻子未填");
  if (nose.kind === "uncertain") notes.push("鼻子不确定");
  if (notes.length > 0) return { kind: "incomplete", notes };

  if (inputMode === "range" || forehead.kind === "range" || nose.kind === "range") {
    const fLabel =
      forehead.kind === "range"
        ? rangeLevelLabel(forehead.level)
        : forehead.kind === "count"
          ? String(forehead.value)
          : "未填";
    const nLabel =
      nose.kind === "range"
        ? rangeLevelLabel(nose.level)
        : nose.kind === "count"
          ? String(nose.value)
          : "未填";
    if (
      forehead.kind === "range" &&
      nose.kind === "range" &&
      forehead.level === "none" &&
      nose.level === "none"
    ) {
      return { kind: "range_pair", label: "均明确记为没有" };
    }
    return {
      kind: "range_pair",
      label: `额头：${fLabel} · 鼻子：${nLabel}`,
    };
  }

  return {
    kind: "sum",
    value:
      (forehead as { kind: "count"; value: number }).value +
      (nose as { kind: "count"; value: number }).value,
  };
}

export function formatZoneRollup(rollup: ZoneRollup): string {
  if (rollup.kind === "sum") return `合计 ${rollup.value}`;
  if (rollup.kind === "range_pair") return rollup.label;
  return rollup.notes.join("，");
}

export function countGaps(cells: CellMap): { empty: number; uncertain: number } {
  let empty = 0;
  let uncertain = 0;
  for (const area of recordAreas) {
    for (const lesion of lesionTypes) {
      const cell = cells[area.id][lesion.id];
      if (cell.kind === "empty") empty += 1;
      if (cell.kind === "uncertain") uncertain += 1;
    }
  }
  return { empty, uncertain };
}

export type FirstRecordStatus = "unstarted" | "in_progress" | "completed";

export function countFilledCells(cells: CellMap): {
  counted: number;
  uncertain: number;
  empty: number;
} {
  let counted = 0;
  let uncertain = 0;
  let empty = 0;
  for (const area of recordAreas) {
    for (const lesion of lesionTypes) {
      const cell = cells[area.id][lesion.id];
      if (cell.kind === "count" || cell.kind === "range") counted += 1;
      else if (cell.kind === "uncertain") uncertain += 1;
      else empty += 1;
    }
  }
  return { counted, uncertain, empty };
}

export function deriveFirstRecordStatus(
  cells: CellMap,
  photoCount: number,
  view: "edit" | "summary",
): FirstRecordStatus {
  if (view === "summary") return "completed";
  const { counted, uncertain } = countFilledCells(cells);
  return counted > 0 || uncertain > 0 || photoCount > 0
    ? "in_progress"
    : "unstarted";
}
