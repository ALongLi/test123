/**
 * 聚合查询配置-offline4j 相关接口
 */
import { get, post } from '@/config/request'

const URL_TYPE = 'seagod'

export function getList(param) {
  return post({
    url: 'offlineAgg/list',
    param,
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

export function create(param) {
  return post({
    url: 'offlineAgg/save',
    param,
    urlType: URL_TYPE,
    showMsg: true,
  })
}

export function edit(param) {
  return post({
    url: 'offlineAgg/save',
    param,
    urlType: URL_TYPE,
    showMsg: true,
  })
}

export function getFieldsByEventPoint(eventPoint) {
  return get({
    url: 'offlineAgg/getPolicy',
    param: {
      eventPoint,
    },
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

export function view(id) {
  return get({
    url: 'offlineAgg/detail',
    param: {
      id,
    },
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

export function del(configId) {
  return post({
    url: `offlineAgg/delete/${configId}`,
    param: {},
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

export function enableConfig(configId) {
  return post({
    url: 'offlineAgg/enableConfig/',
    param: {
      configId,
      enableFlag: true,
    },
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

export function disableConfig(configId) {
  return post({
    url: 'offlineAgg/enableConfig/',
    param: {
      configId,
      enableFlag: false,
    },
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

export function getKeyWords(param) {
  return get({
    url: 'offlineAgg/getKeyWords',
    param,
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

export function getEnabledProcess(param) {
  return get({
    url: 'offlineAgg/enabledProcess',
    param,
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

export function aggQuery(param) {
  return post({
    url: 'offlineAgg/aggQuery',
    param,
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}
