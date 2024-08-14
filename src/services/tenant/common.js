import { get, post } from '@/services/request'

//  获取列表数据
export function getPageList(data) {
  return post({
    url: 'tenant/function/module/list',
    data,
  })
}

// 新增保存
export function saveFx(data) {
  return post({
    url: 'tenant/function/module//save',
    data,
  })
}

// 功能模块下拉框
export function getFcModuleEnum() {
  return get({
    url: `common/tenantFunctionModules`,
    params: {},
  })
}
