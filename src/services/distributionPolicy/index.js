/**
 * 事件分发策略相关相关接口
 */
import { get, post } from '@/config/request'

//  更新/创建
export function createOrUpdate(param) {
  return post({
    url: 'distribution/createOrUpdate',
    param,
  })
}
//删除
export function deleteById(param) {
  return post({
    url: `distribution/delete/${param?.id}`,
    param,
  })
}
//  批量启用/禁用
export function enable(param) {
  return post({
    url: 'distribution/enable',
    param,
  })
}
// 详情
export function getDetail(param) {
  return post({
    url: `distribution/find/${param?.id}`,
    param,
  })
}
//  列表
export function getList(param) {
  return post({
    url: 'distribution/list',
    param,
  })
}
