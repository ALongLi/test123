/**
 * action相关接口
 */
import { requestNSE as request,get,post } from '@/config/request'
//  列表
export async function queryActionPageList(param) {
  let res = await request({
    url: 'action/page',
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
// action-新增
export async function actionDefinition(param) {
  return request({
    url: `action/actionDefinition/${param?.actionName}`,
    method: 'POST',
    showMsg: 'notification',
  })
}
// action-编辑和新增
export async function editAction(param) {
  return request({
    url: 'action/edit',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// action-删除
export async function deleteById(param) {
  return request({
    url: `/action/del/${param.id}`,
    method: 'POST',
    showMsg: 'notification',
  })
}
// action-获取所有决策操作
export async function getActions() {
  return request({
    url: `/action/getActions`,
    method: 'GET',
    showMsg: true,
  })
}
//获取所有实时变量
export async function getAllVariable() {
  return get({
    url: `/common/getAllRealtimeVariables`,
    showMsg: true,
  })
}
//获取商户处置服务列数据
export async function getMerchantAction() {
  return get({
    url: `/common/getMerchantDisposalActionFields`,
    showMsg: true,
  })
}
