/**
 * counter流量管理相关接口
 */
import { requestNSE as request } from '@/config/request'
// 流量管理counter-列表查询
export async function queryCounterList(param) {
  let res = await request({
    url: 'counter/list/query',
    method: 'POST',
    param,
    showMsg: true,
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
// 流量管理counter-删除
export async function deleteCounter(param) {
  return request({
    url: 'counter/delete',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 流量管理counter-申请上下线
export async function applyEnable(param) {
  return request({
    url: 'counter/op/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 流量管理counter-保存
export async function saveCounter(param) {
  return request({
    url: 'counter/detail/add',
    method: 'POST',
    param,
  })
}
// 流量管理counter-更新
export async function updateCounter(param) {
  return request({
    url: 'counter/detail/edit',
    method: 'POST',
    param,
  })
}
// 流量管理counter-详情
export async function getDetail(param) {
  return request({
    url: `counter/detail/query`,
    method: 'GET',
    showMsg: true,
    param,
  })
}

//流量管理counter-流量回溯
export async function backtracking(param) {
  return request({
    url: 'counter/detail/backtracking',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
//流量管理counter-取消流量回溯
export async function cancel(param) {
  return request({
    url: `counter/detail/backtracking/cancel`,
    method: 'POST',
    showMsg: 'notification',
    param,
  })
}
//流量管理counter-运算符下拉框获取
export async function getOperationList() {
  return request({
    url: `/operation`,
    method: 'GET',
    showMsg: true,
  })
}
//流量管理counter-发起流量验证
export async function valid(param) {
  return request({
    url: `counter/valid/add`,
    method: 'POST',
    showMsg: 'notification',
    param,
  })
}
//流量管理counter-流量验证历史列表
export async function getValidList(param) {
  return request({
    url: `counter/valid/list`,
    method: 'GET',
    showMsg: true,
    param,
  })
}
//流量管理counter-流量验证标记
export async function mark(param) {
  return request({
    url: `counter/valid/mark`,
    method: 'POST',
    showMsg: 'notification',
    param,
  })
}
//流量管理counter-跳过校验
export async function skip(param) {
  return request({
    url: `counter/valid/skip`,
    method: 'POST',
    showMsg: 'notification',
    param,
  })
}
//流量管理counter-查询线上流量
export async function queryDataFlow(param) {
  return request({
    url: `counter/invoke`,
    method: 'POST',
    showMsg: false,
    param,
  })
}
//流量管理counter-查询流量获取actionkey下拉框
export async function getActionKeyOptions(param) {
  return request({
    url: `counter/get/actionKeys`,
    method: 'GET',
    showMsg: true,
    param,
  })
}
//流量管理counter-验证时actionkey下拉框
export async function getVerifyActionKeyOptions(param) {
  return request({
    url: `counter/get/verify/actionKeys`,
    method: 'GET',
    showMsg: true,
    param,
  })
}
//流量管理counter-实时查询流量详情
export async function getInvokeDetail(param) {
  return request({
    url: `/counter/invoke/detail`,
    method: 'POST',
    showMsg: true,
    param,
  })
}

// 流量管理counter-保存
export async function dimensionsSort(param) {
  return request({
    url: '/counter/check/dimensionsSort',
    method: 'POST',
    param,
  })
}

// 流量管理counter- 获取流量验证统计多主体

export async function getDimensionsList(param) {
  return request({
    url: `counter/get/verify/dimensions`,
    method: 'GET',
    showMsg: true,
    param,
  })
}