import { get, post } from '@/services/request'
import { getAuthDomainKey } from '@/utils'
import { getCookie, setCookie } from '@ctrip/nfes-util'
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
export function domainGenerate(params, headers = {}) {
  return post({
    url: `user/tenant/domain/token-generate`,
    params,
    customHead: {
      ...headers,
    },
  })
}

export async function getTenantAndDomain() {
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  let map = { tenantList: [] }
  const result = await getTenantList()
  if (result.code == '0' && result.body.length > 0) {
    // result.body = []
    map['tenantList'] = result.body
    const lastTent = map['tenantList'].filter((item) => {
      return item.lastLoginTenant == true
    })
    const tent = lastTent.length > 0 ? lastTent[0] : result.body[0] //上次切换过租户则依然用上次的，否则取数组中第一个
    const tenToken = await getTenantGenerate({ tenantId: tent.tenantId })
    //取风险域列表
    const domainlist = await domainList(
      {},
      { rsk_tenant_token: tenToken.body, rsk_tenant_id: tent.tenantId }
    )

    let domain, domainToken
    if (domainlist.body) {
      const authDomain = getCookie(authDomainKey)
      const workDomain = authDomain && JSON.parse(decodeURIComponent(authDomain)).code
      const lastDomain = domainlist.body.filter((item) => {
        return item.domainId == workDomain
      })
      domain = lastDomain.length > 0 ? lastDomain[0] : domainlist.body[0]
      domainToken = await domainGenerate(
        { domainId: domain.domainId },
        { rsk_tenant_token: tenToken.body, rsk_tenant_id: tent.tenantId }
      )
    }

    window.tenantAndDomain = {
      rsk_tenant_token: tenToken.body,
      rsk_tenant_id: tent.tenantId,
      rsk_domain_token: domainToken?.body,
      rsk_domain_id: domain?.domainId,
      rsk_tenant_name: tent.tenantName,
      rsk_domain_name: domain?.domainName,
      tenantList: result.body,
      domainList: domainlist?.body,
    }
    window.cusReqHeads = {
      rsk_tenant_token: tenToken.body,
      rsk_tenant_id: tent.tenantId,
      rsk_domain_token: domainToken?.body,
      rsk_domain_id: domain?.domainId,
    }
    //把默认选中的风险域再塞到cookie中
    setCookie(
      authDomainKey,
      JSON.stringify({ code: domain?.domainId, title: domain?.domainName }),
      new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 7),
      '/',
      ''
    )
    return {
      rsk_tenant_token: tenToken.body,
      rsk_tenant_id: tent.tenantId,
      rsk_tenant_name: tent.tenantName,
      rsk_domain_token: domainToken?.body,
      rsk_domain_id: domain?.domainId,
      rsk_domain_name: domain?.domainName,
      tenantList: result.body,
      domainList: domainlist?.body,
    }
  } else {
    // 没有租户权限，是个白户
    const blankTenantAndDomain = {
      rsk_tenant_token: '',
      rsk_tenant_id: '',
      rsk_domain_token: '',
      rsk_domain_id: '',
      domainList: [],
      tenantList: [],
      currentDomain: '',
    }
    window.tenantAndDomain = blankTenantAndDomain
    window.cusReqHeads = {
      rsk_tenant_token: '',
      rsk_tenant_id: '',
      rsk_domain_token: '',
      rsk_domain_id: '',
    }
    return blankTenantAndDomain
  }
}
