/**
 * 自定义决策相关接口
 */

import { post } from './request'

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
