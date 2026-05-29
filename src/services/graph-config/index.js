/*
 * @Author: binbinyu
 * @Date: 2026-01-08 17:35:59
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-04-13 14:05:34
 * @FilePath: \cloudweb\src\services\graph-config\index.js
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * 图配置服务相关接口
 */
import { get, post } from '@/config/request'

const URL_TYPE = 'seagod'

// 图配置服务列表
export function getList(param) {
  return post({
    url: 'graphAdmin/config/list',
    param,
  })
}

//  获取所有运算符
export function getAllOperators() {
  return get({
    url: `events/allOperators`,
    urlType: URL_TYPE,
  })
}
//  获取类型运算符
export function getOperatorsGroupByDataType() {
  return get({
    url: `events/dataTypeOperatorsMapping`,
    urlType: URL_TYPE,
  })
}
// 图配置服务保存
export function saveConfig(param) {
  return post({
    url: 'graphAdmin/config/save',
    param,
    showMsg: false,
    loading: true,
  })
}
// 发布图配置
export function publishConfig(param) {
  return post({
    url: 'graphAdmin/config/publish',
    param,
  })
}
// 图配置历史列表
export function historyList(param) {
  return post({
    url: 'graphAdmin/config/history/list',
    param,
  })
}
// 图配置服务启用/禁用
export function enableConfig(param) {
  return post({
    url: 'graphAdmin/config/enable',
    param,
  })
}

// 图配置服务批量删除
export function batchDeleteConfig(param) {
  return post({
    url: 'graphAdmin/config/delete/batch',
    param,
  })
}
// 图配置 单个删除
export function deleteConfigById(param) {
  return get({
    url: `graphAdmin/config/delete`,
    param,
  })
}

// 获取图配置
export function getConfigById(configId) {
  return get({
    url: `graphAdmin/config/get/${configId}`,
    showMsg: true,
  })
}

// 获取图配置历史
export function getConfigHistoryById(configId, version) {
  return get({
    url: `graphAdmin/config/get/${configId}/${version}`,
    showMsg: true,
  })
}

// 获取介质列表
export function getVertices(param) {
  return get({
    url: 'graphAdmin/config/getVertices',
    param,
  })
}

// 获取所有编号列表
export function getAllConfigIds() {
  return get({
    url: 'graphAdmin/config/getConfigIds',
  })
}

// 获取所有标签列表根据configId
export function getAllTags(configId) {
  return get({
    url: 'graphAdmin/config/getTags?configId='+configId,
  })
}

// 获取图服务枚举
export function getGraphServiceEnum() {
  return get({
    url: 'graphAdmin/config/select-options',
  })
}


