/**
 * 自定义决策相关接口
 */
import { get, post } from '@/config/request'

//  获取表格列表
export async function getMonitorEnums() {
  const result = await get({
    url: 'monitor/biz-monitor/common/getAllBizMonitorEnums',
  })
  if (result.code == '0') {
    let ruleGroupMap = {}
    result.body.allRuleGroup?.forEach((item) => {
      ruleGroupMap[item.key] = item.label
    })
    result.body.ruleGroupMap = ruleGroupMap
    return result
  }
  return {}
}
export function saveDefinition(param) {
  return post({
    url: 'monitor/biz-monitor/definition/save',
    param,
  })
}
//列表接口
export function getList(param) {
  return post({
    url: 'monitor/biz-monitor/definition/list',
    param,
  })
}
//更新状态，禁用
export function disabled(param) {
  return post({
    url: 'monitor/biz-monitor/definition/disable',
    param,
  })
}
//更新状态，启用
export function enable(param) {
  return post({
    url: 'monitor/biz-monitor/definition/enable',
    param,
  })
}
//删除业务监控
export function del(param) {
  return post({
    url: 'monitor/biz-monitor/definition/delete',
    param,
  })
}
//删除业务监控
export function add(param) {
  return post({
    url: 'monitor/biz-monitor/dashboard/addToMyDashboard',
    param,
  })
}
export function getMyDashboards() {
  return get({
    url: 'monitor/biz-monitor/dashboard/getMyDashboards',
  })
}
export function getDetail(param) {
  return get({
    url: 'monitor/biz-monitor/definition/detail',
    param,
  })
}

export function queryFeiShuGroupList() {
  return post({
    url: 'feiShuGroupConfig/queryAll',
  })
}

// 新建飞书群聊
export function createFeiShuGroup(param) {
  return post({
    url: 'feiShuGroupConfig/save',
    param,
    showMsg: true,
  })
}
