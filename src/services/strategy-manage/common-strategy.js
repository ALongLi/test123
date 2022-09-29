/**
 * 策略平台-快速规则相关接口
 */
import { requestNSE as request } from '@/config/request'
//  快速规则-列表
export async function getRuleCategoryList(param) {
  let res = await request({
    url: 'common/queryStrategyList',
    method: 'POST',
    param,
    showMsg: true,
  })
  if (res.code === '0') {
    return {
      //data: res.body?.data || [],
      data: res.body || [],
      success: true,
      total: res.body?.lenth || 0,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}
