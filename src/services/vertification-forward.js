/**
 * 事件聚合查询相关接口
 */
import { get, post } from './request'

//  获取表格列表
export function forwardList(data) {
  return post({
    url: 'tripForward/page',
    data,
    showMsg: 'notification',
  })
}

//  新增保存
export function forwardSave(data) {
  return post({
    url: 'tripForward/save',
    data,
    showMsg: 'notification',
  })
}

export function forwardEnable(data) {
  return post({
    url: 'tripForward/enable',
    data,
    showMsg: 'notification',
  })
}

export function forwardDel(data) {
  return post({
    url: 'tripForward/delete',
    data,
    showMsg: 'notification',
  })
}
export function getDetail(id) {
  return get({
    url: `tripForward/detail/${id}`,
    params: {},
    showMsg: 'notification',
    // showbody: false,
  })
}
