/**
 * 自定义决策相关接口
 */
import { get, post } from './request'

import { platform, platformEnum } from '@/utils'

//  获取表格列表
export function getPageList(data) {
  let url = 'eventquery/getList'
  if (platformEnum.NSE == platform) {
    url = 'eventquery/getNseList'
  }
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
  })
}

//查看event结果
export function viewEvent(eventId) {
  return post({
    url: `eventquery/getFlowDetail?eventId=${eventId}`,
    data: {},
  })
}
