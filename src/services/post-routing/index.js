/**
 * 后置路由相关相关接口
 */
import { requestNSE as request, post } from '@/config/request'

//  更新/创建
export function save(param) {
  return post({
    url: 'postRoute/save',
    param,
    showMsg: 'notification',
  })
}
//删除
export function deleteById(param) {
  return request({
    url: 'postRoute/delete',
    method: 'GET',
    showMsg: 'notification',
    param,
  })
}
// 详情
export function getDetail(param) {
  return request({
    url: 'postRoute/detail',
    method: 'GET',
    showMsg: 'notification',
    param,
  })
}
//  列表
export function getList(param) {
  return post({
    url: 'postRoute/list',
    param,
    showMsg: 'notification',
  })
}
