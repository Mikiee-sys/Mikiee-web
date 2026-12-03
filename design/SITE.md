# Mikee 全站界面架构与 Stitch 画板清单 (SITE.md)

## 1. 核心身份 (Core Identity)
- **项目名称**: `Mikee`（仓库：`mikiee-web`）
- **Stitch Project ID**: `8099613514085324986`
- **Design System Asset**: `assets/1528685109578992487`（`Mikee Luminous Ceramic`）
- **使命 (Mission)**: 让每一个有皮肤困扰的人，都能找到理解、支持与科学探索的力量。
- **核心标语 (Slogan)**: 真正的改变始于理解，而不是焦虑。
- **受众与语调**: 面向受痘痘、闭口、泛红等皮肤波动困扰的人群；语调温和、克制、科学、平视，拒绝容貌焦虑与虚假种草。

## 2. 视觉语言 (Visual Language)
- **气质关键词**: Luminous Ceramic（透亮暖瓷）、Calm Editorial（静谧杂志感）、Zero-Judgment（无红绿评判色）。

## 3. 目录映射与导航策略 (Architecture & Navigation)
- **设计资产目录**: `mikiee-web/design/screens/<module>/`
- **前端代码目录**: `mikiee-web/src/modules/<module>/`
- **全局导航结构**:
  - 左：`Mikee` 双圆点几何标志 + 衬线字标
  - 中：`价值观` · `理念` · `皮肤管理` (`/skin`) · `日常生活` (`/checkin`) · `社区分享` (`/community`)
  - 右：主行动按钮 `开始皮肤档案`（触发 5 步档案向导弹窗）

## 4. 全站画板地图 (Live Sitemap & Stitch Registry)

### `home`（欢迎首页与品牌理念）
- [x] `screens/home/welcome-home.{html,png}` — 欢迎首页 (`/`) · Screen ID: `7911f45af6d74b69a56eb3e8e8212ba0`

### `skin`（皮肤管理板块）
- [x] `screens/skin/skin-overview.{html,png}` — 皮肤管理聚合入口页 (`/skin`) · Screen ID: `b19cdf23502242729c7bd1a80529bbdc`
- [x] `screens/skin/profile-wizard.{html,png}` — 初次皮肤档案 5 步向导弹窗 (`dialog`) · Screen ID: `4c4d356f9cff47ac8a3b2ef1f0612156`
- [x] `screens/skin/first-record.{html,png}` — 建立我的首次五分区基线记录 (`/first-record`) · Screen ID: `fd7989d27826443f934c02dde7e3f1c3`
- [x] `screens/skin/daily-log-calm.{html,png}` — 今日皮肤记录 · 静谧单列默认态 · Screen ID: `dc63bceffc5d47ba8f8203dc4f001fd5`
- [x] `screens/skin/daily-log-drawer.{html,png}` — 今日皮肤记录 · 侧滑「记一笔」抽屉展开态 · Screen ID: `2159f31433d44ae5b99d9ee8562b545a`

### `daily`（日常生活板块）
- [x] `screens/daily/daily-checkin.{html,png}` — 日常生活睡眠/运动/感受记录 (`/checkin`) · Screen ID: `0a94b7c749ac489faf8ef69d564cf2a6`
- [x] `screens/daily/daily-trends.{html,png}` — 近期趋势与留白周期观察 (`/trends`) · Screen ID: `6e960dbd3d5e481494f8cd485a7748b5`

### `community`（社区分享板块）
- [x] `screens/community/community-feed.{html,png}` — 无焦虑同伴互助社区 (`/community`) · Screen ID: `565d576b2f834fcab872beef79a86a57`

## 5. 推进路线图 (Roadmap)
- **Phase 1（当前）**: 归档 `Mikee Luminous Ceramic` 设计规范与已完成画板，补齐 `skin`、`daily`、`community` 剩余 6 张定稿画板。
- **Phase 2**: 升级 `src/app/globals.css` 主题变量为 `Mikee Luminous Ceramic` Token，按模块小步原子提交重构前端界面并跑通 `verify.mjs`。
- **Phase 3**: 扩展新子功能代码（如 `skin/daily-log/` 今日皮肤记录、护肤/用药变更线、看诊一页纸导出）。
