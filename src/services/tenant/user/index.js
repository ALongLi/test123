import { get, post } from '@/services/request'

//  获取列表数据
export function getPageList(data) {
  return post({
    url: 'tenant/list',
    data,
  })
}

// 新增保存
export function saveTenant(data) {
  return post({
    url: 'tenant/save',
    data,
    showMsg: true,
  })
}

// 删除
export function delTenant(code) {
  return get({
    url: `tenant/delete`,
    params: {
      code,
    },
    shoMsg: true,
    data: {},
  })
}

// 详情
export function tenantDetail(code) {
  return get({
    url: `tenant/detail`,
    params: {
      code,
    },
    data: {},
  })
}

// 启用
export function enableTenant(data) {
  return post({
    url: `tenant/enable`,
    data,
    showMsg: true,
  })
}

// 新增保存
export function saveTenantConfig(data) {
  return post({
    url: 'tenant/saveTenantConfig',
    data,
    showMsg: true,
  })
}

// 详情
export function detailTenantConfig(tenantCode) {
  return get({
    url: `tenant/detailTenantConfig`,
    params: {
      tenantCode,
    },
    data: {},
  })
}

// 租户权限初始化
export function tenantInit(params) {
  return get({
    url: `tenant-access/init`,
    params,
    urlType: 'tacWeb',
  })
}