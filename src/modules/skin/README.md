# skin（皮肤管理板块）

## 1. 本板块负责什么
按子功能拆分为四个独立目录：
- `overview/`：皮肤管理聚合页（`/skin`），采用 60/40 非对称双卡与居中阅读宽度布局，按「未开始 / 进行中 / 已完成」状态动态切换皮肤档案引导卡与「我的皮肤画像小结」，并联动首次分区记录基线与 T 区汇总。
- `profile-wizard/`：初次皮肤档案向导弹窗（了解肤质、当前困扰、隐私与分享边界，纯前端本次访问会话态；完成页自动生成个人皮肤画像小结，并支持保留既有答案按维度修改）。
- `first-record/`：首次皮肤分区记录页（`/first-record`），按面部 5 区域 × 5 类皮损计数、自动汇总 T 区，并支持自愿本地照片预览（不上传服务器）。
- `routine-timeline/`：单维度皮肤变化趋势曲线与护肤变动事件标记叠加（`SkinTrendPanel`），支持按皮损计数 / 出油体感 / 敏感表现切换，未填与不确定处显式断线绝不补 0，支持本次访问内添加/移除护肤变动标记，只呈现非因果同步观察。

## 2. 核心数据结构
- `WizardAnswers` & `ProfileStatus`（`"unstarted" | "in_progress" | "completed"`）& `ProfileSummaryGroup`：皮肤档案问卷的逐题选项、三态推导与 5 维度画像摘要（`profile-wizard/lib/profile-wizard.ts`）。
- `CountCell`：`{ kind: "empty" } | { kind: "uncertain" } | { kind: "count"; value: number }` —— 显式区分未填、不确定与明确为 0，绝不默认填 0（`first-record/lib/first-record.ts`）。
- `CellMap`、`FirstRecordStatus` & `RecordDraft`：面部五区计数表、基线进度状态、自愿本地预览照片列表及草稿视图状态。
- `TrendSeries`、`TrendDayPoint` & `RoutineEvent`：单维度趋势数据点（含 `empty` / `uncertain` 断线状态）与护肤变动事件叠加结构（`routine-timeline/lib/skin-trends.ts`）。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- `daily-log/`：日常 10 秒快记时间流（分时段追加、体感/护肤变动/今日温和信号）与定期盘点沿用微调。
- 照片默认毛玻璃遮罩、角度标签与本地加密持久化存储。
- `visit-summary/`：「看诊一页纸」就医沟通摘要导出。
