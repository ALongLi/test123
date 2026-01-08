/*
 * @Author: binbinyu
 * @Date: 2026-01-08 17:35:59
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-01-08 20:20:58
 * @FilePath: \cloudweb\src\services\graph-config\index.js
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * 图配置服务相关接口
 */
import { get, post } from '@/config/request'

// 图配置服务列表
export function getList(param) {
  return post({
    url: 'graphAdmin/config/list',
    param,
  })
}

// 图配置服务详情
export function detail(param) {
  return get({
    url: 'graphConfig/detail',
    param,
    showMsg: true,
  })
}

// 图配置服务保存
export function save(param) {
  return post({
    url: 'graphConfig/save',
    param,
    showMsg: false,
    loading: true,
  })
}

// 图配置服务删除
export function del(param) {
  return post({
    url: 'graphConfig/delete',
    param,
  })
}

// 图配置服务启用/禁用
export function enable(param) {
  return post({
    url: 'graphConfig/enable',
    param,
  })
}
