/*
 * @Author: binbinyu
 * @Date: 2026-03-11 10:11:26
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-03-17 17:46:44
 * @FilePath: \cloudweb\src\services\profile\data-source-manage.js
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
import { get, post } from '@/services/request'

/**
 * profile数据源管理接口
 */

export function getDataSourceList(param) {
  console.log('param',param)
  return get({
    url: 'datasource/list',
    param,
    urlType: 'profile'
  })
}

// 保存数据源配置
export function saveDataSourceConfig(param) {
  return post({
    url: 'datasource/save',
    param,
    urlType: 'profile'
  })
}

//查询数据源详情
export function getDataSourceDetail(param) {
  return get({
    url: 'datasource/detail',
    param,
    urlType: 'profile'
  })
}

// 启用禁用数据源
export function enableOrDisableDataSource(param) {
  return post({
    url: 'datasource/enable',
    param,
    urlType: 'profile'
  })
}