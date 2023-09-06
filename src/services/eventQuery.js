/**
 * 自定义决策相关接口
 */

import { post } from './request'
/**
 * 自定义决策相关接口
 */

//  获取表格列表
export function getPageList(data) {
  return post({
    // url: 'eventquery/getList',  //暂时改掉，发布时一定要记得改回来
    url: 'eventquery/getEventList', //用于熔断测试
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
