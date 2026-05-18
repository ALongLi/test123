/*
 * @Author: binbinyu
 * @Date: 2025-07-17 17:13:27
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-04-07 14:31:45
 * @FilePath: \cloudweb\src\services\publish\enum.js
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
import { get, post } from '@/services/request'

//获取发布单状态
export function getReleaseStatus() {
    return get({
      url: 'common/ruleReleaseTarStatus',
    })
  }
  
 
  // 校验是否可以跳过旁路
  export function canSkipBypass(shoppingCartIds = []) {
  return post({
    url: 'configs/rule/release_order/canSkipBypass',
    param: {
      shoppingCartIds: shoppingCartIds || [],
    },
  })
}