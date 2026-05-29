/**
 * 函数相关接口
 */
import { get, post } from '@/config/request'

const URL_TYPE = 'seagod'

//  获取表格列表
export function getList(param) {
  return post({
    url: 'aggregate/list',
    param,
    urlType: URL_TYPE,
  })
}

// 新增
export function create(param) {
  return post({
    url: 'aggregate/create',
    param,
    urlType: URL_TYPE,
    showMsg: true,
  })
}

// 编辑
export function edit(param) {
  return post({
    url: 'aggregate/edit',
    param,
    urlType: URL_TYPE,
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
    urlType: URL_TYPE,
  })
}
// 删除
export function del(id) {
  return get({
    url: `/aggregate/delete/${id}`,
    param: {},
    urlType: URL_TYPE,
  })
}

// 详情
export function view(id) {
  return get({
    url: `/aggregate/detail/${id}`,
    param: {},
    urlType: URL_TYPE,
  })
}
// 申请上下线
export function enableFeatureFunction(param) {
  return post({
    url: 'featureFunction/enable',
    param,
  })
}
