# skin（皮肤管理板块）

## 1. 本板块负责什么
按子功能拆分为四个独立目录：
- `overview/`：素肌观察 · 个人观察空间（`/skin`），采用鼠尾草绿/陶土独立配色，汇总展示我的皮肤画像小结、首次分区基线、单维度变化趋势折线图与护肤变动标记，并串联档案向导、首次记录与今日皮肤记录。
- `profile-wizard/`：初次皮肤档案向导弹窗（了解肤质、当前困扰、日常护理、生活观察与隐私边界，纯前端会话态）。
- `first-record/`：首次皮肤分区记录页（`/first-record`），按面部 5 区域 × 5 类皮损计数、自动汇总 T 区，并支持自愿本地照片预览（不上传服务器）。
- `daily-log/`：今日皮肤记录页（`/daily-log`），提供静谧单列日内时间流、轻量三联汇总与右侧滑出「记一笔」抽屉（5 大可跳过模块，纯前端会话态，提交后同步反映到 `/skin` 趋势图）。

## 2. 核心数据结构
- `WizardAnswers`：皮肤档案问卷的逐题选项与补充文本（`profile-wizard/lib/profile-wizard.ts`）。
- `CountCell`：`{ kind: "empty" } | { kind: "uncertain" } | { kind: "number"; value: number }` —— 显式区分未填、不确定与明确为 0，绝不默认填 0（`first-record/lib/first-record.ts`）。
- `CellMap` & `RecordDraft`：面部五区计数表、自愿本地预览照片列表及草稿视图状态。
- `DailySkinEntry`：单笔日内皮肤记录（时段、皮损变化、出油与敏感体感、护肤与处理、自愿本地照片、自由补充）（`daily-log/lib/daily-log.ts`）。
- `ObservationPoint` & `SkincareChangeEvent`：14/30 天单维度变化趋势点（显式保留 `uncertain` 与 `empty` 断点）及护肤变动节点（`overview/lib/observation-data.ts`）。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- `routine-timeline/`：长期护肤与用药变更时间线（Routine & Treatment Timeline）。
- 照片默认毛玻璃遮罩与本地加密持久化存储。
- `visit-summary/`：「看诊一页纸」就医沟通摘要导出。
