/**
 * 引擎切流相关数据接口
 */
import { requestNSE as request } from '@/config/request'

// 列表查询
export async function queryPageList(param) {
  let res = await request({
    url: 'eventRouteConfig/queryPageList',
    method: 'POST',
    param,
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

// 详情
export async function getDetail(param) {
  return request({
    url: 'eventRouteConfig/detail',
    method: 'GET',
    param,
  })
}

// 保存信息
export async function save(param) {
  return request({
    url: 'eventRouteConfig/save',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 批量删除
export async function batchDelete(param) {
  return request({
    url: 'eventRouteConfig/batchDelete',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 批量申请上下线
export async function enable(param) {
  return request({
    url: 'eventRouteConfig/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 引擎切流-测试
export async function testEngineSwitch(param) {
  return request({
    url: 'eventRouteConfig/debugMatch',
    method: 'POST',
    param,
    showMsg: true,
  })
}