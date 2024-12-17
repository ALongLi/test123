/**
 * 自定义决策相关接口
 */
import { get, post } from './request'
import { getUserImg } from '@/utils/member'
import { getAuthDomainKey, platform, platformEnum } from '@/utils'
import { getCookie, setCookie } from '@ctrip/nfes-util'
import { getTenantUserInfo } from './common'

//  获取表格列表
export function getPageList(data) {
  return post({
    url: 'user/list',
    data,
  })
}

//  获取表格列表
export function getAllUserOption() {
  return get({
    url: `user/getAllUserOption`,
  })
}

//  获取用户信息
export async function getUserInfo(rsk_tenant_token) {
  let userInfo = {}
  let currentDomain = {}
  if (!rsk_tenant_token) {
    const { body, code } = await getTenantUserInfo()
    if (code === '0') {
      userInfo = body
      userInfo.userImg = getUserImg(userInfo.employeeNo)
      userInfo.roles = body.permissions.map(({ code }) => code) || []
      const { administrator, roles } = userInfo
     
      if (administrator) roles.push('administrator','notBlankUser')
    }
    return userInfo
  } else {

    const authDomainKey = getAuthDomainKey() //取风险域的key名
    currentDomain = getCookie(authDomainKey)
    if (currentDomain) {
      currentDomain = JSON.parse(decodeURIComponent(currentDomain))
    } else {
      currentDomain = { code: '', title: '' }
    }
    const userdata = await get({
      url: 'user/info',
    })
    if (userdata.code == '0') {
      let isCheckDomain = false
      userInfo = userdata.body
      //取用户头像
      userInfo.userImg = getUserImg(userInfo.employeeNo)
      userInfo?.authDomainTree?.forEach((item) => {
        item.children?.forEach((childrenItem) => {
          if (childrenItem.code == currentDomain.code) {
            //检查下cookie中的值是否在风险域列表中
            isCheckDomain = true
            currentDomain.title = childrenItem.title
          }
        })
      })
      if (userInfo.authDomainTree.length == 0) {
        //用户没配分风险域
        userInfo.currentDomain = { code: '', title: '' }
      } else if (userInfo.authDomainTree.length > 0 && isCheckDomain) {
        //用户有风险域，且cookie中的值在列表中，用cookie中的值
        userInfo.currentDomain = currentDomain
      } else {
        //用户有风险域，但cookie中的值不在列表中，用数组中第一条
        userInfo.currentDomain = {
          code: userInfo.authDomainTree[0].children[0].code,
          title: userInfo.authDomainTree[0].children[0].title,
        }
      }

      setCookie(
        authDomainKey,
        JSON.stringify(userInfo.currentDomain),
        new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 7),
        '/',
        ''
      )
      let { administrator, roles } = userInfo
      if (window.tenantAndDomain.rsk_tenant_id != 'finance') {
        roles = roles.filter((item) => /^(M|B|P)[0-9]+/.test(item))
      }
      roles.push('notBlankUser')
      if (administrator) roles.push('administrator')
      userInfo.roles = roles
      return userInfo
    }
  }
}

export function ssoUser(data) {
  return get({
    url: 'http://test.xy.qa.nt.ctripcorp.com:8080/userInfo',
    data,
  })
}

export function getCheckInfo(userId) {
  return get({
    url: 'user/checkBox',
    params: { userId },
  })
}

// 编辑
export function save(data) {
  return post({
    url: 'user/save',
    data,
    showMsg: 'notification',
  })
}

// 更新数据
export function update(data) {
  return post({
    url: 'user/update',
    data,
    showMsg: 'notification',
  })
}

// 删除
export function del(userId) {
  return get({
    url: `user/delete/${userId}`,
    data: {},
  })
}
// 重置密码
export function resetPassword(userId) {
  return post({
    url: `user/resetPassword`,
    data: { userId },
  })
}
// 获取个人信息
export function profile() {
  return post({
    url: 'user/profile',
    data: {},
  })
}

// 更新个人数据
export function updateProfile(data) {
  return post({
    url: 'user/updateProfile',
    data,
    showMsg: 'notification',
  })
}

// 更新个人密码
export function modifyPassword(data) {
  return post({
    url: 'user/modifyPassword',
    data,
    showMsg: 'notification',
  })
}
//获取用户操作日志
export function getUserOperLog(data) {
  return post({
    url: 'authOperationLog/queryPageList',
    data,
    showMsg: 'notification',
  })
}
