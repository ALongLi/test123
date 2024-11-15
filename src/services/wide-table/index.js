/*
 * @Author: binbinyu
 * @Date: 2024-11-08 15:01:22
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-11-15 14:30:57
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

//  实时宽表配置保存
export function save(param) {
  return post({
    url: 'widetablelist/save',
    param,
    showMsg: 'notification',

  })
}
// 查询实时宽表配置详情
export function detail(param) {
  return get({
    url: `widetablelist/detail`,
    param,
    showMsg: 'notification',
  })
}

//  删除实时宽表配置

export function del(decisionNames) {
  return post({
    url: 'widetablelist/delete',
    showMsg: 'notification',
    param: {
      decisionNames,
    },
  })
}
//  实时宽表数启用停用
export function enable(param) {
  return post({
    url: 'widetablelist/enable',
    param,
    showMsg: 'notification',
  })
}


//  查询实时宽表数据
export function queryData(param) {
  return post({
    url: 'widetablelist/detail',
    showMsg: 'notification',
    param,


  })
}

//  实时宽表数据保存
export function saveData(param) {
  return post({
    url: 'widetablelist/save',
    param,
    showMsg: 'notification',
  })
}





// 下载实时宽表导入模板
export async function importDetails(param) {
  return requestNSEBlob({
    url: `decisionTable/data/template`,
    method: 'GET',
    param,
   showMsg: 'notification',
  })
}

// 下载实时宽表导入模板
export function exportExcel(param) {
  return requestNSEBlob({
    url: `decisionTable/data/export`,
    method: 'GET',
    param,
   showMsg: 'notification',
  })
}

