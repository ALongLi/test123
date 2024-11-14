/*
 * @Author: binbinyu
 * @Date: 2024-11-08 15:01:22
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-08 15:02:27
 * @FilePath: \cloudweb\src\services\wide-table\index.js
 * @Description: 
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * 函数相关接口
 */
import { get, post, requestNSEBlob } from '@/config/request'

//  获取表格列表

export function getList(param) {
  return post({
    url: 'widetablelist/list',
    param,
  })
}

//  决策表配置保存
export function save(param) {
  return post({
    url: 'decisionTable/save',
    param,
    showMsg: 'notification',

  })
}
// 查询决策表配置详情
export function detail(param) {
  return get({
    url: `decisionTable/detail`,
    param,
    showMsg: 'notification',
  })
}

//  删除决策表配置

export function del(decisionNames) {
  return post({
    url: 'decisionTable/delete',
    showMsg: 'notification',
    param: {
      decisionNames,
    },
  })
}

//  查询决策表数据
export function queryData(param) {
  return post({
    url: 'decisionTable/data/query',
    showMsg: 'notification',

    param,


  })
}

//  决策表数据保存
export function saveData(param) {
  return post({
    url: 'decisionTable/data/save',
    param,
    showMsg: 'notification',
  })
}

//  决策表数启用停用
export function enable(param) {
  return post({
    url: 'decisionTable/enable',
    param,
    showMsg: 'notification',
  })
}

// 下载决策表导入模板
export async function importDetails(param) {
  return requestNSEBlob({
    url: `decisionTable/data/template`,
    method: 'GET',
    param,
   showMsg: 'notification',
  })
}

// 下载决策表导入模板
export function exportExcel(param) {
  return requestNSEBlob({
    url: `decisionTable/data/export`,
    method: 'GET',
    param,
   showMsg: 'notification',
  })
}

