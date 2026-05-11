/**
 * 事件分发策略相关相关接口
 */
import { requestNSE as request, post } from '@/config/request'

//  更新/创建
export function createOrUpdate(param) {
  return post({
    url: 'distribution/createOrUpdate',
    param,
    showMsg: 'notification',
  })
}
//删除
export function deleteById(param) {
  return post({
    url: `distribution/delete/${param?.id}`,
    param,
    showMsg: 'notification',
  })
}
//  批量启用/禁用
export function handleEnable(param) {
  return post({
    url: 'distribution/enable',
    param,
    showMsg: 'notification',
  })
}
// 详情
export function getDetail(param) {
  return post({
    url: `distribution/find/${param?.id}`,
    param,
    showMsg: 'notification',
  })
}
//  列表
export function getList(param) {
  return post({
    url: 'distribution/list',
    param,
    showMsg: 'notification',
  })
}
// 模糊查询属性字典-用于分发策略
export async function fuzzyAttributes(param) {
  return request({
    url: 'common/fuzzyAttributes',
    method: 'GET',
    param,
    showMsg: 'notification',
  })
}
// 按接入点模糊查询属性字典-用于分发策略
export async function fuzzyAttributesByEpNo(param) {
  return request({
    url: 'common/fuzzyAttributesByEpNo',
    method: 'GET',
    param,
    showMsg: 'notification',
  })
}

// 模糊查询属性字典和特征
export async function fuzzyProperties(param) {
  return request({
    url: 'common/fuzzyProperties',
    method: 'GET',
    param,
    showMsg: 'notification',
  })
}