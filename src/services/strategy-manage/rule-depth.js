/**
 * 策略平台-深度规则相关接口
 */
import { requestNSE as request } from '@/config/request'
//  深度规则-列表
export async function getRuleCategoryList(param) {
  let res = await request({
    url: 'deepRule/queryDeepRulePageList',
    method: 'POST',
    param,
    showMsg: true,
  })
  if (res.code === '0') {
    return {
      data: res.body?.data || [],
      success: true,
      total: res.body?.totalCount || 0,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}
//  深度规则-历史数据分页查询
export async function queryHistoryList(param) {
  let res = await request({
    url: 'fastRule/queryHistoryList',
    method: 'POST',
    param,
    showMsg: true,
  })
  if (res.code === '0') {
    return {
      data: res.body?.data || [],
      success: true,
      total: res.body?.totalCount || 0,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}
// 深度规则-删除
export async function deleteFastRule(param) {
  return request({
    url: `deepRule/batchDelete`,
    method: 'POST',
    showMsg: true,
    param,
  })
}

// 深度规则-删除
export async function computeRuleLabel(param) {
  return request({
    url: `deepRule/computeRuleLabel`,
    method: 'POST',
    showMsg: true,
    param,
  })
}

// 深度规则-申请上下线
export async function applyEnable(param) {
  return request({
    url: 'deepRule/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 深度规则-保存 /deepRule/save
export async function saveDeepRule(param) {
  return request({
    url: 'deepRule/save',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 深度规则-详情
export async function getDetail(param) {
  return request({
    url: 'deepRule/detail',
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 深度规则-获取引用情况
export async function getDeepRuleRelationData(param) {
  return request({
    url: 'deepRule/getDeepRuleRelationData',
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 深度规则-批量复制到其它风险域
export async function batchCopy(param) {
  return request({
    url: 'deepRule/batchCopy',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 深度规则-判断规则是否存在
export async function checkRuleExists(param) {
  return request({
    url: `deepRule/ruleExists`,
    method: 'POST',
    param,
    showMsg: true,
  })
}

export async function getRuleHitInfo(param) {
  return request({
    url: 'deepRule/ruleHitInfo',
    method: 'POST',
    param,
    showMsg: true,
  })
}