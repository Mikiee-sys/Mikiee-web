# home（欢迎首页与品牌理念板块）

## 1. 本板块负责什么
- 承载网站首页（`/`）的顶部导航、Hero 主标语、五大价值观卡片（接纳、真实、科学、平等、互助）、品牌理念全文与后续功能入口。
- 严格保留 `src/shared/content/original.ts` 里的既定品牌原文，且首页默认不挂载任何表单输入控件。

## 2. 核心数据结构
- 直接消费 `src/shared/content/original.ts` 中的常量文案（`slogan`、`mission`、`philosophy`、`valueTexts`、`valueEnglish`）与 `src/shared/content/places.ts` 导航配置，不持有独立业务持久化状态。

## 3. 当前 MVP 故意先不做什么（待办坑位）
- 回访用户的“个人皮肤手账工作台”首屏分流视图。
- 多主题/夜间模式切换（当前固定暖纸紫金浅色系）。
