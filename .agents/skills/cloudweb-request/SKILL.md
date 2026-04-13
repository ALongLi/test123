---
name: cloudweb-request
description: 在 cloudweb 中调用或封装接口。当用户要加接口调用、改请求参数、处理 loading 或错误时使用。
---

# cloudweb 请求封装与调用

## 入口

- 业务代码从 `@/config/request` 或 `@/services/request` 使用：
  - `get`、`post`、`getRequest`、`postRequest`
  - NSE 相关：`requestNSE`、`requestNSEBlob`
- 不要新建全局 axios 实例；新接口在对应 `src/services/` 模块下封装方法，内部仍用上述 request。

## 请求配置

- 常用：`method`、`url`、`data`/`params`/`param`、`loading`（是否全屏 loading）、`customHead`、`urlType`（如 OLD 走老接口）。
- 拦截器会处理租户/风险域 header、错误 message、403 等；业务只需处理成功数据和业务错误码。

## 封装示例

在 `src/services/某模块/index.js` 中：

```js
import { get, post } from '@/services/request'

export function getList(params) {
  return post({ url: '/api/xxx/list', data: params, loading: true })
}
export function getDetail(id) {
  return get({ url: '/api/xxx/detail', params: { id } })
}
```

## 错误与打点

- 通用错误由 request 拦截器用 antd `message`/`notification` 提示。
- 需要打点或自定义错误时使用 `@/utils/clogging`。
