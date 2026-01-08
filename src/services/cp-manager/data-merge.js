/**
 * CP管理 缓存-数据合并相关数据接口
 */
import { post, requestNSE as request } from '@/config/request'
// 列表查询
export async function queryPageList(param) {
  let res = await request({
    url: 'nseMergeData/querySceneMergeDataPageList',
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
    url: 'nseMergeData/save',
    method: 'POST',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
// 批量申请上下线
export async function applyEnable(param) {
  return request({
    url: 'nseMergeData/enable',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 详情
export async function getDetail(param) {
  return request({
    url: 'nseMergeData/detail',
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 删除
export async function deleteById(param) {
  return request({
    url: 'nseMergeData/batchDelete',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 批量添加缓存字段
export async function batchAddCachedFields(param) {
  return request({
    url: 'nseMergeData/batchAddCachedFields',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 数据合并配置保存页面下拉
export async function getSaveSelectOption(param) {
  return request({
    url: 'nseMergeData/getSaveSelectOption',
    method: 'GET',
    param,
    showMsg: 'notification',
  })
}

// 数据合并增加关联行为
export async function saveNseMergeDataRelatedAction(data) {
  return post({
    url: 'nseMergeData/saveNseMergeDataRelatedAction',
    data,
    showMsg: 'notification',
  })
}

// 根据关联行为获取关联字段下拉列表
export async function getRelatedKeyByAction(param) {
  return request({
    url: 'nseMergeData/getRelatedKeyByAction',
    method: 'GET',
    param,
    showMsg: false, // 下拉数据获取一般不需要成功提示，除非出错
  })
}

// 查询数据合并明细数据
export async function queryDataDetail(param) {
  let res = await request({
    url: 'nseMergeData/queryDataDetail',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
  if (res.code === '0') {
    return {
      data: res.body || [],
      success: true,
      total: (res.body || []).length,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}