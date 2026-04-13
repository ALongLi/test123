---
name: cloudweb-page
description: 在 cloudweb 项目中新增或修改页面、路由与列表/表单。当用户要加新页面、新菜单、新路由或改列表/表单结构时使用。
---

# cloudweb 页面与路由

## 新增页面步骤

1. **建页面文件**：在 `src/pages/` 下按模块建目录和 `index.jsx`（或子路由如 `detail.jsx`）。
2. **用 withNavigation**：从 `@/components/BasePage` 引入 `withNavigation`，默认导出 `withNavigation(PageComponent)`，以便获得 `goto`、`query`、`userInfo`、`tenantDomain` 等。
3. **加路由**：在 `src/routers/` 对应文件（如 `nse/nse-strategy.jsx`）的 `children` 中增加一项：
   - `path`、`label`、`icon`（可选）、`role`（可选）、`element: lazyLoad(() => import('@/pages/模块/页面'))`；
   - 详情类可设 `hidden: true` 不显示在菜单。
4. **请求**：接口用 `@/services/request` 或 `@/config/request` 的 get/post/requestNSE，不要新建全局 axios。

## 表单页

- 使用 `@ant-design/pro-form`（ProForm、ProFormList、ProFormText 等）+ antd Form。
- 布局示例：`labelCol={{ span: 2 }}`、`wrapperCol={{ span: 10 }}`、`layout="horizontal"`、`labelAlign="right"`。
- 提交用 `onFinish`，成功后可用 `goto('/xxx')` 返回列表。

## 列表/查询页

- 使用 ProTable 或项目内 `PageQueryProtable`/`ProTable`，列定义在 columns 中，请求在 `request` 或自定义方法里调 `get`/`post`。

## 路径与引用

- 组件、工具、配置、服务统一用 `@/` 别名（指向 `src/`）。
