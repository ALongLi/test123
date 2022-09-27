/**
 * 数据分发策略相关接口
 */
import { get, post } from './request'
//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'eventquery/getList',
    data,
  })
}
//  删除
export function deleteById(data) {
  return post({
    url: 'eventquery/getList',
    data,
  })
}
