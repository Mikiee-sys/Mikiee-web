# design（Google Stitch 界面设计工作区）

## 1. 本目录负责什么
- 集中管理 **Mikee** 全站界面设计资产、语义设计系统（`DESIGN.md`）、全站信息架构与画板注册表（`SITE.md`），以及各业务板块的 Google Stitch 定稿 HTML 与高清预览图。
- 本目录位于 `src/` 之外，不参与 Next.js 运行时打包或 ESLint 扫描，仅作为前端代码实现的唯一视觉基准（Design Source of Truth）。

## 2. 核心设计资产与结构
- **Stitch 项目信息**：
  - Project Title：`Mikee 皮肤健康网站`
  - Project ID：`8099613514085324986`
  - Design System：`Mikee Luminous Ceramic`（`assets/1528685109578992487`）
- **目录划分（与 `src/modules/` 一一映射）**：
  - `DESIGN.md`：透亮暖瓷风（Luminous Ceramic）Token 规范与无焦虑色彩铁律
  - `SITE.md`：全站页面地图、导航策略与 Stitch Screen ID 对照表
  - `screens/home/`：欢迎首页画板（HTML + PNG）
  - `screens/skin/`：皮肤管理聚合页、初次档案向导、首次分区记录、今日皮肤记录（单列态 + 抽屉态）
  - `screens/daily/`：日常生活记录、近期趋势与留白观察
  - `screens/community/`：无焦虑同伴互助社区

## 3. 当前阶段故意先不做什么（待办坑位）
- 暂不把 Stitch 原始静态 HTML 直接混入 `src/` 运行（所有生产组件须按模块边界在 `src/modules/` 内用 React + Tailwind 主题变量重写，并跑通 `verify.mjs`）。
- 暂不设计深色夜间模式（当前全站锁定透亮暖瓷浅色系）。
