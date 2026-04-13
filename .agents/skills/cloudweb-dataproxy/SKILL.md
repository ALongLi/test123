---
name: cloudweb-dataproxy
description: 处理 dataproxy 相关页面与组件（接入测试、缓存/熔断/限流/超时配置、计费与调用查询）。当用户修改 dataproxy 下页面或相关组件时使用。
---

# cloudweb dataproxy 模块

## 目录与入口

- 页面：`src/pages/dataproxy/`，包含 access-test（接入测试）、billing-query（计费查询）、call-query（调用查询）等。
- 子页面：access-test 下有 cache-config、circuit-config、security-config、account-info 等。
- 公共展示组件：`src/pages/dataproxy/components/`，如 cache-info、circuit-info、limit-info、timeout-info。

## 常见模式

- 列表/查询页：ProTable 或类似表格 + 筛选项，请求在 services 中封装。
- 配置表单：ProForm + 条件/表达式组件；表达式相关用 `@/utils/expression` 的 `convertStrToExpression`、`convertExpressionToStrEmpty`。
- 与条件/表达式相关的表单项：常拆成 `xxx_condition`、`xxx_expr` 在表单中维护，提交前用工具函数合并成字符串再传给接口；提交时删除这些中间字段。

## 组件引用

- 条件/表达式 UI：`@/components` 下的 `Expression` 等。
- 布局与导航：`withNavigation`（`@/components/BasePage`）、antd Card/Row/Col/Button/Space 等。
- 详情页：可有独立 `detail.jsx`，通过 `location.state` 或路由参数拿数据，表单提交后 `goto` 回列表。

## 请求与配置

- 接口统一用 `@/services/request` 或 `@/config/request`；dataproxy 相关 API 可在 `src/services/` 下单独模块封装。
