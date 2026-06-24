/**
 * 事件分发策略相关接口
 *
 * ========== REVIEW：本次改动（service 层字段映射）==========
 * 背景：与详情页 REVIEW 配套；表单字段名与 seagod dataDistPolicy Swagger 不一致。
 *
 * 1. mapSaveToApi / toDbMappingField
 *    - databaseColumns -> dbMappingFields
 *    - newColumnSource -> nseProperty，antiFraudColumnSource -> antiFraudPath
 *    - enabled <- enable；新建 POST create，编辑 POST createOrUpdate
 *    - bloodLineNode 详情带回、保存原样透传
 *
 * 涉及：distributionPolicy/details/index.jsx onFinish、详情回填 toDatabaseColumn
 * 页面 REVIEW：details/index.jsx、DistributeCondition/index.jsx
 * =====================================================
 */
import { requestNSE as request, get, post } from '@/config/request'

const URL_TYPE = 'seagod'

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
    url: 'dataDistPolicy/create',
    param,
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

// 编辑
export function createOrUpdate(param) {
  return post({
    url: 'dataDistPolicy/createOrUpdate',
    param,
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}

//删除
export function deleteById(param) {
  return post({
    url: `dataDistPolicy/delete/${param?.id}`,
    param,
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}
//  批量启用/禁用
export function handleEnable(param) {
  return post({
    url: 'dataDistPolicy/enable',
    param,
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}
// 详情
export function getDetail(param) {
  return get({
    url: `dataDistPolicy/detail/${param?.id}`,
    param,
    urlType: URL_TYPE,
    showMsg: 'notification',
  })
}
//  列表
export function getList(param) {
  return post({
    url: 'dataDistPolicy/list',
    param,
    urlType: URL_TYPE,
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
