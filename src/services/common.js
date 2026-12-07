/**
 * 自定义决策相关接口
 */
import { convertListToMap } from '@/utils/common'
import { get, post, requestNSEBlob as requestBlob } from './request'

// 站点转换

export const webSiteTrans = {
  TRIP: 'SGP',
  CTRIP: 'SHA',
}
// 属性字典-枚举值
export function getViConfigSelectList(data) {
  return get({
    url: 'common/getSceneContractSelectList',
    data,
  })
}

//接入点转成对像格式，传入数据示例:[{"code":"CP0001001","name":"支付适配"}])
export function formatToEnum(dataArr = []) {
  const map = {},
    selectMap = {}
  if (dataArr.length < 1) {
    return [map, selectMap]
  }

  dataArr.forEach((item) => {
    map[item.code] = item.name
    selectMap[item.code] = item.code + '-' + item.name
  })
  return [map, selectMap]
}
// cp点
export async function getEventPoint() {
  const list = []
  const { body: eventPoints } = await get({
    url: 'common/getEventPoints',
    data: {},
  })
  const [map, selectMap] = formatToEnum(eventPoints)
  eventPoints &&
    eventPoints.forEach((item) => {
      list.push({
        key: item.code,
        code: item.code,
        name: item.code,
        desc: `${item.code}-${item.name}`,
      })
    })
  return {
    map,
    list,
    selectMap,
  }
}
// 对权限CP点列表进行处理
export function formatToEnumNew(dataArr = []) {
  const map = {},
    selectMap = {}
  if (dataArr.length < 1) {
    return { map, selectMap }
  }

  dataArr.forEach((item) => {
    map[item.code] = item.name
    selectMap[item.code] = item.code + '-' + item.name
  })
  return { map, selectMap }
}
// 获取权限下CP点列表
export async function getEventPointRoleMap() {
  const readList = []
  const writeList = []
  const riskList = []
  const { body: eventRolesMap } = await get({
    url: 'common/getEventPointRoleMap?ignoreEnabled=false&roles=bizRuleW&roles=bizRuleR&roles=riskEventR',
    data: {},
  })
  const readMapList = formatToEnumNew(eventRolesMap?.bizRuleR)
  const writeMapList = formatToEnumNew(eventRolesMap?.bizRuleW)
  const riskEventList = formatToEnumNew(eventRolesMap?.riskEventR)
  eventRolesMap?.bizRuleR &&
    eventRolesMap?.bizRuleR.forEach((item) => {
      readList.push({
        key: item.code,
        code: item.code,
        name: item.code,
        desc: `${item.code}-${item.name}`,
      })
    })
  eventRolesMap?.bizRuleW &&
    eventRolesMap?.bizRuleW.forEach((item) => {
      writeList.push({
        key: item.code,
        code: item.code,
        name: item.code,
        desc: `${item.code}-${item.name}`,
      })
    })
  eventRolesMap?.riskEventR &&
    eventRolesMap?.riskEventR.forEach((item) => {
      riskList.push({
        key: item.code,
        code: item.code,
        name: item.code,
        desc: `${item.code}-${item.name}`,
      })
    })
  console.log('readMap,', { ...readMapList, readList })
  return {
    readMap: { ...readMapList, readList },
    writeMap: { ...writeMapList, writeList },
    riskMap: { ...riskEventList, riskList },
  }
}
//  获取用户信息
export function getTenantUserInfo(data) {
  return get({
    url: 'auth/user-info?sysCode=SYS00816',
    data,
  })
}
// 获取所有引擎名单库编号
export function getAllBwListNos(params) {
  return get({
    url: 'common/getNewAllBwListNos',
    params,
  })
}
// 获取名单库所有描述
export async function getAllBwListNoDesc(params) {
  return get({
    url: `common/getAllBwListNoDesc`,
    params,
  })
}
// 获取标签平台启用的名单库（带描述）
export async function getRiskLabelAllBwListNoDesc(params) {
  return get({
    url: `common/getRiskLabelAllBwListNoDesc`,
    params,
  })
}
// 获取引擎名单库维度
export function getDimensionsByNo(listNo) {
  return get({
    url: 'common/getNewDimensionsByNo',
    params: { listNo },
  })
}
//  获取所有风险域名(全量)
export function getAllRiskDomains(data) {
  return get({
    url: 'common/getAllRiskDomains',
    data,
  })
}

//  获取租户Topic枚举
export function getTenantTopicTypeList(data) {
  return get({
    url: 'common/tenantTopicType',
    data,
  })
}

//  获取启用租户
export function getTenants(data) {
  return get({
    url: 'common/allTenants',
    data,
  })
}
// 下拉枚举接口
export function getPushableConfigType() {
  return get({
    url: 'common/pushableConfigType',
  })
}
//  根据发布单号获取租户
export function getTenantsByReleaseNo(releaseOrderNo) {
  return get({
    url: 'common/relatedTenants',
    params: { releaseOrderNo },
  })
}

//  获取租户数据源平台枚举
export async function getWebSites(tenantId) {
  const res = await get({
    url: 'common/platForms',
    params: { tenantId },
  })
  res.body.forEach((item) => {
    item.label = webSiteTrans[item.name] || item.name
  })
  return {
    ...res,
  }
}

//获取NSE中所有规则类型
export function getNodeTypeSelectList(data) {
  return get({
    url: 'common/getNodeTypeSelectList',
    data,
  })
}

//通用下载接口，取了个挫名都挂在了feature下面
export async function DownDetails(params) {
  return requestBlob({
    url: `feature/importDetails/${params?.fileId}`,
    method: 'get',
    showMsg: true,
  })
}

// 获取推送引擎名单库 扩展维度 list

export function getExtDimensions() {
  return get({
    url: 'common/getExtDimensions',
  })
}

// 获取自动定性且录黑的action list
export function getOfflineAutoWorksheetActionFields() {
  return get({
    url: 'common/getOfflineAutoWorksheetActionFields',
  })
}

// 获取blackType 下拉枚举

export function getOfflineBlackTypes() {
  return get({
    url: 'common/getOfflineBlackTypes',
  })
}

export async function getAllScenesForCPS(params) {
  let list = [],
    map = {}
  const res = await post({
    url: 'common/getAllScenesInCps',
    data: params,
  })
  if (res.code == '0' && res.body.length > 0) {
    list = res.body
    map = convertListToMap('value', 'label', list)
  }
  return {
    list,
    map,
  }
}
// 获取接入点
export function getQConfig(property = 'domain', fileType = 'json') {
  return get({
    url: 'qconfig',
    method: 'GET',
    urlType: 'slef',
    params: {
      fileName: property,
      fileType,
    },
  })
}

// 获取风险域
export function getRiskDomain() {
  return get({
    url: 'riskDomain/query',
  })
}

// 保存风险域
export function saveRiskDomain(data) {
  const { level, domainCategoryName, categoryId, name, code, desc, domainCategoryId } = data

  let url = 'riskDomainCategory/save',
    values = {
      id: domainCategoryId,
      desc,
      name: domainCategoryName,
    }
  if (level == 2) {
    url = 'riskDomain/save'
    values = {
      categoryId,
      name,
      code,
    }
  }
  return post({
    url,
    data: values,
    showMsg: true,
  })
}

// 删除风险域分类
export function delRiskDomain(ids) {
  return post({
    url: 'riskDomainCategory/delete',
    data: {
      ids,
    },
    showMsg: true,
  })
}
export function siteCorps() {
  return get({
    url: 'common/platForms',
  })
}

export function getRuleActions() {
  return get({
    url: 'common/ruleActions',
  })
}

export function getFuzzyActions(text, configType) {
  return get({
    url: 'common/fuzzyActions',
    params: {
      text,
      configType: configType || undefined,
    },
  })
}

// 脚本待下线替换
export function replaceScript(data) {
  return post({
    url: 'common/replaceScript',
    data,
    showMsg: true,
  })
}

// 表达式待下线替换
export function replaceCondition(data) {
  return post({
    url: 'common/replaceCondition',
    data,
    showMsg: true,
  })
}

// 获取IVR UUI关联字段
export function getIvrUuis() {
  return get({
    url: 'common/ivrUuis',
  })
}


// 查询此configid下，所有标签数据
export function queryLabelData(configId) {
  return get({
    url: 'graphAdmin/config/getTags?configId='+configId,
  })
}

