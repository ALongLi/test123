/**
 * 自定义决策相关接口
 */

import { post } from './request'
import { genFullURL } from '@/config/serviceUrl'
import { getCookie } from '@ctrip/nfes-util'
import { getAuthDomainKey } from '@/utils'

import { platform, platformEnum } from '@/utils'

//  获取表格列表
export function getPageList(data) {
  let url = 'eventquery/getEventList '
  return post({
    url,
    data,
  })
}

//  获取表格列表
export function getCPQuery(eventPoint) {
  return post({
    url: `eventquery/getCriteriaByEp`,
    data: {},
    params: {
      eventPoint,
      newConfig: true,
    },
    showbody: false,
  })
}

// 查看
export function view(eventId) {
  return post({
    url: `eventquery/getDetail?eventId=${eventId}`,
    data: {},
    showMsg: true,
  })
}

//查看event结果
export function viewEvent(eventId) {
  return post({
    url: `eventquery/getFlowDetail?eventId=${eventId}`,
    data: {},
  })
}

/**
 * 数据分析助手 - 运行对话流（简要/详细/超时分析等）
 * @param {Object} params
 * @param {string} params.conversationId 会话 ID，暂时传空
 * @param {string} params.question 提问内容，不同卡片传不同 question
 * @param {string} params.eventId 事件 ID
 */
export function runChatFlow(params) {
  return post({
    url: 'factAnalysis/runChatFlow',
    data: {
      conversationId: '', //暂时传空
      tenantId: 'demoData', //暂时不用传
      riskDomain: 'demoData', //暂时不用传
      userId: 'wuxiaowei', //暂时不用传
      questionType: params.questionType,
      // question: params.question, //暂时不用传
      question: '', //暂时不用传
      eventId: params.eventId,
    },
    urlType: 'default',
    showMsg: false,
  })
}


/**
 * 数据分析助手 - 流式对话（SSE）
 * 使用原生 fetch + ReadableStream，逐步返回内容
 * @param {Object} params
 * @param {string} params.eventId
 * @param {string} params.questionType
 * @param {(chunk: string) => void} onChunk  每次收到增量文本时的回调
 * @param {AbortSignal} [signal]  可选，用于取消请求
 */
export async function runChatFlowStream({ eventId, questionType }, onChunk, signal) {
  const url = genFullURL('factAnalysis/runChatFlow')

  // 复用与 axios 拦截器相同的请求头
  const headers = { 'Content-Type': 'application/json' }
  if (window.tenantAndDomain) {
    const { rsk_tenant_token, rsk_tenant_id, rsk_domain_token, rsk_domain_id } =
      window.tenantAndDomain
    Object.assign(headers, { rsk_tenant_token, rsk_tenant_id, rsk_domain_token, rsk_domain_id })
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    credentials: 'include',
    signal,
    body: JSON.stringify({
      conversationId: '',
      tenantId: 'demoData',
      riskDomain: 'demoData',
      userId: 'wuxiaowei',
      questionType,
      question: '',
      eventId,
      stream: true, // 告知后端使用流式返回
    }),
  })

  if (!res.ok) {
    throw new Error(`请求失败: ${res.status}`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    // 按 SSE 协议解析：以 \n\n 分隔事件
    const parts = buffer.split('\n\n')
    buffer = parts.pop() // 最后一段可能不完整，留到下次

    for (const part of parts) {
      for (const line of part.split('\n')) {
        if (line.startsWith('data:')) {
          const data = line.slice(5).trim()
          if (data === '[DONE]') return
          try {
            const json = JSON.parse(data)
            // 兼容多种后端返回格式
            const text = json?.choices?.[0]?.delta?.content ?? json?.answer ?? json?.content ?? data
            if (text) onChunk(text)
          } catch {
            // 非 JSON 则直接当文本处理
            if (data) onChunk(data)
          }
        }
      }
    }
  }
}
