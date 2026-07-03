---
inclusion: fileMatch
fileMatchPattern: ['**/*.jsx', '**/*.tsx']
---

# React 页面与组件约定（JSX / ProForm / 路由）

## 页面组件

- 优先使用函数组件；需要时使用 hooks（useState、useEffect、useNavigate、useSelector 等）。
- 需要路由跳转和全局状态时，用 `withNavigation` 包裹页面组件，从 `@/components/BasePage` 引入：
  - 会注入 `goto`（即 useNavigate）、`userInfo`、`roles`、`searchParams`、`query`、`tenantDomain`、`eventPoint`、`eventPointRead`、`eventPointWrite`、`type` 等。

```jsx
import { withNavigation } from '@/components/BasePage'

function MyPage({ goto, userInfo, query }) {
  // ...
}
export default withNavigation(MyPage)
```

## 页面文件命名约定

- 列表页：模块目录下 `index.jsx`。
- 编辑页：`details.jsx`。
- 查看页：`detailsView.jsx`。
- 编辑/查看类页面在路由中设 `hidden: true`，不进菜单。

## 表单与表格

- 表单：使用 `@ant-design/pro-form` 的 ProForm、ProFormList、ProFormText 等，与 antd Form 搭配；布局常用 `labelCol`/`wrapperCol`、`layout="horizontal"`、`labelAlign="right"`。
- 表格/列表：使用 ProTable 或项目内 `@/components/ProTable`、`PageQueryProtable` 等封装。
- 图标从 `@ant-design/icons` 引入；消息提示用 antd 的 `message` / `notification`。

## 请求

- 接口调用使用 `@/services/request` 或 `@/config/request` 导出的方法（如 get、post、requestNSE）。
- 需要全屏 loading 时在请求配置里传 `loading: true`。
- 需要错误弹窗时传 `showMsg: true` 或 `showMsg: 'notification'`。
- 打点用 `@/utils/clogging`（如 `clogging.custom({ type, title, message })`）。

## 路由与导航

- 跳转使用注入的 `goto(path)` 或 react-router 的 `useNavigate()`。
- 新页面需在 `src/routers/` 对应平台模块（如 `nse/nse-strategy.jsx`）的 `children` 中增加 route 配置：
  - `path`、`label`、`icon`（可选）、`role`（可选，权限码数组）、`hidden`（可选）、`element: lazyLoad(() => import('@/pages/...'))`。
