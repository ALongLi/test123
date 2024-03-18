/**
 * 事件聚合查询相关接口
 */
import { get, post } from './request'

//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'aggregate/queryAggList',
    data,
    showMsg: 'notification',
  })
}
//  获取指定聚合查询配置搜索关键字
export function getQuery(processCode) {
  return get({
    url: `aggregate/getKeyWordsByProcessCode`,
    params: {
      processCode,
    },
    showMsg: 'notification',
    // showbody: false,
  })
}

export function getEventPoints(processCode) {
  return get({
    url: `aggregate/getEpNosByProcessCode`,
    params: {
      processCode,
    },
    showMsg: 'notification',
    // showbody: false,
  })
}

//  获取所有聚合查询配置
export function getAggProcesses() {
  return get({
    url: `aggregate/getAggProcesses`,
    data: {},
  })
}
