/**
 * 函数相关接口
 */
import { get, post } from '@/config/request'

//  获取表格列表
export function getViewList(param) {
  return post({
    url: 'view/queryList',
    param,
  })
}
// 新增
export function add(param) {
  return post({
    url: 'view/add',
    param,
    showMsg: false,
  })
}

// 编辑
export function edit(param) {
  return post({
    url: 'view/edit',
    param,
    showMsg: false,
  })
}
// 编辑
export function opt(param) {
  return post({
    url: 'view/op',
    param,
    showMsg: false,
  })
}

// 删除
export function del(param) {
  return post({
    url: 'view/delete',
    param,
    showMsg: false,
  })
}
export function getDetail(param) {
  return get({
    url: 'view/detail',
    param,
  })
}

// 视图入参规则 AI 建议
export function viewParamAiSuggestion(param) {
  return post({
    url: 'view/viewParamAiSuggestion',
    param,
    showMsg: true,
  })
}

// 视图入参白名单审批
export function viewWhitelistApproval(param) {
  return post({
    url: 'view/viewWhitelistApproval',
    param,
    showMsg: true,
  })
}

//视图数据类型枚举
export async function viewDataType(param) {
  const result = await get({ url: 'common/viewDvParamDataType' })
  let map = {}
  if (result.code == '0') {
    result.body.forEach((item) => {
      item.key = item.value = item.code
      item.label = item.desc
      map[item.code] = item.desc
    })
  }
  return {
    list: result.body || [],
    map,
  }
}

//视图类型枚举
export async function viewDvScopeType(param) {
  const result = await get({ url: 'common/viewDvScopeType' })
  let map = {}
  if (result.code == '0') {
    result.body.forEach((item) => {
      item.key = item.value = item.code
      item.label = item.desc
      map[item.code] = item.desc
    })
  }
  return {
    list: result.body || [],
    map,
  }
}

//视图类型枚举
export async function viewDvType(param) {
  const result = await get({ url: 'common/viewDvType' })
  let map = {}
  if (result.code == '0') {
    result.body.forEach((item) => {
      item.key = item.value = item.code
      item.label = item.text = item.desc
      map[item.code] = item.desc
    })
  }
  return {
    list: result.body || [],
    map,
  }
}

// // 查看
// export function view(ruleNo, ruleVersion) {
//   return post({
//     url: `configs/featureFunction/detail/${ruleNo}/${ruleVersion}`,
//     param: {},
//   })
// }
