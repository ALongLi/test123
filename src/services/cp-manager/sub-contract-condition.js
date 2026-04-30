/**
 * CP管理 子契约条件相关数据接口
 */
import { requestNSE as request } from '@/config/request'

// 条件列表分页查询
export async function queryPageList(param) {
  let res = await request({
    url: 'subContractCondition/page',
    method: 'POST',
    param,
    showMsg: 'notification',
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

// 条件详情查询
export async function getDetail(param) {
  return request({
    url: 'subContractCondition/detail',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 保存条件
export async function save(param) {
  return request({
    url: 'subContractCondition/save',
    method: 'POST',
    param,
    showMsg: 'notification',
    loading: true,
  })
}

// 删除条件
export async function deleteById(param) {
  return request({
    url: 'subContractCondition/delete',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}

// 上下线操作
export async function applyEnable(param) {
  return request({
    url: 'subContractCondition/enable',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}

// 查询可选子契约列表（仅草稿启用状态）
export async function querySubContractOptions(param) {
  return request({
    url: 'subContractCondition/querySubContractOptions',
    method: 'GET',
    param,
    showMsg: true,
  })
}

// 测试路由条件（输入报文，返回命中路径）
export async function testCondition(param) {
  return request({
    url: 'subContractCondition/test',
    method: 'POST',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
