/**
 * 函数相关接口
 */
import { get, post } from '@/config/request'
import { isTeant, platform as siteType, platformEnum } from '@/utils'

//  获取表格列表
export function getByPassDiff(releaseTarNo, platform, tenantId) {
  let url =
    platformEnum.SC == siteType
      ? `byPass/nseReport/getByPassDiff/${platform}/${releaseTarNo}`
      : `bypass_monitor/byPass/nseReport/getByPassDiff/${platform}/${releaseTarNo}`

  if (isTeant) {
    url = url + '/' + tenantId
  }
  return post({
    url: url,
    param: {},
  })
}

/**
 * @description 抽样检验
 * @param {*} param
 * @returns
 */
export function byPassSample(param) {
  const url =
    platformEnum.SC == siteType
      ? 'byPass/nseReport/nseByPassSample'
      : 'bypass_monitor/byPass/nseReport/nseByPassSample'
  return post({
    url: url,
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

//  旁路验证
export function diffGraph(sampleId) {
  return get({
    url: 'bypass_monitor/trace/graph/query',
    params: {
      sampleId,
    },
  })
}

//  旁路验证
export function byPassFeedBack(data) {
  return post({
    url: 'bypass_monitor/configs/bypass/report/feedback',
    data,
  })
}

//  旁路验证
export function getNodeVersionCompare(data) {
  return post({
    url: 'configs/diff/nodeVersionCompare',
    data,
  })
}
