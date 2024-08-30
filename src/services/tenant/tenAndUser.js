import { get, post } from '@/services/request'

//获取当前用户可以绑定的租户列表
export function getTenantList() {
    return post({
      url: `user/tenant/list`,
      params: {},
    })
  }
  //获取当前用户可以绑定的租户列表
export function getTenantBind() {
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
  