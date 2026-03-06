/**
 * dataproxy 相关接口
 * Proxy Config API 服务配置接口
 */
import { get, post } from '@/config/request'
import service from '@/services/request'

// 保存服务配置 (新建/编辑)
export function saveConfig(data) {
  return post({
    url: 'config/save',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 发布代理配置
export function publishConfig(data) {
  return post({
    url: 'config/publish',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 代理服务配置列表
export function configList(data) {
  return post({
    url: 'config/list',
    data,
    urlType: 'dataproxy',
  })
}

// 代理配置历史列表
export function configHistoryList(data) {
  return post({
    url: 'config/history/list',
    data,
    urlType: 'dataproxy',
  })
}

// 启用/禁用代理配置
export function enableConfig(data) {
  return post({
    url: 'config/enable',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 批量删除代理配置
export function batchDeleteConfig(data) {
  return post({
    url: 'config/delete/batch',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 获得编号列表
export function getConfigIds(param) {
  return get({
    url: 'config/getConfigIds',
    param,
    urlType: 'dataproxy',
  })
}

// 获取代理配置
export function getConfig(configId) {
  return get({
    url: `config/get/${configId}`,
    urlType: 'dataproxy',
  })
}

// 获取代理配置的历史版本
export function getConfigHistory(configId, version) {
  return get({
    url: `config/get/${configId}/${version}`,
    urlType: 'dataproxy',
  })
}

// 删除服务配置
export function deleteConfig(configId) {
  return service({
    method: 'DELETE',
    url: `config/delete/${configId}`,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}
