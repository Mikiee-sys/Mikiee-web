# feedback（用户体验反馈板块）

## 1. 本板块负责什么
面向 v1 免登录上线的轻量用户反馈收集闭环（`/feedback`）：
- `components/feedback-form.tsx`：低焦虑反馈表单页（`/feedback`）。
- `components/beta-feedback-provider.tsx`：全站免登录「内测反馈」弹窗与双入口（`BetaFeedbackProvider` + `BetaFeedbackButton`）：内页顶栏柔和胶囊按钮「内测反馈」；非社区内页右下角轻悬浮气泡「提建议」（`/community` 自动隐藏避免与右侧 3 颗浮动功能球重叠）。自动附带当前页面路径，复用 `POST /api/feedback`。
- `lib/validation.ts`：反馈类型枚举、输入清洗、长度校验与通知文案组装纯函数（无 React 依赖）。
- 服务端入口 `src/app/api/feedback/route.ts`：校验请求后按环境变量转发至飞书 / 企微机器人 Webhook、通用 Webhook 或 Resend 邮件，不在日志中输出反馈正文或联系方式。

## 2. 核心数据结构
- `FeedbackCategory`：`suggestion`（建议）/ `bug`（问题）/ `experience`（体验感受）/ `other`（其他）。
- `FeedbackPayload`：`category`、`message`（5~1500 字）、`pagePath`（可选来源路径）、`contact`（可选邮箱/微信号，最多 120 字）。
- `FeedbackValidationResult`：判别联合，显式区分校验通过（`ok: true` + `data`）与字段错误（`ok: false` + `error` / `fieldErrors`）。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- 不做登录绑定与用户 ID 关联（v2 接 Auth 后补充 `userId`）。
- 不做截图上传与反馈历史列表查询（v1 直推通知到开发者手边即可）。
- 不做独立管理后台与回复流；如需持久化存档，后续接入 Supabase `feedback_entries` 单表。
