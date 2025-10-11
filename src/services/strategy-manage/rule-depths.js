/**
 * 策略平台-深度规则集相关接口
 */
import { requestNSE as request } from '@/config/request'
//  深度规则集-列表
export async function getRuleCategoryList(param) {
  let res = await request({
    url: 'deepRuleSet/queryPageList',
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
// 深度规则集-删除
export async function deleteFastRule(param) {
  return request({
    url: `deepRuleSet/batchDelete`,
    method: 'POST',
    showMsg: true,
    param,
  })
}
// 深度规则集-申请上下线
export async function applyEnable(param) {
  return request({
    url: 'deepRuleSet/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 深度规则集-保存
export async function saveDeepRuleSet(param) {
  return request({
    url: 'deepRuleSet/save',
    method: 'POST',
    param,
  })
}
// 深度规则集-详情
export async function getDetail(param) {
  return request({
    url: 'deepRuleSet/detail',
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 深度规则集-根据规则编号查询规则集
export async function queryByDeepRuleNos(param) {
  return request({
    url: 'deepRuleSet/queryByDeepRuleNos',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 深度规则集-查询当前域下所有发布启用的规则
export async function queryEnableDeepRuleByDomain() {
  return request({
    url: 'deepRule/queryEnableDeepRuleByDomain',
    method: 'GET',
    showMsg: true,
  })
}
// 深批量添加规则到规则集弹窗页深度规则集的列表
export async function queryAddRuleSetList(param) {
  return request({
    url: 'deepRuleSet/queryAddRuleSetList',
    method: 'POST',
    param,
    showMsg: true,
  })
}

//查询当前域下所有规则集
export async function querySetByDomain() {
  return request({
    url: 'deepRuleSet/querySetByDomain',
    method: 'GET',
    showMsg: true,
  })
}

//查询当前域下所有启用的规则集
export async function queryEnableSetByDomain() {
  return request({
    url: 'deepRuleSet/queryEnableSetByDomain',
    method: 'GET',
    params: {
      requireOnlineEnabled: true,
    },
    showMsg: true,
  })
}
// 深批量添加规则到规则集弹窗页深度规则集的列表
export async function batchAddRuleToSet(param) {
  return request({
    url: 'deepRuleSet/batchAddRuleToSet',
    method: 'POST',
    param,
    showMsg: true,
  })
}
