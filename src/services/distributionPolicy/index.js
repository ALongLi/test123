/**
 * 事件分发策略相关接口
 */
import { requestNSE as request, get, post } from '@/config/request'

/** 表单 databaseColumns 单项 -> Swagger dbMappingFields 单项（仅 3 个字段） */
export function toDbMappingField(item = {}) {
  return {
    displayName: item.displayName,
    antiFraudPath: item.antiFraudColumnSource ?? item.antiFraudPath ?? '',
    nseProperty: item.newColumnSource ?? item.nseProperty ?? '',
  }
}

/** 表单值 -> create / createOrUpdate 请求体（对齐 Swagger） */
export function mapSaveToApi(values = {}, { id, bloodLineNode } = {}) {
  const {
    databaseColumns,
    enable,
    enabled,
    epNo,
    desc,
    useFCardBackup,
    eventDataRulesEnabled,
    eventDataScenesEnabled,
    core,
    useRollingIndex,
    useMix,
    mixScan,
  } = values

  const payload = {
    epNo,
    desc,
    enabled: enabled ?? enable ?? false,
    dbMappingFields: (databaseColumns || []).map(toDbMappingField),
  }

  if (id) {
    payload.id = id
  }
  if (useFCardBackup !== undefined) {
    payload.useFCardBackup = useFCardBackup
  }
  if (bloodLineNode) {
    payload.bloodLineNode = bloodLineNode
  }

  return payload
}

// 新增
export function create(param) {
  return post({
    url: 'distribution/create',
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}

// 编辑
export function createOrUpdate(param) {
  return post({
    url: 'distribution/createOrUpdate',
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}

//删除
export function deleteById(param) {
  return post({
    url: `distribution/delete/${param?.id}`,
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}
//  批量启用/禁用
export function handleEnable(param) {
  return post({
    url: 'distribution/enable',
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}
// 详情
export function getDetail(param) {
  return get({
    url: `distribution/detail/${param?.id}`,
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}
//  列表
export function getList(param) {
  return post({
    url: 'distribution/list',
    param,
    urlType: 'seagod',
    showMsg: 'notification',
  })
}
// 模糊查询属性字典-用于分发策略
export async function fuzzyAttributes(param) {
  return request({
    url: 'common/fuzzyAttributes',
    method: 'GET',
    param,
    showMsg: 'notification',
  })
}
// 按接入点模糊查询属性字典-用于分发策略
export async function fuzzyAttributesByEpNo(param) {
  return request({
    url: 'common/fuzzyAttributesByEpNo',
    method: 'GET',
    param,
    showMsg: 'notification',
  })
}

// 模糊查询属性字典和特征
export async function fuzzyProperties(param) {
  return request({
    url: 'common/fuzzyProperties',
    method: 'GET',
    param,
    showMsg: 'notification',
  })
}
