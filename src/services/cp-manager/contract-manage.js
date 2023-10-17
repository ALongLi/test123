/**
 * CP管理 契约属性概览相关数据接口
 */
import { requestNSE as request } from '@/config/request'
// 列表查询
export async function queryPageList(param) {
  let res = await request({
    url: 'contractAttributes/page',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
  if (res.code === '0') {
    return {
      data: res.body?.data || [],
      success: true,
      total: res.body?.totalCount,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}
// 保存
export async function save(param) {
  return request({
    url: 'contractAttributes/save',
    method: 'POST',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
// 批量申请上下线
export async function applyEnable(param) {
  return request({
    url: 'contractAttributes/enable',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 详情
export async function getDetail(param) {
  return request({
    url: 'contractAttributes/detail',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 删除
export async function deleteById(param) {
  return request({
    url: 'contractAttributes/delete',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 获取Cp点下所有场景
export async function getAllScenesInCp(param) {
  return request({
    url: 'common/getAllScenesInCp',
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 详情
export async function getDetailFeatureMakeUp(param) {
  return request({
    url: 'contractAttributes/featureMakeUpDetail',
    method: 'POST',
    param,
    showMsg: true,
  })
}

export async function getFuzzyFeature(param) {
  return request({
    url: 'common/fuzzyFeatures',
    method: 'GET',
    param,
    showMsg: true,
  })
}
export async function saveFeatureMakeUp(param) {
  return request({
    url: 'contractAttributes/saveFeatureMakeUp',
    method: 'post',
    param,
  })
}
