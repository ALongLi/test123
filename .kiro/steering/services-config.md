---
inclusion: fileMatch
fileMatchPattern: ['src/services/**/*.js', 'src/services/**/*.jsx', 'src/config/**/*.js', 'src/config/**/*.ts']
---

# 请求与配置约定

## 请求封装

- 全项目只有一个 axios 实例，封装在 `src/services/request.jsx`。业务侧统一从 `@/services/request` 或从 `@/config/request.js`（re-export）使用：
  - `get`、`post`、`getRequest`、`postRequest`
  - NSE 相关：`requestNSE`、`requestNSEBlob`
- **不要在本项目内新建全局 axios 实例或重复封装通用请求逻辑**，优先在现有 request 上扩展或传参。
- 新接口在对应 `src/services/<模块>/index.js` 下封装方法，内部仍调用上述 request。

## 请求配置字段

- `method`、`url`、`data` / `params` / `param`（POST 用 param 或 data，GET 用 params 或 param）。
- `loading`：是否显示全屏 loading。
- `showMsg`：错误提示方式，`true` 用 message，`'notification'` 用通知框。
- `customHead`：自定义请求头（如取租户/风险域 token 等无上下文场景）。
- `urlType`：`OLD` 走老接口（不加风险域 header），不传走 nse 接口。
- `responseType: 'blob'`：文件下载（拦截器会自动处理下载与文件名）。
- 拦截器会处理租户/风险域 header（`rsk_tenant_*`、`rsk_domain_*`）、错误 message、401→/login、403 授权提示；业务只需处理成功数据和业务错误码。

## 封装示例

在 `src/services/<模块>/index.js` 中：

```js
import { get, post } from '@/services/request'

export async function queryList(param) {
  return post({ url: 'bizContract/queryList', param, showMsg: 'notification' })
}
export async function save(param) {
  return post({ url: 'bizContract/save', param, showMsg: 'notification', loading: true })
}
export async function getDetail(param) {
  return get({ url: 'bizContract/detail', param, showMsg: 'notification' })
}
```

## 配置

- 接口域名/环境：`@/config/serviceUrl`（如 `getFetchUrl`）、`@/utils/env`（`getEnv`、`getEnvMap`）；按平台拆分 `serviceUrl-nse.js`、`serviceUrl-vl.js`。
- 业务配置：`src/config/` 下按功能拆分（如 common.js、strategyManager.js、各类枚举）；qconfig 相关在 `src/config/qconfig/`。

## 错误与打点

- 通用错误由 request 拦截器用 antd `message` / `notification` 提示。
- 需要打点或自定义错误时使用 `@/utils/clogging`。
