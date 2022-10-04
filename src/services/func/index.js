/**
 * 函数相关接口
 */
import { get, post,requestNSE } from '@/config/request'

//  获取表格列表
export function getFuncList(param) {
  return post({
    url: 'featureFunction/queryPageList',
    param,
  })
}
// 新增
export function create(param) {
  // return post({
  //   url: 'featureFunction/create',
  //   param,
  // })
  return requestNSE({
    url: 'featureFunction/create',
    method: 'POST',
    showMsg: false,
    param,
  })
}

// 编辑
export function edit(param) {
  // return post({
  //   url: 'featureFunction/edit',
  //   param,
  // })
  return requestNSE({
    url: 'featureFunction/update',
    method: 'POST',
    showMsg: false,
    param,
  })
}

// 查看
export function view(param) {
  return get({
    url: `featureFunction/detail`,
    param,
  })
}
// 删除
export function deleteFeatureFunction(param) {
  return post({
    url: 'featureFunction/delete',
    param,
  })
}
// 申请上下线
export function enableFeatureFunction(param) {
  return post({
    url: 'featureFunction/enable',
    param,
  })
}