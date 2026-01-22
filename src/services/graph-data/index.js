/*
 * @Author: binbinyu
 * @Date: 2026-01-08 17:35:59
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-01-22 11:51:57
 * @FilePath: \cloudweb\src\services\graph-data\index.js
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * 图数据服务相关接口
 */
import { get, post } from '@/config/request'

// 查询图数据提列表
export function queryData(param) {
  return post({
    url: 'graphAdmin/data/query',
    param,
  })
}
//  获取所有运算符
export function getAllOperators() {
  return get({
    url: `events/allOperators`,
  })
}
//  获取类型运算符
export function getOperatorsGroupByDataType() {
  return get({
    url: `events/dataTypeOperatorsMapping`,
  })
}
// 查询此类型此值的点，关联的根节点列表
export function queryRootNodes(param) {
  return post({
    url: 'graphAdmin/data/query/root-nodes',
    param,
  })
}

// 标记样本节点
export function markSample(param) {
  return post({
    url: 'graphAdmin/data/mark/sample',
    param,
  })
}

// 人工录入图数据
export function importData(param) {
  return post({
    url: 'graphAdmin/data/import',
    param,
  })
}

// Excel批量录入图数据
export function importExcel(param) {
  return post({
    url: 'graphAdmin/data/import/excel',
    param,
  })
}

// 批量录入图数据
export function importBatch(param) {
  return post({
    url: 'graphAdmin/data/import/batch',
    param,
  })
}

// 删除根节点及其下所有叶子节点
export function deleteRoot(param) {
  return post({
    url: 'graphAdmin/data/delete/root',
    param,
  })
}

// 删除叶子节点及其关联关系
export function deleteLeaf(param) {
  return post({
    url: 'graphAdmin/data/delete/leaf',
    param,
  })
}

// 查询此根节点下，所有叶子节点的个数
export function queryLeafCount(param) {
  return get({
    url: 'graphAdmin/data/query/leaf-count',
    param,
  })
}

// 查询此根节点下，各类型叶子节点及对应个数及详情
export function queryLeafCountByType(param) {
  return get({
    url: 'graphAdmin/data/query/leaf-count-by-type',
    param,
  })
}

// 查询此configId下，所有标签数据
export function queryLabelData(param) {
  return get({
    url: 'graphAdmin/data/query/label-data',
    param,
  })
}

// 下载模板
export function exportTemplate(param) {
  return get({
    url: 'graphAdmin/data/export',
    param,
  })
}

// 查询图数据详情
export function getGraphDataDetail(data) {
  return post({
    url: 'graphAdmin/data/detail',
    data,
  })
}


