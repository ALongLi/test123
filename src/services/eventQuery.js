/**
 * 自定义决策相关接口
 */
import { get, post } from './request'
/**
 * 自定义决策相关接口
 */

//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'eventquery/getList',
    data,
  })
}

//  获取表格列表
export function getCPQuery(epNo) {
  return post({
    url: `eventquery/getCriteriaByEventPoint?eventPoint=${epNo}`,
    data: {},
    params: {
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
