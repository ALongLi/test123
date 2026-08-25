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

// 待下线打标：提交父节点 configNo 与非必填子节点 path 列表
export async function pendingOfflineMark(param) {
  return post({
    url: 'bizSceneContract/markFieldsPendingOffline',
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

/** 契约数据生成 */
export async function generateContractData(param) {
  return post({
    url: 'bizSceneContract/generateValidation',
    param,
    showMsg: 'notification',
    loading: false,
  })
}