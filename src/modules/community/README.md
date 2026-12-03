# community（社区分享板块）

## 1. 本板块负责什么
按子功能划分目录（便于后续平滑扩展科普卡片等子能力）：
- `feed/`：无热榜、无容貌比较、无虚假种草的同伴互助社区（`/community`），支持平静话题筛选、匿名/昵称发布真实经历、可选附带当日生活摘要，以及「共鸣 / 真实 / 各自节奏」温和互动与回复。

## 2. 核心数据结构
- `CommunityPost`：含 `topic`（5 类真实话题）、`nature`（`life_note | skincare_feel | medical_visit`，自动附带科学边界提示）、`identityMode`、`contextTags`、`reactions` 与 `replies`（`feed/lib/community.ts`）。
- `CommunityReply`：温和同伴回复条目。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- 社区发图与默认毛玻璃折叠保护。
- `science-cards/`：循证医学科普 / 辟谣小卡片角。
- 用户账号系统、内容审核流与服务端存储。
