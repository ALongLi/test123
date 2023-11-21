/**
 * 属性监控接口列表
 */
 import { get, post } from '@/config/request'

 //  获取表格列表
 export async function getMonitorEnums() {
   const result=await get({
     url: 'attr-monitor/common/getAllBizMonitorEnums',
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
export function saveDefinition(param) {
  return post({
    url: 'attr-monitor/definition/save',
    param,
  })
}
//列表接口
export function getList(param) {
  return post({
    url: 'attr-monitor/definition/list',
    param
  }) 
}
//更新状态，禁用
export function disabled(param) {
  return post({
    url: 'attr-monitor/definition/disable',
    param
  }) 
}
//更新状态，启用
export function enable(param) {
  return post({
    url: 'attr-monitor/definition/enable',
    param
  }) 
}
//删除业务监控
export function del(param) {
  return post({
    url: 'attr-monitor/definition/delete',
    param
  }) 
}
//删除业务监控
export function add(param) {
  return post({
    url: 'attr-monitor/dashboard/addToMyDashboard',
    param
  }) 
}
export function getMyDashboards() {
  return get({
    url: 'attr-monitor/dashboard/getMyDashboards',
  }) 
}
export function getDetail(param) {
  return get({
    url: 'attr-monitor/definition/detail',
    param
  }) 
}