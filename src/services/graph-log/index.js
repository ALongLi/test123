/*
 * @Author: binbinyu
 * @Date: 2026-01-08 17:35:59
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-01-16 14:57:51
 * @FilePath: \cloudweb\src\services\graph-log\index.js
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * 图数据服务相关接口
 */
import { get, post } from '@/config/request'

// 查询图数据提列表
export function queryLog(param) {
  return post({
    url: 'graphAdmin/log/query',
    param,
  })
}
