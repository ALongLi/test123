/**
 * 血缘管理相关数据接口
 */
import { requestNSE as request } from '@/config/request'

// 血缘节点-枚举值
export async function getNodeTypeSelectList(ctx) {
  return request(
    {
      url: 'common/getNodeTypeSelectList',
      method: 'GET',
    },
    ctx
  )
}
// 血缘图谱
export async function getGraphNodeTypeSelectList(ctx) {
  return request(
    {
      url: 'common/getGraphNodeTypeSelectList ',
      method: 'GET',
    },
    ctx
  )
}

// 数据血缘节点-枚举值
export function getDataBloodLineType() {
  return request({
    url: 'common/getDataBloodLineType',
    method: 'GET',
  })
}

// 查询血缘详情，nodeType - 节点类型，ruleNo - 节点编号
export async function getBloodLine(param) {
  return request({
    url: `bloodline/query`,
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 查询数据血缘详情，dataType - 节点类型，dataName - 节点编号
export async function getDataBloodLine(param) {
  return request({
    url: `databloodline/query`,
    method: 'POST',
    param,
    showMsg: true,
  })
}

// 查询血缘关联决策流
export async function queryAssociateFlow(param) {
  return request({
    url: `bloodline/queryAssociateFlow`,
    method: 'POST',
    param,
    showMsg: true,
  })
}

//查询血缘图谱
export async function queryBloodGraph(param) {
  return request({
    url: `bloodline/queryGraph`,
    method: 'POST',
    param,
    showMsg: false,
  })
}

// 主决策流下的血缘路径查询
export async function queryMasterFlowBloodLine(param) {
  return request({
    url: 'bloodline/queryMasterFlowBloodLine',
    method: 'POST',
    param,
    showMsg: true,
  })
}
