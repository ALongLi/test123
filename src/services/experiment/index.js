/**
 * 实验平台相关接口
 */
import { requestNSE as request } from '@/config/request'
import { get } from '@/services/request'

export async function getExperimentTypeList() {
  const res = await request({
    url: 'common/expHistoryType',
    method: 'GET',
    showMsg: true,
  })
  if (res.code === '0') {
    return res.body || []
  }
  return []
}

/** 关联实验编号筛选项：风险域下生产启用的实验配置 */
export async function getOnlineEnableExperimentList(param = {}) {
  return request({
    url: 'experimentConfig/onlineEnableList',
    method: 'GET',
    param,
  })
}
export async function getOnlineEnableExperimentOptions() {
  const res = await getOnlineEnableExperimentList()
  const list = Array.isArray(res?.body) ? res.body : res?.body?.data || []
  return list
    .filter((item) => item?.code)
    .map((item) => ({
      label: item.name || item.code,
      value: item.code,
    }))
}

export async function getExperimentList(param) {
  let res = await request({
    url: 'experimentConfig/page',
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

export async function batchDeleteExperiment(param) {
  return request({
    url: 'experimentConfig/delete',
    method: 'POST',
    showMsg: true,
    param: {
      nos: param.experimentNos,
    },
  })
}

export async function applyExperimentEnable(param) {
  return request({
    url: 'experimentConfig/enable',
    method: 'POST',
    param,
    showMsg: true,
  })
}

export async function saveExperiment(param) {
  const {
    experimentNo,
    experimentDesc,
    epNo,
    experimentType,
    mode,
    conditionExpression,
    configInfos,
    priority,
    id,
    comment,
    ...restParams
  } = param

  const requestParam = {
    experimentNo,
    experimentDesc,
    epNos: epNo ? [epNo] : [],
    experimentType,
    priority,
    mode,
    conditionExpression,
    configInfos: configInfos || [],
    ...(id != null && id !== '' ? { id } : {}),
    ...(comment != null ? { comment } : {}),
  }

  return request({
    url: 'experimentConfig/save',
    method: 'POST',
    param: requestParam,
    showMsg: true,
  })
}

export async function getExperimentDetail(param) {
  return request({
    url: 'experimentConfig/detail',
    method: 'GET',
    param,
    showMsg: true,
  })
}

export async function fuzzySearchSubject(param) {
  return request({
    url: 'experimentConfig/fuzzySubject',
    method: 'GET',
    param,
    showMsg: true,
  })
}

export async function getSceneList(param) {
  return request({
    url: 'experimentConfig/fuzzySubject',
    method: 'GET',
    param,
    showMsg: true,
  })
}
