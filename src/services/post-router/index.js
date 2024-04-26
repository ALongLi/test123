/**
 * 后置路由相关相关接口
 */
import { requestNSE as request, post } from '@/config/request'

//  更新/创建
export function save(param) {
  return post({
    url: 'postRouteV2/save',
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
//删除
export function batchDelete(param) {
  return request({
    url: '/postRouteV2/batchDelete',
    method: 'post',
    showMsg: 'notification',
    param,
  })
}

// 批量申请上下线
export function postRouteEnable(param) {
  return request({
    url: '/postRouteV2/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 详情
export function getDetail(param) {
  return request({
    url: 'postRoute/detail',
    // url: 'postRouteV2/detail',
    method: 'GET',
    showMsg: 'notification',
    param,
  })
}
//  列表
export function getList(param) {
  return post({
    url: 'postRoute/list',
    // url: 'postRouteV2/queryPostRoutePageList',
    param,
    showMsg: 'notification',
  })
}
