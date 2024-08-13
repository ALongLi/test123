import { getFetchUrl } from '@/config/serviceUrl'
import md5 from 'js-md5'
import { getEnv } from './env'
import { platformEnum, platform } from '@/utils'

export function logOut() {
  // const logoutUrl =
  //   getFetchUrl('', 'http://test.xy.qa.nt.ctripcorp.com:8080/logout') + `?service=${location.href}`

  const logoutUrl = getFetchUrl('logout') + `?service=${location.href}`
  location.href = logoutUrl
}

export function getUserImg(accountId) {
  if (platformEnum.NSE == platform || platformEnum.TENANT == platform) {
    let val = md5('CTRIP888_' + accountId.toUpperCase())
    return `https://download2.ctrip.com/ChengguanjiaRes/avatar/${val}`
  } else {
    return '/img/default-user.jpg'
  }
}

export function getDefaultImg(event) {
  var img = event.currentTarget
  img.src = '/img/default-user.jpg'
  img.onerror = null
}

//判断是否有页面按钮操作权限
export function isCanOption(userRoles, pageRole) {
  const pagerole = pageRole?.length > 0 ? pageRole.join(',') : ''
  const roles = userRoles?.filter((item) => {
    return pagerole.indexOf(item) > -1
  })
  return roles?.length > 0
}
