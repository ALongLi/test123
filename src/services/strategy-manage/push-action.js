/**
 * 策略平台-Action推送管理相关接口
 */
import { requestNSE as request } from '@/config/request'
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

// 推送Action-删除
export async function deleteActionPush(param) {
  return request({
    url: `pushAction/delete`,
    method: 'POST',
    showMsg: true,
    param,
  })
}
// 推送Action-申请上下线
export async function applyEnable(param) {
  return request({
    url: 'pushAction/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 推送Action-保存
export async function savePushAction(param) {
  return request({
    url: 'pushAction/save',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 推送Action-详情
export async function getPushActionDetail(param) {
  return request({
    url: 'pushAction/detail',
    method: 'GET',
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
