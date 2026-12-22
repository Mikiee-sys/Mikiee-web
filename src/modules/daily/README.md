# daily（日常生活板块）

## 1. 本板块负责什么
按子功能拆分为四个目录：
- `overview/`：日常生活占位入口页（`/daily`）。
- `checkin/`：低负担日常记录（`/checkin`），核心常驻展开「睡眠、运动、心情、饮食（糖分与饮品 / 常见关注食材与烹调 / 进食节奏与场景 3 组 15 项客观标签）、饮水量」，默认折叠按需展开「生理周期（阶段 + 可选体感）」与「环境与生活触发事件（如暴晒、高压、出差等）」，无断签惩罚与红点催促。
- `trends/`：近期生活记录的温和趋势与周期观察（`/trends`），常驻展示睡眠、运动、心情、饮食特征与饮水量的客观统计卡片，并在有记录时按需展示生理周期与环境触发事件卡片，同时保留低门槛对照视图（仅陈述同步现象，不做因果定性）。
- `shared/`：仅在 `checkin` 与 `trends` 之间复用的会话状态（挂载于 `src/shared/lib/local-db.ts` 的 `dailyCheckins` 表，按 `localDate` 持久化至本机 IndexedDB 并支持备份合并通知重读）、访问时钟、日期工具与类型定义（不外溢到全局 `src/shared/`）。

## 2. 核心数据结构
- `CheckinRecord`：按本地日期 `localDate` 索引，包含 `sleep?: SleepEntry | null`、`exercise?: ExerciseEntry | null`、`mood?: MoodEntry | null`、`diet?: DietEntry | null`、`hydration?: HydrationEntry | null`、`cycle?: CycleEntry | null`、`triggers?: TriggerEntry | null`（`shared/lib/types.ts`）。
- 所有维度均可为空（缺失不等于 0），心情/饮食/生理周期/触发事件均显式支持「和平常差不多 / 说不清 / 记不清 / 暂不回答 / 无明显特殊情况」等互斥独立状态。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- 新维度（饮食、饮水量、生理周期、环境触发事件）的跨维度对照卡片。
- 与皮肤记录叠加的滞后窗口（1–5 天）温和关联视图。
- 跨设备云端账号同步（日常记录当前已通过本机 IndexedDB `serein-local-db` 持久化，并随 `/skin` 页 `.json` 备份导入/导出）。
