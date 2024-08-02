/**
 * 自定义决策相关接口
 */
 import { get, post } from '@/config/request'

 //  获取表格列表
 export async function getMonitorEnums() {
   const result=await get({
     url: 'monitor/biz-monitor/common/getAllBizMonitorEnums',
   })
   if (result.code == '0') {
     let ruleGroupMap={}
     result.body.allRuleGroup.forEach((item) => {
        ruleGroupMap[item.key]=item.label
     })
     result.body.ruleGroupMap = ruleGroupMap
     return result
   }
   return {}
}
// 通用监控 保存
export function saveDefinition(param) {
  return post({
    url: 'monitor/generic-monitor/definition/save',
    param,
  })
}
//列表接口  通用监控
export function getList(param) {
  return post({
    url: 'monitor/generic-monitor/definition/list',
    param
  }) 
}
//更新状态，禁用
export function disabled(param) {
  return post({
    url: 'monitor/generic-monitor/definition/disable',
    param
  }) 
}
//更新状态，启用
export function enable(param) {
  return post({
    url: 'monitor/generic-monitor/definition/enable',
    param
  }) 
}
//删除业务监控
export function del(param) {
  return post({
    url: 'monitor/generic-monitor/definition/delete',
    param
  }) 
}
// 添加到仪表盘
export function add(param) {
  return post({
    url: 'monitor/biz-monitor/dashboard/addToMyDashboard',
    param
  }) 
}
export function getMyDashboards() {
  return get({
    url: 'monitor/biz-monitor/dashboard/getMyDashboards',
  }) 
}

// 通用监控  详情页
export function getDetail(param) {
  return get({
    url: 'monitor/generic-monitor/definition/detail',
    param
  }) 
}