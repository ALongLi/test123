import { getFetchUrl } from '@/config/serviceUrl'

/**
 * 构建 SSE 请求默认 headers。
 *
 * - **Content-Type**: 统一按 JSON POST
 * - **Accept**: 告诉服务端我们期望 `text/event-stream`
 * - **业务通用 4 个头**：复用现有 axios 的注入逻辑（从 `window.tenantAndDomain` 读取）
 *
 * 注意：这里读取 `window`，因此仅适用于浏览器端。
 */
function getDefaultHeaders() {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  }

  // 复用现有 axios 请求头注入逻辑：业务接口统一加四个参数
  if (window?.tenantAndDomain) {
    const { rsk_tenant_token, rsk_tenant_id, rsk_domain_token, rsk_domain_id } = window.tenantAndDomain
    if (rsk_tenant_token) headers.rsk_tenant_token = rsk_tenant_token
    if (rsk_tenant_id) headers.rsk_tenant_id = rsk_tenant_id
    if (rsk_domain_token) headers.rsk_domain_token = rsk_domain_token
    if (rsk_domain_id) headers.rsk_domain_id = rsk_domain_id
  }

  return headers
}

/**
 * 浏览器侧 POST + SSE（text/event-stream）流式解析工具。
 *
 * ### 为什么不用 EventSource？
 * - 原生 `EventSource` **不支持 POST**，只能 GET。
 * - 这里使用 `fetch` 发 POST，然后通过 `ReadableStream` 手动解析 SSE 格式。
 *
 * ### 约定/能力
 * - **按 SSE 标准**：事件以空行分隔（`\n\n` 或 `\r\n\r\n`）
 * - **仅解析 `data:` 行**：同一个事件可能有多行 `data:`，会用 `\n` 拼接后再尝试 `JSON.parse`
 * - **结束标记**：兼容服务端发送 `data: [DONE]` 的场景，收到后会触发 `onEvent({ __done: true })`
 * - **非 JSON data**：如果 `data:` 不是 JSON，会透传 `onEvent({ __raw: string })`，并回调 `onError(error)`
 *
 * ### 取消请求
 * - 通过传入 `AbortController.signal` 实现取消。
 * - 取消时 `fetch/reader.read()` 会抛出 `AbortError`（上层自行处理）。
 *
 * @param {Object} options
 * @param {string} options.url - 业务相对路径（会通过 `getFetchUrl` 转成完整地址）
 * @param {any} options.body - POST 的 JSON body
 * @param {AbortSignal} [options.signal] - 用于取消请求
 * @param {Record<string,string>} [options.headers] - 额外请求头（会覆盖默认头）
 * @param {(evt:any)=>void} [options.onEvent] - 每解析出一个 SSE 事件时回调
 * @param {(err:Error)=>void} [options.onError] - 解析事件/JSON 失败时回调（网络错误仍会 throw）
 */
export async function postSSE({
  url,
  body,
  signal,
  headers,
  onEvent,
  onError,
}) {
  const fullUrl = getFetchUrl(url)
  const res = await fetch(fullUrl, {
    method: 'POST',
    credentials: 'include',
    headers: {
      ...getDefaultHeaders(),
      ...(headers || {}),
    },
    body: JSON.stringify(body || {}),
    signal,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    const err = new Error(`SSE 请求失败：${res.status} ${res.statusText}${text ? ` - ${text}` : ''}`)
    err.status = res.status
    throw err
  }

  if (!res.body) {
    throw new Error('SSE 响应不包含可读流（response.body 为空）')
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8')

  let buf = ''

  const emitEvent = (eventText) => {
    // 兼容仅包含 [DONE] 的结束标记
    if (!eventText) return
    if (eventText.trim() === '[DONE]') {
      onEvent?.({ __done: true })
      return
    }

    // 只解析 data: 行（服务端现在是 SSE 标准格式）
    const lines = eventText.split('\n')
    const dataLines = []
    for (const line of lines) {
      if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart())
      }
    }
    if (dataLines.length === 0) return

    const dataText = dataLines.join('\n')
    try {
      const obj = JSON.parse(dataText)
      onEvent?.(obj)
    } catch (e) {
      // 非 JSON 的 data 也透传（便于排查）
      onEvent?.({ __raw: dataText })
      onError?.(e)
    }
  }

  try {
    // eslint 更偏好用 for(;;) 而不是 while(true)
    for (; ;) {
      const { value, done } = await reader.read()
      if (done) break

      buf += decoder.decode(value, { stream: true })

      // SSE 事件以空行分隔（\n\n）；同时兼容 \r\n
      let idx = -1
      for (; ;) {
        idx = buf.indexOf('\n\n')
        let sepLen = 2
        if (idx < 0) {
          idx = buf.indexOf('\r\n\r\n')
          sepLen = 4
        }
        if (idx < 0) break

        const eventText = buf.slice(0, idx)
        buf = buf.slice(idx + sepLen)
        emitEvent(eventText)
      }
    }

    // 流结束但没有以空行结尾时，补发尾部残留
    if (buf && buf.trim()) {
      emitEvent(buf)
      buf = ''
    }
  } finally {
    try {
      reader.releaseLock()
    } catch (e) {
      // ignore
    }
  }
}


