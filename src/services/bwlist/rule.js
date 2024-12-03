import { getRequest, get, requestNSE as request, requestNSEBlob } from '@/config/request'
export function queryList(param) {
  return get({
    url: 'rsk-bwlist/list-rule/list',
    param,
  })
}

// 启用/禁用
export function batchEnable(param) {
  let opts = {
    url: 'rsk-bwlist/list-rule/enable',
    showMsg: true,
    param,
  }
  return request(opts)
}

//删除 deleteLsitRule
export function deleteListRule(param) {
  let opts = {
    url: `rsk-bwlist/list-rule/delete?id=${param}`,
    showMsg: true,
  }
  return request(opts)
}

//名单规则查看--不带历史版本的 
export function getViewDetail(param) {
  return get({
    url: 'rsk-bwlist/list-rule/rule/view',
    param,
  })
}

//名单规则查看--历史版本
export function getViewDetailByVersion(param) {
  return get({
    url: 'rsk-bwlist/list-rule/history/query',
    param,
  })
}

//历史版本审核并启用 auditAndEnable
export function auditAndEnable(param) {
  return get({
    url: 'rsk-bwlist/list-rule/auditAndEnable',
    param,
  })
}
