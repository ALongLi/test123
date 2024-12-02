/*
 * @Author: binbinyu
 * @Date: 2024-12-03 03:45:45
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-12-03 03:49:38
 * @FilePath: \cloudweb\src\services\backstop-rule\index.js
 * @Description: 
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * 后置路由相关相关接口
 */
import { requestNSE as request, post } from '@/config/request'

//  更新/创建
export function save(param) {
  return post({
    url: 'backstopRule/save',
    param,
    showMsg: 'notification',
  })
}

//删除
export function batchDelete(param) {
  return request({
    url: 'backstopRule/batchDelete',
    method: 'post',
    showMsg: 'notification',
    param,
  })
}

// 批量申请上下线
export function postRouteEnable(param) {
  return request({
    url: 'backstopRule/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}
// 详情
export function getDetail(param) {
  return request({
    url: 'backstopRule/detail',
    method: 'GET',
    showMsg: 'notification',
    param,
  })
}
//  列表
export function getList(param) {
  return post({
    url: 'backstopRule/queryPageList',
    param,
    showMsg: 'notification',
  })
}
