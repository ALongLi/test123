/**
 * 决策流相关接口
 */
import { get, post } from '@/config/request'

//选择器列表接口
export function getSelectorList(param) {
  return post({
    url: 'selector/list',
    param,
  })
}
//选择器编辑
export function edit(param) {
  return post({
    url: 'selector/edit',
    param,
    showMsg: false,
    loading: true,
  })
}

//选择器详情
export function detail(param) {
  return post({
    url: 'selector/detail',
    param,
    loading: true,
    showMsg: true,
  })
}
//选择器删除
export function del(param) {
  return post({
    url: 'selector/del',
    param,
  })
}
//选择器上下线
export function enable(param) {
  return post({
    url: 'selector/enable',
    param,
  })
}

/*--------------------------决策主流相关----------------------------- */
//决策流主流列表
export function getMasterList(param) {
  return post({
    url: 'masterDecisionFlow/queryMasterDecisionFlowList',
    param,
  })
}
//查询当前域下所有启用的决策流（含未发布过）
export function getEnableFlowList(params) {
  return get({
    url: 'masterDecisionFlow/queryEnableFlow',
    params,
  })
}
//决策流主流详情
export function masterFlowDetail(param) {
  return get({
    url: 'masterDecisionFlow/detail',
    param,
    showMsg: true,
  })
}
//保存决策流主流
export function masterFlowSave(param) {
  return post({
    url: 'masterDecisionFlow/save',
    param,
    showMsg: false,
    loading: true,
  })
}

//决策流主流启用禁用
export function masterFlowEnable(param) {
  return post({
    url: 'masterDecisionFlow/enable',
    param,
  })
}

//获取决策流下的指标列表
export function masterFlowIndicator(param) {
  return get({
    url: 'masterDecisionFlow/queryDecisionFlowIndicator',
    param,
  })
}
//删除决策主流
export function masterBatchDelete(param) {
  return post({
    url: 'masterDecisionFlow/batchDelete',
    param,
  })
}

//删除决策主流
export function isOpenDomain(param) {
  return get({
    url: 'masterDecisionFlow/isOpenDomain',
    param,
  })
}

// 根据主流编码获取CP点
export function getEpNoByFlowNo(param) {
  return get({
    url: 'masterDecisionFlow/getEpNoByFlowNo',
    param,
  })
}

/*------------------------------------识别树相关--------------------------*/
//识别树列表
export function identiList(param) {
  return post({
    url: 'identificationTree/queryList',
    param,
  })
}
//识别树详情
export function identiDetail(param) {
  return get({
    url: 'identificationTree/detail',
    param,
    showMsg: 'notification',
  })
}

//所有启用的识别树
export function identifTreeQueryEnable(param) {
  return get({
    url: 'identificationTree/queryEnableTreeByDomain',
    param,
  })
}

//识别树保存
export function identiSave(param) {
  return post({
    url: 'identificationTree/save',
    param,
    showMsg: false,
    loading: true,
  })
}

//识别树保存
export function identiRuleV2Save(param) {
  return post({
    url: 'identificationTree/saveDecisionIndicatorRuleV2',
    param,
    showMsg: false,
    loading: true,
  })
}

// 指标规则测试
export function testDecisionIndicatorRuleV2(param) {
  return post({
    url: 'identificationTree/testDecisionIndicatorRuleV2',
    param,
    showMsg: 'notification',
    loading: true,
  })
}

/** 解析规则树，返回指标规则依赖的参数列表 */
export function parseRuleTree(param) {
  return post({
    url: 'flow/parseRuleTree',
    param,
    showMsg: 'notification',
    loading: false,
  })
}

/** 解析流程图，返回路由节点表达式依赖的参数列表 */
export function parseGraph(param) {
  return post({
    url: 'parseGraph',
    param,
    showMsg: 'notification',
    loading: false,
  })
}

/** 测试规则树，返回每组参数的执行结果 */
export function testRuleTree(param) {
  return post({
    url: 'flow/testRuleTree',
    param,
    showMsg: 'notification',
    loading: true,
  })
}

/** 规则树测试历史 */
export function testRuleTreeHistory(param) {
  return post({
    url: 'flow/testHistory',
    param,
    showMsg: 'notification',
    loading: false,
  })
}

/** 测试流程图，返回每组参数的执行结果 */
export function testGraph(param) {
  return post({
    url: 'testGraph',
    param,
    showMsg: 'notification',
    loading: true,
  })
}

//识别树启用禁用
export function identiEnable(param) {
  return post({
    url: 'identificationTree/enable',
    param,
    showMsg: false,
  })
}
//识别树启用删除
export function identiBatchDelete(param) {
  return post({
    url: 'identificationTree/batchDelete',
    param,
    showMsg: false,
  })
}
/*---------------------规则集----------------------------------------*/
//规则集列表
export function getRuleSetList(params) {
  return get({
    url: 'deepRuleSet/queryEnableSetByDomain',
    params,
  })
}
//规则集详情
export function getRuleSetDetail(param) {
  return get({
    url: 'deepRuleSet/basicInfo',
    param,
  })
}

/**-------------------------------决策树---------------------------*/
//决策树列表
export function deciTreeList(param) {
  return post({
    url: 'decisionFlowTree/queryDecisionTreeList',
    param,
  })
}
//所有启用的决策树
export function deciTreeQueryEnable(param) {
  return get({
    url: 'decisionFlowTree/queryEnableTreeByDomain',
    param,
  })
}

//决策树详情
export function deciTreeDetail(param) {
  return get({
    url: 'decisionFlowTree/detail',
    param,
  })
}
//决策树保存
export function deciTreeSave(param) {
  return post({
    url: 'decisionFlowTree/save',
    param,
    showMsg: false,
  })
}
//决策树启用禁用
export function deciTreeEnable(param) {
  return post({
    url: 'decisionFlowTree/enable',
    param,
    showMsg: false,
  })
}
//决策树批量删除
export function deciTreeBatchDelete(param) {
  return post({
    url: 'decisionFlowTree/batchDelete',
    param,
    showMsg: false,
  })
}

//取流中所有节点数据
export async function flowNodeDetail(param) {
  let detail = { list: [], map: {} }
  //sc上还没有，先不调
  const result = await get({
    url: 'front/flow/flowDetail',
    param,
    showMsg: false,
  })

  if (result.code == '0') {
    //detail.list = result.body.nodes
    result.body.nodes.forEach((item) => {
      detail.map[item.name] = item
    })
  }
  return {
    ...result.body,
    ...detail,
  }
}

//每个节点还要单独查一遍才能拿到的数据，比如主决策注中的识别节点，识别子流中的决策指标节点
export async function NodeDetail(param) {
  let detail = {}
  const result = await get({
    url: 'front/flow/nodeDetail',
    param,
    showMsg: false,
  })

  if (result.code == '0') {
    detail = result.body
  }
  return detail
}
