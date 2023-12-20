import { get, post,requestNSE } from '@/config/request'

//脚本检查规则 -- 获取应用范围选项
export async function getSelect(param) {
  return get({
    url: 'dynamicConfigScript/applyScopeSelect',
    param,
    showMsg: true,
  })
}

// 脚本检查配置 -修改配置
export async function updateConfig(param) {
  let res = await requestNSE({
    url: 'dynamicConfigScript/update',
    method: 'POST',
    showMsg: true,
    param
  })
  return res
}

// 脚本检查配置 -新增配置
export async function addConfig(param) {
  let res = await requestNSE({
    url: 'dynamicConfigScript/save',
    method: 'POST',
    showMsg: true,
    param
  })
  return res
}

// 脚本检查配置 - 分页查询列表
export async function getConfigList(param) {
  let res = await requestNSE({
    url: 'dynamicConfigScript/list',
    method: 'POST',
    param,
    showMsg: true,
  })
  res.body.data.map((item) => item.enable = item.enable == true ? '启用' : '禁用')
  if (res.code === '0') {
    return {
      data: res.body?.data || [],
      success: true,
      total: res.body?.totalCount || 0,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}

//脚本检查配置 - 批量启用禁用
export async function enableByRuleNo(param) {
  let res = await requestNSE({
    url: 'dynamicConfigScript/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
  return res
}

// 脚本配置规则 --删除
export async function deleteByRuleNo(param) {
  let res = await requestNSE({
    url: 'dynamicConfigScript/delete',
    method: 'POST',
    param,
    showMsg: true,
  })
  return res
}

// 脚本检查配置 - 详情
export async function getConfigDetail(param) {
  return get({
    url: 'dynamicConfigScript/detail',
    param,
    showMsg: true,
  })
}

//脚本配置日志 - 分页查询
export async function getLogList(param) {
  let res = await requestNSE({
    url: 'dynamicConfigScriptLog/list',
    method: 'POST',
    param,
    showMsg: true,
  })
  if (res.code === '0') {
    return {
      data: res.body?.data || [],
      success: true,
      total: res.body?.totalCount || 0,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}
//脚本配置日志 - 详情
export async function getConfigLogDetail(param) {
  return get({
    url: 'dynamicConfigScriptLog/detail',
    param,
    showMsg: true,
  })
}