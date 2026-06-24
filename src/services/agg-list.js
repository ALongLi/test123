/**
 * 事件聚合查询相关接口
 *
 * ========== REVIEW：本次改动（聚合配置关键字接口路径）==========
 * 背景：事件聚合查询页切换「聚合查询配置」时拉关键字，原路径可能 500。
 *
 * 1. getQuery(processCode)
 *    - eventAggQuery/getKeyWordsByProcessCode -> aggregate/getKeyWordsByProcessCode
 *
 * 涉及：事件聚合查询页（tool/agg-list 等）选择 processCode 时触发
 * =====================================================
 */
import { get, post } from './request'

const URL_TYPE = 'seagod'

//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'eventAggQuery/queryAggList',
    data,
    urlType: URL_TYPE,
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
    urlType: URL_TYPE,
    showMsg: 'notification',
    // showbody: false,
  })
}

export function getEventPoints(processCode) {
  return get({
    url: `eventAggQuery/getEpNosByProcessCode`,
    params: {
      processCode,
    },
    urlType: URL_TYPE,
    showMsg: 'notification',
    // showbody: false,
  })
}

//  获取所有聚合查询配置
export function getAggProcesses() {
  return get({
    url: `eventAggQuery/getAggProcesses`,
    data: {},
    urlType: URL_TYPE,
  })
}
