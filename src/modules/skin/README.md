# skin（皮肤管理板块）

## 1. 本板块负责什么
- 初次皮肤档案向导弹窗（了解肤质、当前困扰、隐私与分享边界，纯前端会话态）。
- 首次皮肤分区记录页（`/first-record`）：按面部 5 个区域（额头、鼻子、左/右脸颊、下巴）× 5 类皮损进行计数，自动汇总 T 区，并支持自愿本地照片预览（不上传服务器）。

## 2. 核心数据结构
- `WizardAnswers`：皮肤档案问卷的逐题选项与补充文本。
- `CountCell`：`{ kind: "empty" } | { kind: "uncertain" } | { kind: "count"; value: number }` —— 显式区分未填、不确定与明确为 0，绝不默认填 0。
- `CellMap`：`Record<AreaId, Record<LesionId, CountCell>>` 与 `RecordDraft`（含 `cells`、`photos`、`view`、`areaId`）。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- 日常轻记录（沿用基线微调、主观体感如泛红/刺痛/紧绷）。
- 护肤与用药变更时间线（Routine & Treatment Timeline）。
- 照片默认毛玻璃遮罩与本地加密持久化存储。
- 「看诊一页纸」就医沟通摘要导出。
