---
inclusion: always
---

# cloudweb 项目结构总览

风控决策管理平台（React + Vite），风控决策引擎的企业级管理后台。核心能力：规则引擎、特征工程、决策流编排、模型管理、名单库、监控运维。

## 顶层目录

```
├── public/             静态资源（Excel 模板、图片、帮助页）
├── mock/               Mock 数据（mock=true 时由 vite 插件加载）
├── functions/          云函数（serverless）
├── scripts/            构建/启动脚本
├── plugin/             自定义 vite 插件（zip 等）
├── .agents/skills/     可复用 skill（被 .cursor/skills、.kiro/skills 软链）
├── .cursor/rules/      Cursor 规则（与 .kiro/steering 对应）
├── .kiro/              Kiro steering / specs / settings
└── src/                源码
```

## src 结构

```
src/
├── pages/        业务页面（40+ 模块）；列表 index.jsx + details.jsx(编辑) + detailsView.jsx(查看)
├── components/   公共组件（50+）；核心 BasePage.jsx 提供 withNavigation HOC
├── services/     接口封装（45+ 模块）；底层 request.jsx 是唯一 axios 实例
├── config/       serviceUrl(域名/环境)、request.js(re-export)、业务枚举、qconfig/
├── store/        Redux：index.js + stateSlice/（common、publish、user）
├── routers/      平台路由：nse / sc(尚诚) / vl(jd围栏) / tenant / mobile；lazyload.jsx 懒加载
├── utils/        common、env、expression、clogging(打点)、file、importExcel 等
├── hooks/        自定义 hooks（useUrlState 等）
├── views/        复杂视图组件
├── layout/       布局
├── model/        数据模型
└── main.jsx / App.jsx
```

## 多平台机制

- `src/utils/index.js` 的 `getPlatform()` 按 `location.host` 判定平台：
  - `sc` / `sccfc` → 尚诚（SC）
  - `jd` / `rsk.front.fws` / `cfjd` → 围栏（JD/VL）
  - `tenant` → 租户
  - `nse` → 决策引擎策略平台（默认主平台）
- `src/routers/index.jsx` 根据平台选择对应 routeList；移动端用 `mobile`。

## 可复用 Skills（`.agents/skills/`）

| skill | 何时用 |
|---|---|
| `cloudweb-page` | 新增/修改页面、菜单、路由、列表/表单 |
| `cloudweb-request` | 调用或封装接口、处理 loading/错误 |
| `cloudweb-dataproxy` | 修改 dataproxy 模块（缓存/熔断/限流/超时/表达式） |
| `generate-comp` | 生成 `src/components/` 下的展示型组件骨架 |
| `antd` | 查询 antd API/demo/token、版本迁移、lint（离线 CLI） |

## 常用命令

- `pnpm start` / `pnpm dev`：启动开发服务器
- `pnpm start:mock`：mock 模式（无代理）
- `pnpm dev:sc` / `pnpm build:sc`：尚诚环境
- `pnpm build` / `pnpm build:jd`：构建
- `pnpm lint`：ESLint 检查
- `pnpm prettier`：格式化

## 注意点

- `BasePage.jsx` 的 `sendMetric`、`clogErr` 为待完善占位，打点统一走 `@/utils/clogging`。
- 老接口可能用 `getRequest`/`postRequest`（内部解包 `res.body`），新代码统一用 `get`/`post` + `showMsg`。
- 项目以 JSX 为主，少量关键文件用 TS/TSX；`react/prop-types` 已关闭。
