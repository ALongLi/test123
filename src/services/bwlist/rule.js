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
    showMsg: false,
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

//名单规则保存 saveRule
export function saveRule(param) {
  let opts = {
    url: 'rsk-bwlist/list-rule/save',
    showMsg: false,
    param,
  }
  return request(opts)
}

//编译 
export function ruleCompile(param) {
  let opts = {
    url: 'rsk-bwlist/list-rule/compile',
    showMsg: false,
    param,
  }
  return request(opts)
}

// 名单规则历史列表 queryHistoryList
export function queryHistoryList(param) {
  let opts = {
    url: 'rsk-bwlist/list-rule/history/list',
    showMsg: true,
    param,
  }
  return request(opts)
}
