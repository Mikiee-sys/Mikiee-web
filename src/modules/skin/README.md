# skin（皮肤管理板块）

## 1. 本板块负责什么
按子功能拆分为三个独立目录：
- `overview/`：皮肤管理聚合页（`/skin`），统一串联档案向导与首次记录入口。
- `profile-wizard/`：初次皮肤档案向导弹窗（了解肤质、当前困扰、隐私与分享边界，纯前端会话态）。
- `first-record/`：首次皮肤分区记录页（`/first-record`），按面部 5 区域 × 5 类皮损计数、自动汇总 T 区，并支持自愿本地照片预览（不上传服务器）。

## 2. 核心数据结构
- `WizardAnswers`：皮肤档案问卷的逐题选项与补充文本（`profile-wizard/lib/profile-wizard.ts`）。
- `CountCell`：`{ kind: "empty" } | { kind: "uncertain" } | { kind: "count"; value: number }` —— 显式区分未填、不确定与明确为 0，绝不默认填 0（`first-record/lib/first-record.ts`）。
- `CellMap` & `RecordDraft`：面部五区计数表、自愿本地预览照片列表及草稿视图状态。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- `daily-log/`：日常轻记录（沿用基线微调、主观体感如泛红/刺痛/紧绷）。
- `routine-timeline/`：护肤与用药变更时间线（Routine & Treatment Timeline）。
- 照片默认毛玻璃遮罩与本地加密持久化存储。
- `visit-summary/`：「看诊一页纸」就医沟通摘要导出。
