/**
 * 自定义决策相关接口
 */
import { get, post } from '@/config/request'

const URL_TYPE = 'seagod'

//  获取表格列表
export function getPageList(param) {
  return post({
    url: 'eventquery/getEventList ',
    param,
  })
}

//  获取表格列表
export function getEventList(data) {
  return post({
    url: 'events/list',
    data,
    urlType: URL_TYPE,
    showMsg: true,
  })
}

//  下载dump字段
export function downloadDump(data) {
  return post({
    url: 'events/dump',
    data,
    urlType: URL_TYPE,
    showMsg: true,
  })
}

//  获取dump字段
export function getDumpFields(eventId) {
  return post({
    url: 'events/dumpFields',
    params: {
      eventId,
    },
    showMsg: true,
  })
}

//  获取表格列表
export function getCPQuery(epNo) {
  return post({
    url: `eventquery/getCriteriaByEventPoint?eventPoint=${epNo}`,
    param: {},
  })
}

//  获取自定义条件
export function getDynamicCriteria(eventPoint) {
  return post({
    url: `events/dynamicCriteria`,
    params: {
      eventPoint,
    },
    urlType: URL_TYPE,
  })
}

//  获取类型运算符
export function getOperatorsGroupByDataType() {
  return get({
    url: `events/dataTypeOperatorsMapping`,
    urlType: URL_TYPE,
  })
}

//  获取所有运算符
export function getAllOperators() {
  return get({
    url: `events/allOperators`,
    urlType: URL_TYPE,
  })
}

// 查看
export function view(eventId) {
  return post({
    url: `eventquery/getDetail?eventId=${eventId}`,
    param: {},
    showMsg: true,
  })
}

//查看event结果
export function viewEvent(eventId) {
  return post({
    url: `eventquery/getFlowDetail?eventId=${eventId}`,
    param: {},
  })
}

// 查看日志详情
export function queryTraceLog(param) {
  return get({
    url: 'traceLog/query',
    param,
  })
}

// 查看日志详情
export function getEventSplitResult(eventId) {
  return get({
    url: 'events/splitResult',
    params: {
      eventId,
    },
  })
}
// 获取日志某个节点的子节点getDependChildren
export function getDependChildren(param) {
  return post({
    url: `traceLog/dependProperty`,
    param,
    showMsg: false,
  })
}

// 通过CP点获取详情

export function getDetailByEpNo(epNo) {
  return get({
    url: `riskLevel/getDetailByEpNo`,
    params: {
      epNo,
    },
    showMsg: true,
  })
}
