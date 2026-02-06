/*
 * @Author: binbinyu
 * @Date: 2023-10-17 15:39:47
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-01-23 16:37:10
 * @FilePath: \cloudweb\src\services\strategy-manage\action.js
 * @Description: 
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * action相关接口
 */
import { requestNSE as request,get,post } from '@/config/request'
//  列表
export async function queryActionPageList(param) {
  let res = await request({
    url: 'action/page',
    method: 'POST',
    param,
    showMsg: true,
  })
  if (res.code === '0') {
    return {
      data: res.body?.data || [],
      success: true,
      total: res.body?.totalCount || 0,
    }
  }
  return {
    data: [],
    success: true,
    total: 0,
  }
}
// action-新增
export async function actionDefinition(param) {
  return request({
    url: `action/actionDefinition/${param?.actionName}`,
    method: 'POST',
    showMsg: 'notification',
  })
}
// action-编辑和新增
export async function editAction(param) {
  return request({
    url: 'action/edit',
    method: 'POST',
    param,
    showMsg: 'notification',
  })
}
// action-删除
export async function deleteById(param) {
  return request({
    url: `/action/del/${param.id}`,
    method: 'POST',
    showMsg: 'notification',
  })
}
// action-获取所有决策操作
export async function getActions() {
  return request({
    url: `/action/getActions`,
    method: 'GET',
    showMsg: true,
  })
}
//获取所有实时变量
export async function getAllVariable() {
  return get({
    url: `/common/getAllRealtimeVariables`,
    showMsg: true,
  })
}
//获取商户处置服务列数据
export async function getMerchantAction() {
  return get({
    url: `/common/getMerchantDisposalActionFields`,
    showMsg: true,
  })
}

// 获取模糊搜索 全部宽表名称和action
export async function getAllOnlineWideTables() {
  return get({
    url: `/common/getOnlineWideTables`,
    showMsg: true,
  })
}

// 获取精确搜索  
export async function getSingerWideTable() {
  return get({
    url: `/common/getOnlineWideTable`,
    showMsg: true,
  })
}

// 获取标签租户下所有宽表
export async function getRiskLabelOnlineWideTables() {
  return get({
    url: `/common/getRiskLabelOnlineWideTables`,
    showMsg: true,
  })
}
