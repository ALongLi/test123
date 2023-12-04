/**
 * 属性监控接口列表
 */
 import { get, post } from '@/config/request'


//列表接口
export function getList(param) {
  return post({
    url: 'monitor/attr-monitor/definition/list',
    param
  }) 
}
//更新状态，禁用
export function disabled(param) {
  return post({
    url: 'monitor/attr-monitor/definition/disable',
    param
  }) 
}
//更新状态，启用
export function enable(param) {
  return post({
    url: 'monitor/attr-monitor/definition/enable',
    param
  }) 
}
//删除业务监控
export function del(param) {
  return post({
    url: 'monitor/attr-monitor/definition/delete',
    param
  }) 
}


// 新增 保存
export function saveDefinition(param) {
  return post({
    url: 'monitor/attr-monitor/definition/save',
    param,
  })
}

// 获取详情
export function getDetail(param) {
  return get({
    url: 'monitor/attr-monitor/definition/detail',
    param
  }) 
}

// 根据CP点获取table表格的数据  （所有的属性值）
export function getAttrByEpNo(param) {
  return get({
    url: 'monitor/attr-monitor/definition/getAttrByEpNo',
    param
  }) 
}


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
