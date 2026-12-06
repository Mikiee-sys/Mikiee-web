# daily（日常生活板块）

## 1. 本板块负责什么
按子功能拆分为四个目录：
- `overview/`：日常生活入口（`/daily`），串联睡眠/运动/心情记录与趋势对照。
- `checkin/`：睡眠、运动、心情、饮食、饮水量与按需补充（生理周期、环境与生活触发事件）的低负担日常记录（`/checkin`），无断签惩罚与红点催促。
- `trends/`：近期生活记录的温和趋势与周期观察（`/trends`），含饮食、饮水与触发因素同步汇总，仅呈现客观统计与同步现象，不做因果定性。
- `shared/`：仅在 `checkin` 与 `trends` 之间复用的会话状态、访问时钟、日期工具与类型定义（不外溢到全局 `src/shared/`）。

## 2. 核心数据结构
- `CheckinRecord`：按本地日期 `localDate` 索引，包含 `sleep?: SleepEntry | null`、`exercise?: ExerciseEntry | null`、`mood?: MoodEntry | null`、`diet?: DietEntry | null`、`waterIntake?: WaterIntakeOption | null`、`cycle?: CycleStatus | null`、`triggers?: TriggerEntry | null`（`shared/lib/types.ts`）。
- 所有维度均可为空（缺失不等于 0），心情/饮食/触发事件显式支持 `unclear（说不清）`、`declined（暂不回答）` 或 `noNotice（没注意相关诱因）` 独立互斥状态。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- 与皮肤记录叠加的滞后窗口（1–5 天）温和关联视图。
- 跨会话数据持久化与导出。
