import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import { NODE_NAME_TYPE } from '@/views/config/dataType'
import { flowNodeDetail, NodeDetail } from '@/services/flow'
import { FlowNodeType } from '@/config/ruleTypeEnum'
import { querystring } from '@ctrip/nfes-util'
import * as clogging from '@/utils/clogging'

interface CompareFlow {
  ruleSetNodes: Array<{ name: string; desc: string; ruleSetNo: string }>
  flowEdges: Array<{ name: string; desc: string; source: string; target: string; instruct: string }>
  routeNodes: Array<{ name: string; desc: string; expressionJson: string }>
  defaultNodes: Array<{ name: string; desc: string; expressionJson: string }>
  decisionIndicatorNodes: Array<{ name: string; desc: string }>
}
export function compareFlow(currentFlow: any, originalFlow: any) {
  let newCurrentFlow: CompareFlow = {}
  let newOriginalFlow: CompareFlow = {}
  let isCheck = true

  newCurrentFlow = {
    routeNodes: currentFlow.routeNodes || [],
    defaultNodes: currentFlow.defaultNodes || [],
    ruleSetNodes: currentFlow.ruleSetNodes || [],
    flowEdges: currentFlow.flowEdges || [],
    decisionIndicatorNodes: [],
  }
  newOriginalFlow = {
    routeNodes: originalFlow.routeNodes || [],
    defaultNodes: originalFlow.defaultNodes || [],
    ruleSetNodes: originalFlow.ruleSetNodes || [],
    flowEdges: originalFlow.flowEdges || [],
    decisionIndicatorNodes: [],
  }
  currentFlow.decisionIndicatorNodes?.forEach((item) => {
    const { name, desc } = item
    newCurrentFlow.decisionIndicatorNodes.push({ name, desc })
  })
  originalFlow.decisionIndicatorNodes?.forEach((item) => {
    const { name, desc } = item
    newOriginalFlow.decisionIndicatorNodes.push({ name, desc })
  })
  //节点数量校验
  try {
    if(JSON.parse(currentFlow.flowGraphJson).nodes.length!=JSON.parse(originalFlow.flowGraphJson).nodes.length){
      //判断节点有没增减
      isCheck = false
      return isCheck
    }
    // if (
    //   newCurrentFlow.routeNodes.length != newOriginalFlow.routeNodes.length ||
    //   newCurrentFlow.defaultNodes.length != newOriginalFlow.defaultNodes.length ||
    //   newCurrentFlow.ruleSetNodes.length != newOriginalFlow.ruleSetNodes.length ||
    //   newCurrentFlow.decisionIndicatorNodes.length != newOriginalFlow.decisionIndicatorNodes.length
    // ) {
    //   isCheck = false
    //   return isCheck
    // }
    //路由节点内容比较
    for (let i = 0; i < newCurrentFlow.routeNodes.length; i++) {
      if (
        newCurrentFlow.routeNodes[i].desc != newOriginalFlow.routeNodes[i].desc ||
        newCurrentFlow.routeNodes[i].expressionJson != newOriginalFlow.routeNodes[i].expressionJson
      ) {
        isCheck = false
      }
    }
    //规则集节点内容比较
    for (let i = 0; i < newCurrentFlow.ruleSetNodes.length; i++) {
      if (
        newCurrentFlow.ruleSetNodes[i].desc != newOriginalFlow.ruleSetNodes[i].desc ||
        newCurrentFlow.ruleSetNodes[i].ruleSetNo != newOriginalFlow.ruleSetNodes[i].ruleSetNo
      ) {
        isCheck = false
      }
    }
    //规则指标节点内容比较
    for (let i = 0; i < newCurrentFlow.decisionIndicatorNodes.length; i++) {
      if (
        newCurrentFlow.decisionIndicatorNodes[i].desc !=
        newOriginalFlow.decisionIndicatorNodes[i].desc
      ) {
        isCheck = false
      }
    }
    //规则指标节点内容比较
    for (let i = 0; i < newCurrentFlow.flowEdges.length; i++) {
      if (
        newCurrentFlow.flowEdges[i].source != newOriginalFlow.flowEdges[i].source ||
        newCurrentFlow.flowEdges[i].target != newOriginalFlow.flowEdges[i].target ||
        newCurrentFlow.flowEdges[i].instruct != newOriginalFlow.flowEdges[i].instruct
      ) {
        isCheck = false
      }
    }
    return isCheck
  } catch (ex) {
    clogging.custom({
      type: "error",
      title: "工具flow.compareFlow出错",
      message: ex.message
    })
    console.log('比较异常', ex)
    return isCheck
  }

  //路由节点内容校验
}

//节点比较
export function compareNodeData(newNodeData: any, originalNodeData: any) {
  const type = originalNodeData.data.nodeData.type
  const originData = originalNodeData.data.busiData

  newNodeData.desc = newNodeData.desc || ''
  originData.desc = originData.desc || ''
  let isChange = true //标识是否内容改变，true改变，false未变化
  switch (type) {
    case NODE_TYPE.ROUTE:
      //路由节点比较
      const newJson = newNodeData.expressionJson
        ? JSON.parse(newNodeData.expressionJson)
        : { conditions: [] } //新取的数据
      const origJson = originData.expressionJson
        ? JSON.parse(originData.expressionJson)
        : { conditions: [] } //原始数据
      if (
        newNodeData.desc != originData.desc ||
        newJson.conditions.length != origJson.conditions.length
      ) {
        //描述不一样，或第一层数组长度不一样，条件肯定有变化，直接退出
        isChange = true
        return isChange
      }
      for (let i = 0; i < newJson.conditions.length; i++) {
        const { alias = '', conditions } = newJson.conditions[i]
        const origItem = origJson['conditions'][i] || {}
        const { alias: origAlias = '', conditions: origCondit = [] } = origItem
        if (alias != origAlias || conditions.length != origCondit.length) {
          //描述不一样，或第二层数组长度不一样，条件也是有变化了，直接退出
          isChange = true
          return isChange
        }
        for (let y = 0; y < conditions.length; y++) {
          const childItem = conditions[y]
          const { leftType, leftValue, operator, rightValue } = childItem
          const childOrigCondit = origCondit[y]
          if (
            leftType != childOrigCondit['leftType'] ||
            leftValue != childOrigCondit['leftValue'] ||
            operator != childOrigCondit['operator'] ||
            rightValue != childOrigCondit['rightValue']
          ) {
            isChange = true
            return isChange
          }
        }
      }

      //前面都比对完，没有发现差异，则返回false，即没有变化
      isChange = false
      break
    case NODE_TYPE.DECISION_FLOW:
      //决策流节点比较
      if (newNodeData.desc == originData.desc && newNodeData.flowNo == originData.flowNo) {
        isChange = false
      }
      break
    case NODE_TYPE.RECOGNITION_SET:
      //识别集节点比较
      if (
        newNodeData.desc == originData.desc &&
        newNodeData.recogniList.length ==
          (originalNodeData.data.busiData.identificationTreeNos || [''])?.length &&
        JSON.stringify(newNodeData.recogniList) ==
          JSON.stringify(originalNodeData.data.busiData.identificationTreeNos || [''])
      ) {
        isChange = false
      }

      break
    case NODE_TYPE.DECISION_TREE:
      //决策子流节点
      if (newNodeData.desc == originData.desc && newNodeData.treeNo == originData.treeNo) {
        isChange = false
      }
      break
    case NODE_TYPE.DECISION_METRICS:
      //决策指标节点,仅判断节点描述和拥有的规则数量即可， 因为指标规则新建和编辑时会跳出页面
      if (
        newNodeData.desc == originData.desc &&
        (newNodeData.entities || []).length == (originData.decisionIndicatorRules || []).length
      ) {
        isChange = false
      }
      break
    case NODE_TYPE.RULE_SET:
      if (newNodeData.desc == originData.desc && newNodeData.ruleSetNo == originData.ruleSetNo) {
        isChange = false
      }
      break
    case NODE_TYPE.DECISION:
      if (
        newNodeData.desc == originData.desc &&
        newNodeData.result == originData.result &&
        newNodeData.riskLevel == originData.riskLevel &&
        JSON.stringify(newNodeData.codes) == JSON.stringify(originData.codes) &&
        newNodeData.actions.length == (originData.actions || []).length
      ) {
        isChange = false
      }
      break
    case NODE_TYPE.ASSIGN: {
      try {
        const origiExpre = JSON.parse(originData.expression || '{}')
        if (newNodeData.desc != originData.desc) {
          isChange = true
          return isChange
        }
        if (
          newNodeData.assignList?.assignmentStatements?.length !=
          (origiExpre.assignmentStatements || []).length
        ) {
          isChange = true
          return isChange
        }
        if (newNodeData.assignList.assignmentStatements.length == 0) {
          //还没数据时，不检查
          isChange = false
          return isChange
        }
        for (let i = 0; i < newNodeData.assignList.assignmentStatements.length; i++) {
          const tarObj = newNodeData.assignList.assignmentStatements[i] //当前值
          const origiObj = origiExpre.assignmentStatements[i] //源节点中存的值
          if (tarObj['leftValue'] != origiObj['leftValue']) {
            isChange = true
          } else if (tarObj['rightType'] != origiObj['rightType']) {
            isChange = true
          } else if (
            tarObj['rightType'] == 'script' &&
            tarObj['rightValue'] != origiObj['rightValue']
          ) {
            isChange = true
          } else if (
            tarObj['rightType'] == 'decision_table' &&
            tarObj['rightValue'].tableNo != JSON.parse(origiObj['rightValue']).tableNo
          ) {
            isChange = true
          } else {
            //走到这里，说明所有条件都一样，标识为false(即没有变化)
            isChange = false
          }
          if (isChange == true) {
            //有一个条件变化了，跳出循环
            break
          }
        }
      } catch (e) {
        clogging.custom({
          type: "error",
          title: "工具flow.compareNodeData出错",
          message: e.message
        })
        isChange = true
      }
      break
    }
  }
  return isChange
}

export function genBusiDataName(type: string) {
  let name = ''
  switch (type) {
    case NODE_TYPE.ROUTE:
      name = NODE_NAME_TYPE.ROUTE + `_${Date.now()}`
      break
    case NODE_TYPE.ROUTE_DEFAULT:
      name = NODE_NAME_TYPE.ROUTE_DEFAULT + `_${Date.now()}`
      break
    case NODE_TYPE.DECISION_FLOW:
      name = NODE_NAME_TYPE.DECISION_FLOW + `_${Date.now()}`
      break
    case NODE_TYPE.RECOGNITION_SET:
      name = NODE_NAME_TYPE.RECOGNITION_SET + `_${Date.now()}`
      break
    case NODE_TYPE.DECISION_TREE:
      name = NODE_NAME_TYPE.DECISION_TREE + `_${Date.now()}`
      break
    case NODE_TYPE.RULE_SET:
      name = NODE_NAME_TYPE.RULE_SET + `_${Date.now()}`
      break
    case NODE_TYPE.DECISION_METRICS:
      name = NODE_NAME_TYPE.DECISION_METRICS + `_${Date.now()}`
      break
    case NODE_TYPE.ASSIGN:
      name = NODE_NAME_TYPE.ASSIGN + `_${Date.now()}`
      break
    case NODE_TYPE.DECISION:
      name = NODE_NAME_TYPE.DECISION + `_${Date.now()}`
      break
  }
  return name
}

/*
用接口里的数据，填充到node节点中
需求背景是：原来节点双击打开时，弹出层中数据从节点中取，节点是保存在流中的，导致后续数据更新维护困难,改成从接口中取，然后初始到节点中
flowRef：流组件的实例
nodeDetail:接口返回的数据
 */
export async function updateBusiData(flowRef, nodeDetail) {
  const ruleNo = querystring('ruleNo', location.href)
  const ruleVersion = querystring('ruleVersion', location.href) || ''
  const flowData = flowRef.getGraphData()
  flowData.nodes.forEach(async (item) => {
    const {
      data: { busiData, nodeData },
    } = item
    let newBusiData = {}
    const serviceData = nodeDetail.map[busiData.name] || {} //接口中返回的节点详细数据,有可能只配了节点没数据，用一个空对像
    switch (nodeData.type) {
      case NODE_TYPE.ROUTE:
        newBusiData = {
          ...serviceData,
          expressionJson: serviceData.expression,
        }
        break
      case NODE_TYPE.ROUTE_DEFAULT:
        newBusiData = {
          ...serviceData,
          expressionJson: '',
        }
        break
      case NODE_TYPE.DECISION_FLOW:
        newBusiData = {
          ...serviceData,
          flowNo: serviceData.subFlowIds?.[0] || '',
        }
        break
      case NODE_TYPE.SELECT_GROUP:
        //框选组件，用它自身的
        newBusiData={
          ...busiData, 
          ...nodeData
        }
        break
      case NODE_TYPE.RECOGNITION_SET: {
        const res = await NodeDetail({
          nodeId: busiData.name,
          ruleNo,
          ruleVersion,
          type: 'identificationNode',
        })
        newBusiData = {
          ...serviceData,
          identificationTreeNos: serviceData.subFlowIds,
          recogniList: res.recogniList || [],
        }
        break
      }
      case NODE_TYPE.DECISION_TREE:
        newBusiData = {
          ...serviceData,
          treeNo: serviceData.subFlowIds[0] || '',
        }
        break
      case NODE_TYPE.RULE_SET:
        newBusiData = {
          ...serviceData,
        }
        break
      case NODE_TYPE.DECISION_METRICS:
        newBusiData = {
          name: serviceData.name,
          desc: serviceData.desc,
          nodeType: serviceData.nodeType,
          decisionIndicatorRules:
            serviceData.subFlows?.map((item) => {
              return {
                indicatorRuleNo: item.treeNo,
                indicatorRuleDesc: item.flowName,
              }
            }) || [],
        }
        break
      case NODE_TYPE.ASSIGN: {
        newBusiData = {
          ...serviceData,
        }
        break
      }
      case NODE_TYPE.DECISION: {
        /*引擎名单库服务端需要的是如下格式， 而前端扩展维度用的是 extDataMap:{order_id:"111",event_id:"222"},需要做一次转换
      //   {
      //     "action": "PUSH_ENGINE_LIST",
      //     "subjectJson": {
      //         "ttl": "9d",
      //         "listHitDetail": "测试录入描述$test_strin_18",
      //         "relationId": "111",
      //         "listNo": "BLC108_4",
      //         "dataMap.uid": "$hotel_id",
      //         "extDataMap.order_id": "11",
      //         "extDataMap.event_id": "22",
      //         "extDataMap.risk_level": "33",
      //         "extDataMap.biz_line": "44",
      //         "extDataMap.risk_label": "66"
      //     },
      //     "dataMap": [
      //         {
      //             "key": "dataMap.uid",
      //             "value": "$hotel_id"
      //         }
      //     ]
      // }
      */

        const actions = serviceData.actions?.map((item) => {
          if (item.action != 'PUSH_ENGINE_LIST') {
            return item
          }
          const extDataMap = {}
          for (const key in item.subjectJson) {
            if (key.startsWith('extDataMap')) {
              const prop = key.split('.')[1]
              extDataMap[prop] = item.subjectJson[key]
            }
          }
          item.subjectJson['extDataMap'] = extDataMap
          return item
        })

        newBusiData = {
          ...serviceData,
          actions,
        }
        break
      }
    }
    flowRef.updateNodeData(item.id, newBusiData)
  })
}
