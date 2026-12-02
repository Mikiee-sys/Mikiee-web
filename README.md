# mikiee-web

皮肤健康追踪与无焦虑互助社区前端应用（Next.js + React + Tailwind CSS）。当前为本地前端交互原型阶段：皮肤档案、首次分区记录、睡眠/运动/心情打卡与社区分享仅保留在本次访问内存中，刷新或关闭后清除，不上传服务器。

## 目录结构

- `src/app/`：Next.js App Router 路由入口与全局样式 Token（`globals.css`）
- `src/modules/skin/`：皮肤管理板块（档案向导、首次分区记录、自愿本地预览）
- `src/modules/daily/`：日常生活板块（睡眠/运动/心情记录、趋势观察）
- `src/modules/community/`：社区分享板块（无热榜同伴互助社区）
- `src/shared/`：跨板块复用的品牌原文、导航配置与通用外壳组件
- `AGENTS.md`：项目工程与设计总纲（11 条强制 Rules）

## 常用命令（Windows PowerShell 请使用 `npm.cmd`）

```bash
npm.cmd install
npm.cmd run dev        # 启动本地开发服务 http://127.0.0.1:43123
npm.cmd run typecheck  # TypeScript 类型检查
npm.cmd run lint       # ESLint 与模块边界检查
npm.cmd run build      # 生产构建
npm.cmd run verify     # Headless 浏览器端到端验收
```

页面品牌正文使用已给定的原文（`src/shared/content/original.ts`），不可擅自改动。
