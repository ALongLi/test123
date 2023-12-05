/**
 * 字节码管理接口
 */
import { requestNSE as request } from '@/config/request'
//  字节码管理列表查询
export async function getByteCode(param) {
  let res = await request({
    url: 'scriptByteCode/list',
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

// 字节码管理-删除
export async function deleteByteCode(param) {
  return request({
    url: `scriptByteCode/delete`,
    method: 'POST',
    showMsg: true,
    param,
  })
}

// 字节码管理-详情
export async function getPushActionDetail(param) {
  return request({
    url: 'scriptByteCode/detail',
    method: 'GET',
    param,
    showMsg: true,
  })
}