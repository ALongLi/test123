/*
 * @Author: binbinyu
 * @Date: 2026-03-19 17:00:13
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-03-19 17:28:34
 * @FilePath: \cloudweb\src\utils\navigationGuard.js
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * 导航拦截豁免工具
 *
 * 由 src/services/request.jsx 的响应拦截器自动调用：
 * 当非 GET 请求成功返回（code === '0'）时，自动标记下一次导航为安全导航，
 * layout 中的 useBlocker 检测到标记后直接放行，不弹出二次确认弹窗。
 *
 * 标记带有 300ms 自动超时重置，防止因页面未跳转导致的误放行。
 *
 * 特殊场景下也可手动调用：
 *   import { markSafeNavigation } from '@/utils/navigationGuard'
 *   markSafeNavigation()
 *   goto('/some/path')
 */

import { useNavigate } from 'react-router-dom'

let _safeNavigationPending = false
let _resetTimer = null

/**
 * 标记下一次导航为安全导航（不拦截）。
 * 300ms 内若未发生导航，标记自动失效。
 */
export const markSafeNavigation = () => {
  _safeNavigationPending = true
  clearTimeout(_resetTimer)
  _resetTimer = setTimeout(() => {
    _safeNavigationPending = false
  }, 3000)
}

/**
 * 消费一次安全导航标记，读取后立即重置（只放行一次）。
 * 由 layout 内部调用。
 */
export const consumeSafeNavigation = () => {
  if (_safeNavigationPending) {
    _safeNavigationPending = false
    clearTimeout(_resetTimer)
    return true
  }
  return false
}

/**
 * Hook：返回封装过的 navigate，调用时自动标记为安全导航。
 * 适用于需要显式控制的特殊场景。
 */
export const useSafeNavigate = () => {
  const navigate = useNavigate()
  return (to, options) => {
    markSafeNavigation()
    navigate(to, options)
  }
}
