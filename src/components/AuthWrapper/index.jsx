import React from 'react'

import { useSelector } from 'react-redux'
//判断是否有页面按钮操作权限
export const isCanOption = (userRoles = [], pageRole) => {
  pageRole = pageRole || ''
  if (typeof pageRole === 'string') {
    return userRoles?.includes(pageRole) || false
  }
  return [...userRoles].some((role) => pageRole?.includes(role))
}

export default function AuthWrapper(props) {
  const { auth, children, workDomainAuth = true } = props
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  debugger
  return <>{workDomainAuth && isCanOption(roles, auth) ? children : null}</>
}
