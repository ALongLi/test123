/**
 * 特征平台相关接口
 */
import { get, post } from '@/config/request'
//  补齐规则-删除
export async function deleteCompletionRule(data) {
  return post({
    url: 'completionRule/delete',
    data,
    showMsg: true,
  })
}
// 补齐规则-申请上下线
export async function enableCompletionRule(data) {
  return post({
    url: 'completionRule/enable',
    data,
    showMsg: true,
  })
}

// 补齐规则-保存前仿真/校验（与 save 入参一致）
export async function simulateValidateCompletionRule(data) {
  return post({
    url: 'completionRule/simulateValidate',
    data,
    showMsg: false,
    loading: true,
  })
}

// 补齐规则-保存
export async function saveCompletionRule(data) {
  return post({
    url: 'completionRule/save',
    data,
    showMsg: false,
  })
}

// 补齐规则--详情
export async function getCompletionRuleDetail(params) {
  return get({
    url: 'completionRule/detail',
    params,
    showMsg: true,
  })
}
//  补齐规则-列表
export function getCompletionRuleList(data) {
  return post({
    url: 'completionRule/list',
    data,
    showMsg: true,
  })
}

// 补齐规则--模糊搜索
export async function getFuzzyCompletionRules(text) {
  return get({
    url: 'completionRule/fuzzyCompletionRules',
    params: {
      text,
      executePlatform: 'SIMULATION',
    },
    showMsg: true,
  })
}

// 补齐规则--模糊搜索
export async function getFuzzyCompletionRulesByEpNo(text, epNo) {
  return get({
    url: 'completionRule/fuzzyCompletionRulesByEpNo',
    params: {
      text,
      epNo,
    },
    showMsg: true,
  })
}

// 补齐规则--模糊搜索
export async function batchSaveAndAddToCart(data) {
  return post({
    url: 'completionRule/saveAndAddToCart',
    data,
    // showMsg: true,
  })
}

//  补齐规则-获取补齐规则分类
export function getCategoryName(data) {
  return post({
    url: 'completionRule/getCategoryName',
    data,
    showMsg: true,
  })
}
