# skin（皮肤管理板块）

## 1. 本板块负责什么
按子功能拆分为五个独立目录：
- `overview/`：皮肤管理聚合页（`/skin`），采用 60/40 非对称双卡与居中阅读宽度布局，按「未开始 / 进行中 / 已完成」状态动态切换皮肤档案引导卡与「我的皮肤画像小结」，联动首次分区基线与每日记录入口，并提供本机 `.json` 备份导出与按 `localDate` 合并导入（`local-data-card.tsx`，不含本地照片 Blob）。
- `profile-wizard/`：初次皮肤档案向导弹窗（了解肤质、当前困扰、隐私与分享边界，纯前端本机 IndexedDB 持久化；完成页自动生成个人皮肤画像小结，并支持保留既有答案按维度修改）。
- `first-record/`：首次皮肤分区记录页（`/first-record`），支持 5 区域自查（闭口/黑头为 4 档范围选择，红肿/脓包/囊肿为精确计数，均带 `?` 形态说明）、T 区严谨汇总及自愿本地照片预览（转 WebP 剥离 EXIF 后存入本机 IndexedDB）。
- `daily-log/`：每日皮肤记录工作台（`/skin/daily`），左右双栏布局——左侧按日维护 5 区域自查（默认全未填，支持「一键沿用上次记录微调」与 T 区汇总），右侧支持分时段（早/日/晚/自定义）多笔追加 8 组可跳过皮肤调查与日内时间流，护肤变动自动同步到趋势图并按 `localDate` 持久化至本机 IndexedDB。
- `routine-timeline/`：单维度皮肤变化趋势曲线与护肤变动事件标记叠加（`SkinTrendPanel`），支持按皮损计数/范围、出油体感、敏感表现切换，未填与不确定处显式断线绝不补 0，自动合并来自 `/skin/daily` 的护肤变动标记。

## 2. 核心数据结构
- `WizardAnswers` & `ProfileStatus`（`"unstarted" | "in_progress" | "completed"`）& `ProfileSummaryGroup`：皮肤档案问卷的逐题选项、三态推导与 5 维度画像摘要（`profile-wizard/lib/profile-wizard.ts`）。
- `CountCell`：`{ kind: "empty" } | { kind: "uncertain" } | { kind: "count"; value: number } | { kind: "range"; level: RangeLevel }` —— 显式区分未填、不确定、明确为 0/没有与具体数值/范围档位（`first-record/lib/first-record.ts`）。
- `DailySkinDay` & `DailyTimeEntry`：按本地日期索引的每日 5 区域自查表与多笔分时段 8 维度调查记录（`daily-log/lib/daily-log.ts`）。
- `TrendSeries`、`TrendDayPoint` & `RoutineEvent`：单维度趋势数据点（含 `empty` / `uncertain` 断线状态与闭口/黑头范围档位）与护肤变动事件叠加结构（`routine-timeline/lib/skin-trends.ts`）。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- 照片默认毛玻璃遮罩与角度标签。
- `visit-summary/`：「看诊一页纸」就医沟通摘要导出。
- 跨设备云端账号同步（个人记录当前仅保存于本机 IndexedDB `serein-local-db`）。
