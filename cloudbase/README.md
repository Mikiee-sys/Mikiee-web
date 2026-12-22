# CloudBase PostgreSQL 部署指南（内测社区）

本目录提供社区云端读流与内测发帖审核所需的 SQL 表结构及云函数代码。

## 1. 初始化 PostgreSQL 表结构
1. 登录腾讯云 CloudBase 控制台，进入你的 PostgreSQL 实例 SQL 编辑器。
2. 粘贴执行 [schema.sql](./schema.sql)。
3. 如需在数据库管理内测邀请码，可插入 SHA-256 哈希记录（或在云函数环境变量里配置 `BETA_INVITE_CODES`）。

## 2. 部署云函数（读流 + 发帖审核）
分别在 CloudBase 控制台「云函数」新建两个 Node.js 函数，并开启各自的 HTTP 访问触发器：
1. **`list-community-posts`**（公开读流，仅返回 `status = 'approved'` 的帖子、回复与回应计数）
   - 上传或粘贴 `functions/list-community-posts/index.js` 与 `package.json`，安装依赖 `pg`。
   - 环境变量：`PG_CONNECTION_STRING`、可选 `CLOUDBASE_FN_SECRET`。
   - 把 HTTP 地址填到 Next.js `.env.local` 的 `CLOUDBASE_COMMUNITY_READ_URL`。
2. **`submit-community-post`**（内测邀请码校验 + `pending` 待审入库）
   - 上传或粘贴 `functions/submit-community-post/index.js` 与 `package.json`，安装依赖 `pg`。
   - 环境变量：
     - `PG_CONNECTION_STRING`：PostgreSQL 连接串
     - `BETA_INVITE_CODES`：逗号分隔的内测邀请码（可选，例如 `MIKEE-BETA-01,MIKEE-BETA-02`）
     - `CLOUDBASE_FN_SECRET`：与 Next.js `.env.local` 中同名的共享密钥（推荐设置）
   - 把 HTTP 地址填到 Next.js `.env.local` 的 `CLOUDBASE_SUBMIT_POST_URL`。

## 3. 审核发帖
- 所有经 `submit-community-post` 提交的帖子初始状态为 `pending`（不会立刻出现在公开流）。
- 你在 PostgreSQL 控制台确认内容安全后，将 `status` 改为 `'approved'` 即可在 `/community` 公开展示：
  ```sql
  UPDATE community_posts SET status = 'approved', updated_at = NOW() WHERE id = '你的帖子ID';
  ```
