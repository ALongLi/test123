---
inclusion: always
---

# cloudweb 项目通用规则

## 语言与沟通

- 永远用中文回复用户。
- 修改完成后直接输出修改总结，不要主动创建测试或验证步骤。
- 不要删除代码中用户未要求修改的注释。

## 路径别名

- `@/` 指向 `src/`，例如：`@/components`、`@/pages`、`@/config`、`@/services`、`@/utils`。
- 引用组件、配置、服务、工具时统一使用 `@/` 别名。
- 基于 Vite 开发，导入路径统一使用配置的别名 `@/`，**禁止使用相对路径 `../../`**（ESLint `no-restricted-imports` 会报 error）。
- 其它别名：`~antd` → `node_modules/antd`；`lodash` → `lodash-es`。

## 技术栈

- 构建：Vite 6 + pnpm 9.6（`type: module`，Node ≥ 14.16）。
- 框架：React 18.2（函数组件 + Hooks），React Router 6。
- UI：Ant Design 5.22，配合 `@ant-design/pro-form`、`@ant-design/pro-table`、`@ant-design/pro-descriptions` 等 Pro 组件；AI 交互用 `@ant-design/x`。
- 样式：UnoCSS（原子类）+ Less / SCSS，样式文件与组件同目录或同名。
- 状态：Redux Toolkit + react-redux；全局状态在 `src/store/stateSlice/`（common、publish、user）。
- 请求：唯一 axios 实例封装在 `src/services/request.jsx`，业务通过 `@/config/request` 或 `@/services/request` 使用 get/post/requestNSE 等。
- 可视化：AntV X6/G6/G2、ECharts；编辑器：Monaco、WangEditor。

## 目录结构

- 页面：`src/pages/`，按业务模块分子目录（如 dataproxy、cp-manager、strategy-manage、feature-manage）。
- 组件：`src/components/` 公共组件；页面内私有组件放在对应 page 子目录的 `components/`。
- 路由：`src/routers/`，按平台拆分（nse / sc / vl / tenant / mobile），统一用 `lazyLoad` 懒加载页面。
- 接口与配置：`src/services/`（按模块分目录）、`src/config/`（serviceUrl、request、各业务枚举，qconfig 在 `config/qconfig/`）。

## 构建与环境

- 平台由 `getPlatform()` 按 hostname 判定（sc 尚诚 / jd 围栏 / tenant 租户 / nse），`routers/index.jsx` 据此选择 routeList。
- 生产构建会 drop console/debugger；使用动态 base（serverless 注入 public path）。

## 格式化

- 除非用户明确要求，否则不主动修复格式化问题。

