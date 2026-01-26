/*
 * @Author: binbinyu
 * @Date: 2026-01-08 17:35:59
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-01-26 15:19:44
 * @FilePath: \cloudweb\src\services\graph-data\index.js
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * 图数据服务相关接口
 */
import { get, post,requestNSEBlob as requestBlob  } from '@/config/request'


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
export function exportTemplate(configId) {
  return requestBlob({
    url: `graphAdmin/data/export?configId=${configId}`,
    method: 'get',
    showMsg: true,
  })
}

// 查询图数据详情
export function getGraphDataDetail(data) {
  return post({
    url: 'graphAdmin/data/detail',
    data,
  })
}

// 删除节点
export function deleteNode(data) {
  return post({
    url: 'graphAdmin/data/delete/node',
    data,
  })
}

// 标记样本节点
export function markSample(data) {
  return post({
    url: 'graphAdmin/data/mark/sample',
    data,
  })
}
// 删除样本节点 取消标记
export function deleteSample(data) {
  return post({
    url: 'graphAdmin/data/delete/sample',
    data,
  })
}



