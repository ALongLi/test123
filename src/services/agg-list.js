/**
 * 事件聚合查询相关接口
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
    url: `eventAggQuery/getKeyWordsByProcessCode`,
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
