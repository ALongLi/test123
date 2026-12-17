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
    showMsg: 'msg',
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

// 下线代理配置
export function offlineConfig(data) {
  return post({
    url: 'config/offline',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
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
export function getConfigIds(params) {
  return get({
    url: 'config/getConfigIds',
    params,
    urlType: 'dataproxy',
  })
}

// 获取代理配置
export function getConfigDetail(configId, version) {
  return get({
    url: version ? `config/detail/${configId}/${version}` : `config/detail/${configId}`,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 服务测试
export function serviceTest(data) {
  return post({
    url: 'config/test',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// ---------------- Proxy Test API ----------------

// 导入用例：获取已保存的请求报文 schema
export function getRequestSchema(serviceId) {
  return post({
    url: 'test/getRequestSchema',
    params: { serviceId },
    urlType: 'dataproxy',
  })
}

// 更新用例：保存请求报文 schema (body: { serviceId, requestSchema })
export function setRequestSchema(data) {
  return post({
    url: 'test/setRequestSchema',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 测试：执行请求并获取响应
export function getProxyTestResponse(data) {
  return post({
    url: 'test/getResponse',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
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

// ---------------- Timeout Config API ----------------

// 保存超时配置（新建/编辑）
export function saveTimeoutConfig(data) {
  return post({
    url: 'timeout/config/save',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 超时配置列表
export function timeoutConfigList(parentConfigId, pageSize = 20) {
  return post({
    url: `timeout/config/list/${parentConfigId}`,
    params: {
      pageSize,
      pageNo: 1,
    },
    data: {},
    urlType: 'dataproxy',
  })
}

// 获取超时配置
export function getTimeoutConfig(serviceId, configId) {
  return get({
    url: `timeout/config/get/${configId}`,
    params: { serviceId },
    urlType: 'dataproxy',
  })
}

// 删除超时配置
export function deleteTimeoutConfig(serviceId, configId) {
  return service({
    method: 'DELETE',
    url: `timeout/config/delete/${configId}`,
    params: { serviceId },
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// ---------------- Rate Limit Config API ----------------

// 保存限流配置（新建/编辑）
export function saveRateLimitConfig(data) {
  return post({
    url: 'rateLimit/config/save',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 发布限流配置
export function publishRateLimitConfig(serviceId, configId, comment) {
  return post({
    url: 'rateLimit/config/publish',
    params: { serviceId, configId, comment },
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 限流配置列表
export function rateLimitConfigList(parentConfigId, pageSize = 20) {
  return post({
    url: `rateLimit/config/list/${parentConfigId}`,
    params: {
      pageSize,
      pageNo: 1,
    },
    data: {},
    urlType: 'dataproxy',
  })
}

// 限流配置历史列表
export function rateLimitConfigHistoryList(serviceId, configId) {
  return post({
    url: 'rateLimit/config/history/list',
    params: { serviceId, configId },
    urlType: 'dataproxy',
  })
}

// 启用/禁用限流配置
export function enableRateLimitConfig(serviceId, data) {
  return post({
    url: 'rateLimit/config/enable',
    params: { serviceId },
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 获得限流配置编号列表
export function getRateLimitConfigIds(serviceId) {
  return get({
    url: 'rateLimit/config/getConfigIds',
    params: { serviceId },
    urlType: 'dataproxy',
  })
}

// 获取限流配置
export function getRateLimitConfig(serviceId, configId) {
  return get({
    url: `rateLimit/config/get/${configId}`,
    params: { serviceId },
    urlType: 'dataproxy',
  })
}

// 获取限流配置的历史版本
export function getRateLimitConfigHistory(serviceId, configId, version) {
  return get({
    url: `rateLimit/config/get/${configId}/${version}`,
    params: { serviceId },
    urlType: 'dataproxy',
  })
}

// 删除限流配置
export function deleteRateLimitConfig(serviceId, configId) {
  return service({
    method: 'DELETE',
    url: `rateLimit/config/delete/${configId}`,
    params: { serviceId },
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// ---------------- Circuit Breaker Config API ----------------
// 与 OpenAPI「CircuitBreaker Config API」一致；本地副本：docs/dataproxy-openapi.json

// 保存熔断配置（新建/编辑）
export function saveCircuitBreakerConfig(data) {
  return post({
    url: 'circuitBreaker/config/save',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 按服务 parentConfigId 查询熔断配置列表（query：分页 Page）
export function circuitBreakerConfigList(parentConfigId, params) {
  return post({
    url: `circuitBreaker/config/list/${parentConfigId}`,
    params,
    data: {},
    urlType: 'dataproxy',
  })
}

// 熔断配置详情（POST）
export function getCircuitBreakerConfigDetail(configId) {
  return post({
    url: `circuitBreaker/config/detail/${configId}`,
    data: {},
    urlType: 'dataproxy',
  })
}

// 获取熔断配置（GET）
export function getCircuitBreakerConfig(configId) {
  return get({
    url: `circuitBreaker/config/get/${configId}`,
    urlType: 'dataproxy',
  })
}

// 获得熔断配置编号列表
export function getCircuitBreakerConfigIds(parentConfigId) {
  return get({
    url: `circuitBreaker/config/getConfigIds/${parentConfigId}`,
    urlType: 'dataproxy',
  })
}

// 熔断配置历史列表
export function circuitBreakerConfigHistoryList(configId) {
  return post({
    url: 'circuitBreaker/config/history/list',
    params: { configId },
    data: {},
    urlType: 'dataproxy',
  })
}

// 删除熔断配置
export function deleteCircuitBreakerConfig(configId) {
  return service({
    method: 'DELETE',
    url: `circuitBreaker/config/delete/${configId}`,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// ---------------- Cache Config API ----------------
// 与 OpenAPI「Cache Config API」一致（均为 POST）；本地副本：docs/dataproxy-openapi.json

// 保存缓存配置（新建/编辑）
export function saveCacheConfig(data) {
  return post({
    url: 'cache/config/save',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 获取某个服务下的缓存配置列表（query：分页 Page，与超时列表用法一致）
export function cacheConfigList(parentConfigId, params) {
  return post({
    url: `cache/config/list/${parentConfigId}`,
    params,
    data: {},
    urlType: 'dataproxy',
  })
}

// 获取指定缓存配置详情
export function getCacheConfigDetail(configId) {
  return post({
    url: `cache/config/detail/${configId}`,
    data: {},
    urlType: 'dataproxy',
  })
}

// 删除指定缓存配置
export function deleteCacheConfig(configId) {
  return post({
    url: `cache/config/delete/${configId}`,
    data: {},
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// ---------------- Service Invocation Monitor API ----------------

// 详情页刷新：查询统计明细列表
export function queryStats(data) {
  return post({
    url: 'monitor/invocation/stats/query',
    data,
    urlType: 'dataproxy',
  })
}

// 保存服务监控告警配置（覆盖保存）
export function saveNotificationConfig(data) {
  return post({
    url: 'monitor/invocation/notification/save',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 列表页：查询近24小时服务详情列表（告警配置不返回）
export function getServiceOverviewList(data) {
  return post({
    url: 'monitor/invocation/list',
    data,
    showMsg: 'msg',
    urlType: 'dataproxy',
  })
}

// 详情页：查询单个服务详情（含告警配置）
export function getServiceDetails(data) {
  return post({
    url: 'monitor/invocation/details',
    data,
    urlType: 'dataproxy',
  })
}

// 服务调用量事件抽样展示
export function eventSample(data) {
  return post({
    url: 'monitor/invocation/event/sample',
    data,
    urlType: 'dataproxy',
  })
}

// 获取统计周期和统计单位枚举
export function getStatsEnums(data) {
  return post({
    url: 'monitor/invocation/stats/enums',
    data,
    urlType: 'dataproxy',
  })
}

// 获取服务调用量告警配置默认阈值
export function getInvocationAlertThreshold() {
  return get({
    url: 'monitor/invocation/alert/threshold',
    urlType: 'dataproxy',
  })
}

// ---------------- Service Billing API ----------------

// 详情页刷新：查询服务计费统计明细列表
export function queryBillingStats(data) {
  return post({
    url: 'monitor/billing/stats/query',
    data,
    urlType: 'dataproxy',
  })
}

// 详情页刷新：查询服务计费事件抽样
export function billingSample(data) {
  return post({
    url: 'monitor/billing/sample',
    data,
    urlType: 'dataproxy',
  })
}

// 保存服务计费监控告警配置（覆盖保存）
export function saveBillingNotificationConfig(data) {
  return post({
    url: 'monitor/billing/notification/save',
    data,
    urlType: 'dataproxy',
    // showMsg: 'msg',
  })
}

// 列表页：分页查询近24小时服务计费列表（告警配置不返回）
export function getBillingServiceList(data) {
  return post({
    url: 'monitor/billing/list',
    data,
    urlType: 'dataproxy',
    showMsg: 'msg',
  })
}

// 详情页：查询单个服务计费详情（含告警配置）
export function getBillingServiceDetails(data) {
  return post({
    url: 'monitor/billing/details',
    data,
    urlType: 'dataproxy',
  })
}

// 获取三方服务计费告警配置默认阈值
export function getBillingAlertThreshold() {
  return get({
    url: 'monitor/billing/alert/threshold',
    urlType: 'dataproxy',
  })
}

// ---------------- Service Billing Config API ----------------
// 配置服务：计费配置、告警、限额限次
const BILLING_URL_TYPE = 'rsk-billing-config'

// 查询服务：看板基本信息、图表、抽样
const BILLING_QUERY_URL_TYPE = 'rsk-billing-query'

/**
 * 新增/更新计费服务配置（计费条件 + 多条计费规则 + 计费统计项，覆盖保存）
 *
 * 入参要点见 utils.js 的 toBillingConfigPayload：
 * - currency 在服务级，只要有一条规则配了金额就必填
 * - billingCondition / statItems[].condition 是「条件 JSON 的字符串」
 * - 新建时不要传 ruleId / billingItemId，由后端生成
 */
export function saveBillingConfig(data) {
  return post({
    url: 'billing/config/save',
    data,
    urlType: BILLING_URL_TYPE,
    showMsg: 'msg',
  })
}

// 查询服务的计费配置（返回格式与 save 一致）
export function getBillingConfig(params) {
  return get({
    url: 'billing/config',
    params,
    urlType: BILLING_URL_TYPE,
  })
}

// 查询计费配置历史版本，按版本号倒序
export function getBillingConfigVersions(params) {
  return get({
    url: 'billing/config/versions',
    params,
    urlType: BILLING_URL_TYPE,
  })
}

// 条件测试：expr 为条件 JSON 字符串，data 为样例数据 JSON 字符串
export function testBillingCondition(data) {
  return post({
    url: 'billing/config/condition/test',
    data,
    urlType: BILLING_URL_TYPE,
  })
}

// ---------------- Service Billing Alert API ----------------
// 对齐接口文档《计费服务配置接口》

/**
 * 查询告警列表：默认模型预警固定排第一，自定义告警按创建时间从早到晚排后面
 * @param {{ serviceId: string }} params
 */
export function getBillingAlertConfigs(params) {
  return get({
    url: 'billing/alerts',
    params,
    urlType: BILLING_URL_TYPE,
  })
}

/**
 * 新增/更新告警。不带 alertId 为新增，带上为修改。
 * 修改时要提交完整内容，没传的字段会被清空。
 * 默认模型预警只有告警等级、通知人、群通知、通知频率、通知时段会生效，其余字段后端忽略。
 */
export function saveBillingAlertConfig(data) {
  return post({
    url: 'billing/alerts/save',
    data,
    urlType: BILLING_URL_TYPE,
    showMsg: 'msg',
  })
}

/**
 * 删除告警。只能删自定义告警，默认模型预警后端会拒绝。
 * @param {{ alertId: string }} params
 */
export function deleteBillingAlertConfig(params) {
  return post({
    url: 'billing/alerts/delete',
    params,
    urlType: BILLING_URL_TYPE,
    showMsg: 'msg',
  })
}

// 告警页的 5 组下拉选项：命中指标、触发类型、告警等级、通知频率、通知时段
export function getBillingAlertOptions() {
  return get({
    url: 'billing/alerts/options',
    urlType: BILLING_URL_TYPE,
  })
}

// ---------------- Service Billing Limit API ----------------

/**
 * 限额限次配置列表：按最后修改时间倒序，含本周期已用量、剩余量与运行状态
 * @param {{ serviceId: string }} params
 */
export function getBillingLimitConfigs(params) {
  return get({
    url: 'billing/limits',
    params,
    urlType: BILLING_URL_TYPE,
  })
}

// 保存单条限额限次配置（有 limitId 为编辑，无则新增）
export function saveBillingLimitConfig(data) {
  return post({
    url: 'billing/limits/save',
    data,
    urlType: BILLING_URL_TYPE,
    showMsg: 'msg',
  })
}

/**
 * 启用/停用单条限额限次配置
 * @param {{ limitId: string, enabled: boolean }} params
 */
export function enableBillingLimitConfig(params) {
  return post({
    url: 'billing/limits/enable',
    params,
    urlType: BILLING_URL_TYPE,
    showMsg: 'msg',
  })
}

/**
 * 删除单条限额限次配置，任意状态都可删除，删除后立即生效
 * @param {{ limitId: string }} params
 */
export function deleteBillingLimitConfig(params) {
  return post({
    url: 'billing/limits/delete',
    params,
    urlType: BILLING_URL_TYPE,
    showMsg: 'msg',
  })
}

/**
 * 手动解除限制：仅解除当前规则本周期剩余时间，已用量不清零。
 * 和 enable／delete 不同，这个接口参数走请求体。
 * @param {{ limitId: string, reason?: string }} data reason 选填，会记到 releaseReason
 */
export function releaseBillingLimitConfig(data) {
  return post({
    url: 'billing/limits/release',
    data,
    urlType: BILLING_URL_TYPE,
    showMsg: 'msg',
  })
}

// ---------------- Service Billing Dashboard API ----------------

/**
 * 看板基本信息：今天生效的计费规则、本阶梯周期累计计费量与当前档位
 * @param {{ billingItemId: string }} params 「全部」传 {serviceId}_item_ALL
 */
export function getBillingDashboardBasicInfo(params) {
  return get({
    url: 'billing/dashboard/basic-info',
    params,
    urlType: BILLING_QUERY_URL_TYPE,
  })
}

/**
 * 看板图表：每分钟一个点，返回 total / billable / fee 三条曲线与三个合计
 * @param {{ id: string, startTime: string, endTime: string }} data 时间格式 yyyy-MM-dd HH:mm，跨度最多 7 天
 */
export function queryBillingGraphData(data) {
  return post({
    url: 'billing/graph/data',
    data,
    urlType: BILLING_QUERY_URL_TYPE,
  })
}

/**
 * 看板抽样：点击数据点时取这一分钟最多 3 个事件 ID
 * @param {{ id: string, sampleTime: string, seriesName: string }} data sampleTime 格式 yyyy-MM-dd HH:mm:ss
 */
export function queryBillingGraphSample(data) {
  return post({
    url: 'billing/graph/sample',
    data,
    urlType: BILLING_QUERY_URL_TYPE,
  })
}
