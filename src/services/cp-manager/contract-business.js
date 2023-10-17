/**
 * CP管理 业务契约管理相关数据接口
 */
import { requestNSE as request, requestNSEBlob as requestBlob } from '@/config/request'
// 列表查询
export async function queryPageList(param) {
  let res = await request({
    url: 'riskContract/page',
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
    url: 'riskContract/save',
    method: 'POST',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
// 批量申请上下线
export async function applyEnable(param) {
  return request({
    url: 'riskContract/enable',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 详情
export async function getDetail(param) {
  return request({
    url: 'riskContract/detail',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 删除
export async function deleteById(param) {
  return request({
    url: 'riskContract/delete',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// 获取Cp点下所有属性取值脚本
export async function getAllValueScript(param) {
  return request({
    url: 'common/queryStandardAttributesByEpNo',
    method: 'GET',
    param,
    showMsg: true,
  })
}
// 批量导入下载导入明细
export async function importDetails(param) {
  return requestBlob({
    url: `feature/importDetails/${param?.fileId}`,
    method: 'get',
    showMsg: true,
  })
}
// 保存
export async function textImport(param) {
  return request({
    url: 'riskContract/textImport',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
