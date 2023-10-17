/**
 * 函数相关接口
 */
import { post } from '@/config/request'

//  获取表格列表
export function getByPassDiff(releaseTarNo,platform) {
  return post({
    url: `bypass_monitor/byPass/nseReport/getByPassDiff/${platform}/${releaseTarNo}`,
    param: {},
  })
}

/**
 * @description 抽样检验
 * @param {*} param
 * @returns
 */
export function byPassSample(param) {
  return post({
    url: 'bypass_monitor/byPass/nseReport/nseByPassSample',
    param,
  })
}

//  旁路验证
export function riskVerify(data) {
  return post({
    url: 'event/riskVerify',
    data,
  })
}
