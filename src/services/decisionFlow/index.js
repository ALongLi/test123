/**
 * 决策流相关接口
 */
import { get, post } from '@/config/request'

//  获取表格列表
export function getFlowPage(param) {
  return post({
    url: 'flow/page',
    param,
  })
}

// 新增、编辑用同一个接口
export function edit(param) {
  return post({
    url: 'flow/edit',
    param,
    showMsg: false,
  })
}
//详情
export function detail(param) {
  return post({
    url: 'flow/detail',
    param,
  })
}

// 删除
export function del(param) {
  return post({
    url: 'flow/del',
    param,
    showMsg: false,
  })
}
//操作
export function opt(param) {
  return post({
    url: 'flow/enable',
    param,
  })
}

//获取规则集列表
export function deepRuleList(param) {
  return get({
    url: 'deepRuleSet/queryEnableSetByDomain',
    param,
  })
}

//根据规则集ID获取规则列表
export function getRuleByDeepId(param) {
  return get({
    url: 'deepRuleSet/detail',
    param,
  })
}
//获取名单库
export async function getListNos(param) {
  const result = await get({
    url: 'action/getListNos',
    param,
  })
  let map = {}
  if (result.code == '0') {
    result.body.forEach((item) => {
      map[item.key] = `${item.key}(${item.value})`
    })
  }
  return {
    list: result.body || [],
    map,
  }
}

//根据名单库编号获取维度配置信息
export async function getListFields(param) {
  const result = await get({
    url: `action/getListFields/${param.listNo}`,
  })
  let map = {}
  if (result.code == '0') {
    result.body.forEach((item) => {
      map[item.fieldName] = item.fieldDesc
    })
  }
  return {
    list: result.body || [],
    map,
  }
}

//获取所有决策操作
export function getActions() {
  return get({
    url: 'action/getActions',
  })
}

// // 查看
// export function view(ruleNo, ruleVersion) {
//   return post({
//     url: `configs/featureFunction/detail/${ruleNo}/${ruleVersion}`,
//     param: {},
//   })
// }
