/**
 * 事件分发策略相关接口
 */
import { requestNSE as request, get, post } from '@/config/request'

// 新增
export function create(param) {
  return post({
    url: 'distribution/create',
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}

// 编辑
export function createOrUpdate(param) {
  return post({
    url: 'distribution/createOrUpdate',
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}

//删除
export function deleteById(param) {
  return post({
    url: `distribution/delete/${param?.id}`,
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}
//  批量启用/禁用
export function handleEnable(param) {
  return post({
    url: 'distribution/enable',
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}
// 详情
export function getDetail(param) {
  return get({
    url: `distribution/detail/${param?.id}`,
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}
//  列表
export function getList(param) {
  return post({
    url: 'distribution/list',
    param,
    urlType: 'seagod',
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
