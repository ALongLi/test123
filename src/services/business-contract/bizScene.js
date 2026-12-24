import { get, post } from '@/services/request'
export async function save(param) {
  return post({
    url: 'bizSceneContract/save',
    param,
    loading: true,
  })
}
export async function queryList(param) {
  return post({
    url: 'bizSceneContract/queryList',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function getDetail(param) {
  return get({
    url: 'bizSceneContract/detail',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function batchDel(param) {
  return post({
    url: 'bizSceneContract/batchDelete',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function enable(param) {
  return post({
    url: 'bizSceneContract/enable',
    param,
    showMsg: 'notification',
    loading: true,
  })
}
export async function validateEnum(param) {
  return get({
    url: 'bizSceneContract/validateEnum',
    param,
    showMsg: 'notification',
    loading: true,
  })
}

export async function allScene(param) {
  return post({
    url: 'bizSceneContract/queryAllOnlineSceneContract',
    param,
    showMsg: 'notification',
    loading: true,
  })
}

export async function exportSceneField(configNo) {
  return post({
    url: `bizSceneContract/exportJson?configNo=${configNo}`,
    showMsg: 'notification',
    responseType: 'blob',
  })
}

export async function test(param) {
  return post({
    url: `bizSceneContract/test`,
    param,
    showMsg: 'notification',
    loading: true,
  })
}

export async function decisionConsistencyEnum(param) {
  return get({
    url: `bizSceneContract/decisionConsistencyEnum`,
    showMsg: 'notification',
    param,
    loading: true,
  })
}

export async function getStandardAttributes(param) {
  return post({
    url: `bizSceneContract/getStandardAttributes?eventPoint=${param.eventPoint}`,
    showMsg: 'notification',
    param,
    loading: true,
  })
}


/** 按比对表名/接入点拉取「比对字段取值」下拉选项，接口路径按后端实际调整 */
export async function getHiveTable(param) {
  return post({
    url: 'bizSceneContract/getHiveTable',
    param,
    showMsg: 'notification',
    loading: false,
  })
}
/** 生成SQL */
export async function generateSql(param) {
  return post({
    url: 'bizSceneContract/generateSql',
    param,
    showMsg: 'notification',
    loading: false,
  })
}

/** 未匹配明细SQL生成预览 */
export async function generateMatchDetailSql(param) {
  return post({
    url: 'bizSceneContract/generateMatchDetailSql',
    param,
    showMsg: 'notification',
    loading: false,
  })
}

/** 关联字段采样 */
export async function relatedSample(param) {
  return post({
    url: 'bizSceneContract/relatedSample',
    param,
    showMsg: 'notification',
    loading: false,
  })
}

// 待下线打标：提交父节点 configNo 与非必填子节点 path 列表
export async function pendingOfflineMark(param) {
  return post({
    url: 'bizSceneContract/markFieldsPendingOffline',
    param,
  })
}

/** 按路径批量标记字段优先级 */
export async function markFieldsPriority(param) {
  return post({
    url: 'bizSceneContract/markFieldsPriority',
    param,
  })
}

// 自动打标：按父节点 configNo 自动标记无校验器且非必填字段为待下线
export async function autoMarkFieldsPendingOffline(param) {
  return post({
    url: 'bizSceneContract/autoMarkFieldsPendingOffline',
    param,
  })
}

/** 查询契约一定时间段内的总事件数和请求异常事件数 */
export async function monitorEventCount(param) {
  return get({
    url: 'bizSceneContract/monitorEventCount',
    param,
    loading: false,
  })
}

/** 契约 cvl 日志统计报告（appid / path 两个维度） */
export async function dataLogCount(param) {
  return post({
    url: 'bizSceneContract/dataLogCount',
    param,
    loading: false,
  })
}

/** 统计契约具体 path 下 errorMessage 的分组计数 */
export async function dataLogErrorDetail(param) {
  return post({
    url: 'bizSceneContract/dataLogErrorDetail',
    param,
    loading: false,
  })
}

/** 契约数据生成 */
export async function generateContractData(param) {
  return post({
    url: 'bizSceneContract/generateValidation',
    param,
    showMsg: 'notification',
    loading: false,
  })
}