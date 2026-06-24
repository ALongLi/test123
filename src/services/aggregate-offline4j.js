/**
 * 聚合查询配置-offline4j 相关接口（seagod / offlineAgg/*）
 *
 * ========== REVIEW：本次改动（offlineAgg 启停）==========
 * 背景：enableConfig 与 Swagger 不一致，列表启用/禁用可能失败。
 *
 * 1. POST offlineAgg/enableConfig
 *    - 原：body 传 configId + enableFlag，路径带尾斜杠
 *    - 现：query 传 id、updateUser、enableFlag（Swagger 三项必填）
 *    - toggleEnableConfig 统一封装；enableConfig / disableConfig 为语义别名
 *
 * 涉及：列表页 event-polymers-offline4j/index.jsx 传入 id + Redux updateUser
 * 未改：save / list / detail / getPolicy（save 字段对齐见详情页 REVIEW）
 * =====================================================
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

export function toggleEnableConfig({ id, updateUser, enableFlag }) {
  return post({
    url: 'offlineAgg/enableConfig',
    params: {
      id,
      updateUser,
      enableFlag,
    },
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

export function enableConfig({ id, updateUser }) {
  return toggleEnableConfig({ id, updateUser, enableFlag: true })
}

export function disableConfig({ id, updateUser }) {
  return toggleEnableConfig({ id, updateUser, enableFlag: false })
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
