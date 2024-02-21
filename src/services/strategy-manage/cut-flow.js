/**
 * 策略平台-Action推送管理相关接口
 */
import { requestNSE as request } from '@/config/request'
//  推送action列表查询
export async function getActionList(param) {
  let res = await request({
    url: 'decisionCutFlow/page',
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

// 切流管理-删除
export async function deleteActionPush(param) {
  return request({
    url: `decisionCutFlow/delete`,
    method: 'POST',
    showMsg: true,
    param,
  })
}
// 切流规则-申请上下线
export async function applyEnable(param) {
  return request({
    url: 'decisionCutFlow/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 切流规则 -- 保存
export async function saveCutFlow(param) {
  return request({
    url: 'decisionCutFlow/save',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 获取切流规则详情-详情
export async function getCutFlowDetail(param) {
  return request({
    url: 'decisionCutFlow/detail',
    method: 'POST',
    param,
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
// 获取Cp点下所有场景  不包括被禁用的场景
export async function getAllScenesInCp(param) {
  return request({
    url: 'common/getAllScenesInCp',
    method: 'GET',
    param,
    showMsg: true,
  })
}