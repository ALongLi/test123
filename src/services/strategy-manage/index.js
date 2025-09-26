/**
 * 策略平台相关接口
 */
import { requestNSE as request, get, post } from '@/config/request'
//  规则分类-列表
export async function getRuleCategoryList(param) {
  let res = await request({
    url: 'ruleCategory/list',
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
// 规则分类-保存
export async function ruleCategorySave(param) {
  return request({
    url: 'ruleCategory/save',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 规则分类-更新
export async function ruleCategoryUpdate(param) {
  return request({
    url: 'ruleCategory/update',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 规则分类-删除
export async function deleteRuleCategoryById(param) {
  return request({
    url: `ruleCategory/delete/${param.code}`,
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 规则分类-树形下拉框
export async function getRuleCategoryTreeData(param, ctx) {
  return request(
    {
      url: `ruleCategory/treeData`,
      method: 'GET',
      showMsg: true,
      param
    },
    ctx
  )
}
//  决策码管理-列表
export async function getDecisionCodeList(param) {
  let res = await request({
    url: 'decisionCode/list',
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
// 决策码管理-保存
export async function decisionCodeSave(param) {
  return request({
    url: 'decisionCode/save',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 决策码管理-更新
export async function decisionCodeUpdate(param) {
  return request({
    url: 'decisionCode/update',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 决策码管理-删除
export async function deleteDecisionCodeById(param) {
  return request({
    url: `decisionCode/delete/${param.code}`,
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 决策码管理-树形下拉框
export async function getDecisionCodeTreeData(param, ctx) {
  return request(
    {
      url: `decisionCode/treeData`,
      method: 'GET',
      showMsg: true,
      param
    },
    ctx
  )
}
//待发布清单
export async function addRelease(param) {
  return request({
    url: 'configs/rule/shopping-cart/add',
    method: 'POST',
    param,
    showMsg: true,
  })
}
//待发布清单-批量添加到待验证清单
export async function batchAddRelease(param) {
  return request({
    url: 'configs/rule/shopping-cart/batchAdd',
    method: 'POST',
    param,
    showMsg: true,
  })
}


// 决策分管理 接口/riskLevel

// 决策分管理  列表查询 
export async function getRiskLevelList(param) {
  let res = await request({
    url: 'riskLevel/queryList',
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

// 决策分管理 保存
export async function riskLevelSave(param) {
  return request({
    url: 'riskLevel/save',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 决策分管理 删除
export async function riskLevelDel(param) {
  return request({
    url: 'riskLevel/delete',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 决策分管理 -- 编辑回显详情
export async function getRiskLevelDetail(param) {
  return request({
    url: `riskLevel/detail/${param.id}`,
    method: 'GET',
    param,
    showMsg: true,
  })
}

// 通过id 获取详情


// 通过CP点获取详情

export function getDetailByEpNo(epNo) {
  return get({
    url: `riskLevel/getDetailByEpNo`,
    params: {
      epNo,
    },
    showMsg: true,
  })
}

// 决策分管理 - 批量上线 占位
export async function riskLevelBatchOnline(param) {
  // TODO: 接口未确定，先占位
  return request({
    url: 'riskLevel/batchOnline',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 决策分管理 - 批量下线 占位
export async function riskLevelBatchOffline(param) {
  // TODO: 接口未确定，先占位
  return request({
    url: 'riskLevel/batchOffline',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 决策分管理 - 历史版本列表 占位
export async function riskLevelHistoryList(param) {
  // TODO: 接口未确定，先占位
  return request({
    url: 'riskLevel/history/list',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 决策分管理 - 历史版本回滚 占位
export async function riskLevelHistoryRollback(param) {
  // TODO: 接口未确定，先占位
  return request({
    url: 'riskLevel/history/rollback',
    method: 'POST',
    param,
    showMsg: true,
  })
}