import { get, post } from '@/services/request'

// 维度信息列表

export function getDimensionList(param) {
  return get({
    url: 'dimension/list',
    param,
    urlType: 'profile'
  })
}

//保存维度分类
export function saveDimensionCategory(param) {
  return post({
    url: 'dimension/save',
    param,
    urlType: 'profile'
  })
}

//查询维度详情
export function getDimensionDetail(param) {
  return get({
    url: 'dimension/detail',
    param,
    urlType: 'profile'
  })
}

//删除维度
export function deleteDimension(param) {
  return post({
    url: 'dimension/delete',
    param,
    urlType: 'profile'
  })
}
