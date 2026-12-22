# community（社区分享板块）

## 1. 本板块负责什么
按子功能划分目录（便于后续平滑扩展科普卡片等子能力）：
- `feed/`：无热榜、无容貌比较、无虚假种草的同伴互助社区（`/community`）。采用**居中静谧单栏阅读流 + 右侧 3 颗浮动小球入口 + 覆盖式侧滑抽屉**架构：
  - `feed/components/community-board.tsx`：去标签化的居中单栏故事流、心理舒适开关、「只看 TA」筛选提示条、具名同行者关注与粉丝数展示、以及附图渲染与默认毛玻璃遮罩切换（`StoryMediaGrid`）。
  - `feed/components/community-floating-dock.tsx`：右侧悬浮圆形功能坞（`+ 写经历` / `打卡` / `关注`），点击唤出侧滑抽屉并定位对应标签页。
  - `feed/components/community-drawer.tsx`：右侧覆盖式侧滑抽屉，内置 3 段式切换（5 步极简温和写帖表单 + 最多 4 张压缩去 EXIF 附图 + 默认毛玻璃开关 + 内测邀请码输入框、三态「我的打卡情况」、双向同步「我的关注」列表）。
  - `feed/components/community-session.tsx`：挂载时请求 `/api/community/posts`，已配置 CloudBase PostgreSQL 时拉取 `status = 'approved'` 公开动态；未配置时优雅回退预置故事与纯内存会话态预览（零 `localStorage` 写入）。
  - `feed/lib/community.ts`：示例同行者档案、帖子数据结构、纯函数 `filterPosts()` 与三态打卡格式化纯函数（缺失 ≠ 0）。

## 2. 核心数据结构
- `CommunityAuthorProfile`：具名同行者档案（`id`、`displayName`、`initial`、`initialFollowers`），纯匿名与本人分享不设关注与粉丝数。
- `CommunityPost`：含可选 `authorId`、`isProgressPost`（供心理舒适开关隐藏恢复进展）、`nature`（`life_note | skincare_feel | medical_visit`，仅护肤/就医自动附带科学边界提示）、`identityMode`、`reactions`、`replies`，以及预留图文结构 `media?: CommunityPostMedia[]`。
- `CommunityReply`：温和同伴回复条目。
- `CheckinCardSnapshot`：供侧滑抽屉「我的打卡」展示的三态快照（睡眠 / 运动 / 心情显式区分具体值、`说不清/暂不回答` 与 `本次未填`）。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- `science-cards/`：循证医学科普 / 辟谣小卡片角。
- 用户账号系统、自助删帖与云端关注同步（当前已预留 `cloudbase/schema.sql`、`list-community-posts` 与 `submit-community-post` 云函数，控制台部署后填写 `.env.local` 即可启用）。
