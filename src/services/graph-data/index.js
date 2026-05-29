/*
 * @Author: binbinyu
 * @Date: 2026-01-08 17:35:59
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-02-10 17:14:51
 * @FilePath: \cloudweb\src\services\graph-data\index.js
 * @Description: 
 * Copyright (c) 2026 by ${git_name_email}, All Rights Reserved. 
 */
/**
 * 图数据服务相关接口
 */
import { get, post,requestNSEBlob as requestBlob  } from '@/config/request'

const URL_TYPE = 'seagod'


// 查询图数据列表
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

// 查询此configId下，所有标签数据
// 根据configId查询标签数据
export function queryLabelData(configId) {
  return get({
    url: 'graphAdmin/config/getTags?configId='+configId,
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


// 查询图数据详情
export function getGraphDataDetail(data) {
  return post({
    url: 'graphAdmin/data/detail',
    data,
  })
}

  // 删除节点（删除本节点及其关联节点）
  export function deleteNode(data) {
    return post({
      url: 'graphAdmin/data/delete/node',
      data,
    })
  }
// 删除节点（删除本节点及其关联节点）
export function deleteNodeSingle(data) {
  return post({
    url: 'graphAdmin/data/delete/single',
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



