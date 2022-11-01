/**
 * 单位
 */
import { get, post } from './request'

//  获取列表数据
export function getPageList(data) {
  return post({
    url: 'emailgroup/list',
    data,
  })
}

// 新增保存
export function save(data) {
  return post({
    url: 'emailgroup/save',
    data,
  })
}

// 删除
export function del(id) {
  return get({
    url: `emailgroup/delete/${id}`,
    data: {},
  })
}
