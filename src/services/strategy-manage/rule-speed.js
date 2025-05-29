/**
 * 策略平台-快速规则相关接口
 */
import { requestNSE as request } from '@/config/request'
//  快速规则-列表
export async function getRuleCategoryList(param) {
  let res = await request({
    url: 'fastRule/queryList',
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
//  快速规则-历史数据分页查询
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
// 快速规则-删除
export async function deleteFastRule(param) {
  return request({
    url: `fastRule/batchDelete`,
    method: 'POST',
    showMsg: true,
    param,
  })
}
// 快速规则-申请上下线
export async function applyEnable(param) {
  return request({
    url: 'fastRule/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 快速规则-保存
export async function saveFastRule(param) {
  return request({
    url: 'fastRule/save',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 快速规则-详情
export async function getFastRuleDetail(param) {
  return request({
    url: 'fastRule/detail',
    method: 'GET',
    param,
    showMsg: true,
  })
}

// 通过CP点获取决策分配置规则
export async function getDetailByEpNo(param) {
  return request({
    url: 'riskLevel/getDetailByEpNo',
    method: 'GET',
    param,
    showMsg: true,
  })
}

// 批量复制到其它风险域
export async function batchCopy(param) {
  return request({
    url: 'fastRule/batchCopy',
    method: 'post',
    param,
    showMsg: true,
  })
}

export async function getRuleHitInfo(param) {
  return request({
    url: 'fastRule/ruleHitInfo',
    method: 'POST',
    param,
    showMsg: true,
  })
}