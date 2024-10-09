import { get, post } from './request'
/**
 * 全链路上云开量相关接口
 */

//  获取表格列表
export function queryTripLinkList(data) {
  return post({
    url: 'tripFullLink/queryTripFullLinkList',
    data,
    showMsg: 'notification',
  })
}

// 批量删除
export function batchDelete(data) {
  return post({
    url: 'tripFullLink/batchDelete',
    data,
    showMsg: 'notification',
  })
}

//批量上下线 
export function batchEnable(data) {
  return post({
    url: 'tripFullLink/enable',
    data,
    showMsg: 'notification',
  })
}

// 保存 saveFullLinkConfig
export function saveFullLinkConfig(data) {
  return post({
    url: 'tripFullLink/save',
    data,
    showMsg: 'notification',
  })
}

//获取详情 getDetail
export function getDetail(ruleNo,ruleVersion) {
  return get({
    url: `tripFullLink/detail`,
    params: {
      ruleNo,
      ruleVersion
    },
    showMsg: 'notification',
  })
}
