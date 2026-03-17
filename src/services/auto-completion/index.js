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

/**
 * 代码补全流式接口 codeCompleteStream 的 SSE 版本
 * @param {Object} param - 请求体
 * @param {string} param.codeSegment - 完整代码片段（不需要光标位置）
 * @param {string} param.codeType - 代码类型
 * @param {string} param.configDataType - 配置数据类型
 * @param {string} param.configDesc - 配置描述
 * @param {string} param.configName - 配置名
 * @param {string} param.configRemark - 配置备注
 * @param {string} param.conversationId - 会话 ID
 * @param {string} param.eventPoint - 事件点
 * @param {string} param.userId - 用户 ID
 * @param {string} param.userQueryWord - 用户问题/描述
 * @param {string} param.userSceneConfigType - 用户场景配置类型
 * @param {Object} options
 * @param {AbortSignal} options.signal
 * @param {(evt: any) => void} options.onEvent
 * @param {(err: Error) => void} options.onError
 */
export async function codeCompleteStreamSSE(param, { signal, onEvent, onError } = {}) {
  return postSSE({
    url: 'nseHelper/codeCompleteStream',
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
