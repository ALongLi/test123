/**
 * 自定义决策相关接口
 */
import { get, post } from '@/config/request'

//  获取
export function getDashboardList(param) {
  return post({
    url: 'monitor/biz-monitor/dashboard/list',
    param,
  })
}

/**
 * 仪表盘创建人调整
 * @param {Object} param - 仪表盘对象
 * @param {string} param.userId - id
 * @param {string[]} param.ids - 包含的业务监控
 */
export function adjustCreator(param) {
  return post({
    url: `monitor/biz-monitor/dashboard/adjustCreator`,
    param,
  })
}

/**
 * 新增或编辑仪表盘 id存在则为编辑
 * @param {Object} param - 仪表盘对象
 * @param {string} param.id - id
 * @param {string} param.name - 仪表盘名称
 * @param {string[]} param.widgets - 包含的业务监控
 */
export function save(param) {
  return post({
    url: `monitor/biz-monitor/dashboard/save`,
    param,
  })
}

/**
 * 删除仪表盘中的某个业务监控
 * @param {Object} param - 仪表盘对象
 * @param {string} param.id - id
 * @param {string[]} param.widgets - 包含的业务监控
 */
export function removeWidgets(param) {
  return post({
    url: `monitor/biz-monitor/dashboard/removeFromMyDashboard`,
    param,
  })
}

/**
 * 删除仪表盘
 * @param {string[]} ids
 * @returns
 */
export function del(ids) {
  return post({
    url: `monitor/biz-monitor/dashboard/delete`,
    param: {
      ids,
    },
  })
}

/**
 * 所有业务监控（不分页），下拉框用
 */
export function queryAllDefinition() {
  return get({
    url: `monitor/biz-monitor/definition/queryAllDefinition`,
    param: {},
  })
}

/**
 * 仪表盘详情页
 * @param {string} id
 */
export function getDetail(id) {
  return get({
    url: `monitor/biz-monitor/dashboard/detail`,
    param: { id },
  })
}

/**
 * 业务监控的所有枚举
 */
export function getMonitorEnum() {
  return get({
    url: `monitor/biz-monitor/common/getAllBizMonitorEnums`,
    param: {},
  })
}

/**
 * 业务监控 - 我的关注仪表盘
 */
export function dashboard(id) {
  return get({
    url: `monitor/biz-monitor/watch/dashboard`,
    param: { id },
  })
}

/**
 * 关注仪表盘
 * @param {string} id - 仪表盘id
 */
export function addWatch(id) {
  return post({
    url: `monitor/biz-monitor/watch/dashboard/addWatch`,
    param: { ids: [id] },
  })
}

/**
 * 取消关注仪表盘
 * @param {string} id - 仪表盘id
 */
export function removeWatch(id) {
  return post({
    url: `monitor/biz-monitor/watch/dashboard/removeWatch`,
    param: { ids: [id] },
  })
}
/**
 * 共享仪表盘
 * @param {string} id - 仪表盘id
 */
export function share(id) {
  return post({
    url: `monitor/biz-monitor/watch/dashboard/share`,
    param: { ids: [id] },
  })
}

/**
 * 取消共享仪表盘
 * @param {string} id - 仪表盘id
 */
export function cancelShare(id) {
  return post({
    url: `monitor/biz-monitor/watch/dashboard/cancelShare`,
    param: { ids: [id] },
  })
}

/**
 * 设为默认仪表盘
 * @param {string} id - 仪表盘id
 */
export function setDefault(id) {
  return get({
    url: `monitor/biz-monitor/watch/dashboard/default`,
    param: { id },
  })
}

/**
 * 图数据
 * @param {Object} param - GraphDataQueryRequest
 * @param {string} param.id - id
 * @param {number} param.duration - 时长
 * @param {string} param.date - 日期
 * @param {string} param.bypass - 旁路
 */
export function getGraphData(param) {
  return post({
    url: `monitor/biz-monitor/graph/data`,
    param,
  })
}

/**
 * 图数据排序
 * @param {string} dashboardId - 仪表盘id
 * @param {string[]} definitionIds  - 业务监控id集合
 * @returns
 */
export function graphSort(dashboardId, definitionIds) {
  return post({
    url: `monitor/biz-monitor/dashboard/d-sort`,
    showMsg: true,
    param: {
      dashboardId,
      definitionIds,
    },
  })
}

/**
 * 图数据  属性监控
 * @param {Object} param - GraphDataQueryRequest
 * @param {string} param.id - id
 * @param {number} param.duration - 时长  不用传
 * @param {string} param.date - 日期
 * @param {string} param.bypass - 旁路
 */
export function getAttrGraphData(param) {
  return post({
    url: `monitor/attr-monitor/graph/data`,
    param,
  })
}

// 获取抽样数据
export function getAttrSampleData(param) {
  return post({
    url: `monitor/attr-monitor/graph/sample`,
    param,
  })
}

//获取监控定义的基础信息
export function getAttrBasicInfo(params) {
  return get({
    url: `monitor/attr-monitor/definition/getBasicInfo`,
    params,
  })
}

export function getDefInfo(params) {
  return get({
    url: `monitor/biz-monitor/definition/getBasicInfo`,
    params,
  })
}

export function getGraphSample(data) {
  return post({
    url: `monitor/biz-monitor/graph/sample`,
    data,
  })
}
