/**
 * 函数相关接口
 */
import { get, post, requestNSE } from '@/config/request'

//  获取表格列表
export function getRuleList(param) {
  return post({
    url: 'bw/rule/queryList',
    param,
  })
}
//更新状态
export function ruleEnable(param) {
  return post({
    url: 'bw/rule/enable',
    param,
  })
}

//获取规则详情
export function getDetail(param) {
  return post({
    url: `bw/rule/detail?ruleNo=${param.ruleNo}`,
  })
}
//历史规则
export function getHisDetail(param) {
  return post({
    url: `bw/rule/detail/view?hisId=${param.hisId}`,
  })
}
//新增规则
export function add(param) {
  return post({
    url: `bw/rule/add`,
    param
  })
}
//修改规则
export function edit(param) {
  return post({
    url: `bw/rule/edit`,
    param
  })
}

//修改规则
export function hisList(param) {
  return post({
    url: `bw/rule/hisList`,
    param
  })
}

//审核并启用
export function auditEnabled(param) {
  return post({
    url: `bw/rule/review?historyId=${param.historyId}`,
  })
}
//删除
export function del(param) {
  return post({
    url: `bw/rule/del?id=${param.id}`,
  })
}


