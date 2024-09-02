import { get, post } from '@/services/request'

//获取当前用户可以绑定的租户列表
export function getTenantList() {
  return post({
    url: `user/tenant/list`,
    params: {},
  })
}

//获取当前用户可以绑定的租户列表
export function getTenantGenerate(params) {
  return post({
    url: `user/tenant/token-generate`,
    params,
  })
}
//当前用户可以绑定风险域
export function domainList(params, headers) {
  return post({
    url: `user/tenant/domain/list`,
    params,
    customHead: {
      ...headers,
    },
  })
}
//当前用户可以绑定风险域
export function domainGenerate(params,headers={}) {
  return post({
    url: `user/tenant/domain/token-generate`,
    params,
    customHead: {
      ...headers,
    },
  })
}
