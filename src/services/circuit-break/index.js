import { requestNSE as request } from '@/config/request'
// 熔断策略配置-列表查询
export async function queryConfigList(param) {
  let res = await request({
    url: 'circuit-breaker/nse/circuit-break/queryList',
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

// 获取Cp点下所有场景
export async function getAllScenesInCp(param) {
  return request({
    url: 'common/getAllScenesInCp',
    method: 'GET',
    param,
    showMsg: true,
  })
}