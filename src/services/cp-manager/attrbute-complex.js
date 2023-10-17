/**
 * CP管理 拼接属性管理相关数据接口
 */
import { requestNSE as request } from '@/config/request'
// 列表查询
export async function queryPageList(param) {
  let res = await request({
    url: 'complexAttribute/queryComplexAttributePageList',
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
// 保存
export async function save(param) {
  return request({
    url: 'complexAttribute/save',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 批量申请上下线
export async function applyEnable(param) {
  return request({
    url: 'complexAttribute/enable',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 详情
export async function getDetail(param) {
  return request({
    url: 'complexAttribute/detail',
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 删除
export async function deleteById(param) {
  return request({
    url: 'complexAttribute/batchDelete',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}

/**
 * 下线前的血缘检查
 */
export async function confirmDisable(param) {
  return request({
    url: 'complexAttribute/confirmDisable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
