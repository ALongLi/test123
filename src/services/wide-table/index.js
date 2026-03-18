/*
 * @Author: binbinyu
 * @Date: 2024-11-08 15:01:22
 * @LastEditors: binbinyu
 * @LastEditTime: 2024-12-04 17:48:04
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

export function del(names) {
  return post({
    url: 'widetablelist/delete',
    showMsg: 'notification',
    param: {
      names,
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

//  查询实时宽表数据详情
export function queryData(param) {
  return post({
    url: 'widetabledata/query',
    showMsg: 'notification',
    param,


  })
}

//  实时宽表数据保存
export function saveData(param) {
  return post({
    url: 'widetabledata/save',
    param,
    showMsg: false,
  })
}
//  实时宽表数据删除
export function deleteData(param) {
  return post({
    url: 'widetabledata/delete',
    param,
    showMsg: 'notification',
  })
}
// 新版日志查询 widetabledata/dataLog
export async function queryWideTableLog(param) {
  return post({
    url: 'widetabledata/dataLog',
    param,
    showMsg: 'notification',
  })
}




// 下载宽表导入模板
export async function downLoadTmpl(param) {
  return requestNSEBlob({
    url: `widetabledata/downloadTmpl`,
    method: 'GET',
    param,
   showMsg: 'notification',
  })
}

// 批量导入 失败详情下载
export async function importDetails(param) {
  return requestNSEBlob({
    url: `widetabledata/import_detail`,
    method: 'GET',
    param,
   showMsg: 'notification',
  })
  
}

// 下载删除模板
export async function downLoadDeleteTmpl(param) {
  return requestNSEBlob({
    url: `widetabledata/downloadDelTmpl`,
    method: 'GET',
    param,
   showMsg: 'notification',
  })
}





