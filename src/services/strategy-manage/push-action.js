/**
 * 策略平台-Action推送管理相关接口
 */
import { get, post, requestNSE as request } from '@/config/request'
//  推送action列表查询
export async function getActionList(param) {
  let res = await request({
    url: 'pushAction/list',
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

//  推送action列表查询
export async function getActionConfigList(data) {
  let res = await post({
    url: 'common/pushAction/list',
    data,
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

// 推送Action-删除
export async function deleteActionPush(data) {
  return post({
    url: `pushAction/delete`,
    showMsg: true,
    data,
  })
}

// 推送Action-删除
export async function deleteActionPushConfig(data) {
  return post({
    url: `common/pushAction/delete`,
    showMsg: true,
    data,
  })
}

// 推送Action-申请上下线
export async function applyEnable(data) {
  return post({
    url: 'pushAction/enable',
    data,
    showMsg: true,
  })
}

// 推送Action-申请上下线
export async function applyPushConfigEnable(data) {
  return post({
    url: 'common/pushAction/enable',
    data,
    showMsg: true,
  })
}

// 推送Action-保存
export async function savePushAction(data) {
  return post({
    url: 'pushAction/save',
    data,
    showMsg: true,
  })
}

// Action配置-保存
export async function savePushConfig(data) {
  return request({
    url: 'common/pushAction/save',
    data,
    showMsg: true,
  })
}

// 推送Action-详情
export async function getPushActionDetail(params) {
  return get({
    url: 'pushAction/detail',
    params,
    showMsg: true,
  })
}

// 推送Action-详情
export async function getPushConfigDetail(params) {
  return get({
    url: 'common/pushAction/detail',
    params,
    showMsg: true,
  })
}

// 获取推送方式下拉枚举
export async function getExecutionTypes() {
  return request({
    url: 'common/syncExecutionTypes',
    method: 'GET',
  })
} 

// 获取规则命中历史
export async function getPushActionRuleHitInfo(param) {
  return request({
    url: 'pushAction/ruleHitInfo',
    method: 'POST',
    param,
    showMsg: true,
  })
}