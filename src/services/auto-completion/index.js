import { requestNSE as request } from '@/config/request'
import { postSSE } from '@/services/sse/postSSE'

export async function getCodeCompletion(param, signal) {
  return request({
    url: 'nseHelper/codeComplete',
    method: 'POST',
    param,
    showMsg: false,
    signal, // 传递 AbortController 的 signal 用于取消请求
  })
}

export async function chatHelper(param, signal) {
  return request({
    url: 'nseHelper/chatHelper',
    method: 'POST',
    param,
    showMsg: false,
    signal, // 传递 AbortController 的 signal 用于取消请求
  })
}

/**
 * chatHelperStream 的 SSE 版本：POST + text/event-stream
 * @param {Object} param
 * @param {Object} options
 * @param {AbortSignal} options.signal
 * @param {(evt: any) => void} options.onEvent
 */
export async function chatHelperStreamSSE(param, { signal, onEvent, onError } = {}) {
  return postSSE({
    url: 'nseHelper/chatHelperStream',
    body: param,
    signal,
    onEvent,
    onError,
  })
}

export async function aiLog(param) {
  return request({
    url: 'nseHelper/aiLog',
    method: 'GET',
    param,
    showMsg: false,
  })
}
