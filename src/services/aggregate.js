/**
 * 函数相关接口
 */
import { get, post, requestNSE } from '@/config/request'

//  获取表格列表
export function getList(param) {
  return post({
    url: 'aggregate/list',
    param,
  })
}

// 编辑
export function edit(param) {
  return post({
    url: 'aggregate/edit',
    param,
    showMsg: true,
  })
}

// 根据CP点获取索引字段

export function getIndexFieldsByEpNo(epNo) {
  return get({
    url: `aggregate/getIndexFieldsByEpNo`,
    param: {
      epNo,
    },
  })
}
// 删除
export function del(id) {
  return get({
    url: `/aggregate/detail/${id}`,
    param: {},
  })
}

// 详情
export function view(id) {
  return get({
    url: `/aggregate/detail/${id}`,
    param: {},
  })
}
// 申请上下线
export function enableFeatureFunction(param) {
  return post({
    url: 'featureFunction/enable',
    param,
  })
}
