/**
 * 函数相关接口
 */
import { get, post } from '@/config/request'

//  获取表格列表
export function getList(param) {
  return post({
    url: 'aggregate/list',
    params: param,
    urlType: 'seagod',
  })
}

// 新增
export function create(param) {
  return post({
    url: 'aggregate/create',
    param,
    urlType: 'seagod',
    showMsg: true,
  })
}

// 编辑
export function edit(param) {
  return post({
    url: 'aggregate/edit',
    param,
    urlType: 'seagod',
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
    urlType: 'seagod',
  })
}
// 删除
export function del(id) {
  return get({
    url: `aggregate/delete/${id}`,
    param: {},
    urlType: 'seagod',
  })
}

// 详情
export function view(id) {
  return get({
    url: `aggregate/detail/${id}`,
    param: {},
    urlType: 'seagod',
  })
}
// 申请上下线
export function enableFeatureFunction(param) {
  return post({
    url: 'featureFunction/enable',
    param,
  })
}
