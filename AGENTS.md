<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Mikiee 项目工程与设计总纲 (Project Rules)

本文件为 `mikiee-web` 项目的强制协作准则，所有人类开发者与 AI Agent 在本仓库内工作时必须严格遵守。

## 1. 小步原子提交 + 语义化前缀
- 每完成一个独立小闭环（例如“修复某项校验”、“完成某页布局”）即刻提交，严禁攒积数十个文件一次性提交。
- 提交信息统一使用固定前缀标明改动性质：
  - `feat:` 新功能
  - `fix:` 修复 Bug 或校验错误
  - `refactor:` 重构（不改变既有功能行为）
  - `style:` 纯视觉/样式/Token 调整（不改逻辑）
  - `docs:` 文档与 README 更新
  - `chore:` 构建、依赖、配置、规则与脚手架改动

## 2. 提交前「绿灯门禁」
- 每次 `git commit` 前必须先跑通：`npm.cmd run typecheck` 与 `npm.cmd run lint`（Windows PowerShell 下使用 `.cmd`）。
- 涉及路由、核心文案、交互流程或样式改动时，提交前必须跑通 `npm.cmd run build` 与 `npm.cmd run verify`。
- 任何报错红灯严禁提交，保证主干任意 commit 均可直接运行。

## 3. 配置与密钥隔离
- 数据库连接串、第三方存储密钥等敏感信息一律放入本地 `.env.local`（已被 `.gitignore` 忽略），严禁硬编码在源码中或随代码提交。
- 新增环境变量时，同步在 `.env.example` 中补充无密钥的键名占位与说明。

## 4. 板块级极简 `README.md`
- `src/modules/<module>/` 下每个板块根目录必须配备极简 `README.md`，只记录三件事：
  1. **本板块负责什么**
  2. **核心数据结构长什么样**
  3. **当前 MVP 故意先不做什么（待办坑位）**
- 每次模块架构或核心数据结构调整时，顺手同步更新该 `README.md`。

## 5. 就近原则（先私有，后公共）
- 新建组件、类型与工具函数默认放入当前正在开发的板块目录 `src/modules/<module>/`。
- 严禁提前放进 `src/shared/`；只有当**第二个板块**确实需要复用时，才抽离到 `src/shared/`。

## 6. 模块单向边界（禁止跨墙私调）
- 严禁跨板块深层引用其他板块内部文件（`eslint.config.mjs` 通过 `no-restricted-imports` 强制拦截 `@/modules/*/*`）。
- 模块内部文件使用相对路径引用（`./`、`../lib/`）；跨板块协作仅允许通过 `@/modules/<module>`（模块根 `index.ts` 公开契约）或 `@/shared/*` 通信。

## 7. 纯逻辑与 UI 渲染分离
- 校验规则、日期计算、统计汇总与趋势分析必须写成无 React 依赖的纯函数，放在模块内 `lib/` 目录。
- `.tsx` 组件仅负责状态绑定、无障碍交互与视图渲染。

## 8. 命名统一且「见名知意」
- 所有文件夹与源码文件名统一使用全小写英文 + 短横线 `kebab-case`（如 `post-card.tsx`、`first-record.ts`）。
- 严禁使用中文文件名、空格或无意义缩写（如 `test1`、`new-page`）。

## 9. 严禁临时备份目录 & 唯一主干
- 严禁在项目内或工作区新建 `backup/`、`old/`、`*_v2/` 等备份目录或副本仓库。
- 旧文件该删就删，历史版本全部交给 Git 管理。

## 10. 视觉 Token 唯一来源 & 无焦虑色彩禁令
- 所有颜色与字体统一取自 `src/app/globals.css` 主题变量，严禁在组件里随手硬编码 `#xxxxxx` 色值（新增语义色须先注册到 `@theme inline`）。
- 全站严禁使用刺眼的纯红/纯绿“好坏评判色”以及“断签红点/警告催促”，从视觉层守住“不制造焦虑”。

## 11. 健康数据语义与隐私铁律
- **缺失不等于 0**：皮肤计数、睡眠、运动、情绪及饮食等字段必须显式区分 `未填 (empty/null)`、`不确定/暂不回答 (uncertain/declined)` 与 `明确为 0`，严禁默认置 `0` 污染趋势。
- **科学克制表达**：趋势与关联文案只陈述“观察到的同步变化”，严禁使用医疗诊断或因果定性词汇（如“确诊”“导致”）。
- **敏感信息不落日志**：`console` 调试日志与错误上报严禁打印用户具体健康记录、日记正文或照片内容。
