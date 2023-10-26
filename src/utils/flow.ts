import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import {NODE_NAME_TYPE} from '@/views/config/dataType'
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
    if (
      newCurrentFlow.routeNodes.length != newOriginalFlow.routeNodes.length ||
      newCurrentFlow.defaultNodes.length != newOriginalFlow.defaultNodes.length ||
      newCurrentFlow.ruleSetNodes.length != newOriginalFlow.ruleSetNodes.length ||
      newCurrentFlow.decisionIndicatorNodes.length != newOriginalFlow.decisionIndicatorNodes.length
    ) {
      isCheck = false
      return isCheck
    }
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
  originData.desc= originData.desc || ''
  let isChange = true;//标识是否内容改变，true改变，false未变化
  switch (type) {
    case NODE_TYPE.ROUTE:
      //路由节点比较
      if (newNodeData.desc == originData.desc && newNodeData.expressionJson == (originData.expressionJson || '')) {
        isChange = false
      }
      break
    case NODE_TYPE.DECISION_FLOW:
      //决策流节点比较
      if (newNodeData.desc == originData.desc && newNodeData.flowNo == originData.flowNo) {
        isChange = false
      }
      break
    case NODE_TYPE.RECOGNITION_SET:
      //识别集节点比较
      if (newNodeData.desc == originData.desc &&
        newNodeData.recogniList.length == (originalNodeData.data.busiData.identificationTreeNos || [''])?.length &&
        JSON.stringify(newNodeData.recogniList) == JSON.stringify(originalNodeData.data.busiData.identificationTreeNos || [''])
      ) {
        isChange = false
      }
  
      break;
    case NODE_TYPE.DECISION_TREE:
      //决策子流节点
      if (newNodeData.desc == originData.desc && newNodeData.treeNo == originData.treeNo) {
        isChange = false
      }
      break;
    case NODE_TYPE.DECISION_METRICS:
      //决策指标节点,仅判断节点描述和拥有的规则数量即可， 因为指标规则新建和编辑时会跳出页面
      if (newNodeData.desc == originData.desc && newNodeData.rules.length == (originData.decisionIndicatorRules || []).length) {
        isChange = false
      }
      break
    case NODE_TYPE.RULE_SET:
      if (newNodeData.desc == originData.desc && newNodeData.ruleSetNo == originData.ruleSetNo) {
        isChange = false
      }
      break
    case NODE_TYPE.DECISION:
      if (newNodeData.desc == originData.desc &&
        newNodeData.result == originData.result && 
        newNodeData.riskLevel == originData.riskLevel && 
        JSON.stringify(newNodeData.codes)==JSON.stringify(originData.codes)) {
        isChange=false
      }
      break
    case NODE_TYPE.ASSIGN: {
      try {
        
      
      const origiExpre = JSON.parse(originData.expression)
      if (newNodeData.desc != originData.desc) {
        isChange = true
        return isChange
      }
      if (newNodeData.assignList?.assignmentStatements?.length != origiExpre.assignmentStatements?.length) {
        isChange = true
        return isChange
      }
      for (let i = 0; i < newNodeData.assignList.assignmentStatements.length; i++){
        const tarObj = newNodeData.assignList.assignmentStatements[i]  //当前值
        const origiObj = origiExpre.assignmentStatements[i] //源节点中存的值
        if (tarObj['leftValue'] != origiObj['leftValue']) {
          isChange=true
        }else if (tarObj['rightType'] != origiObj['rightType']) {
          isChange=true
        }else if (tarObj['rightType'] == 'script' && tarObj['rightValue'] != origiObj['rightValue']) {
          isChange=true
        } else if (tarObj['rightType'] == 'decision_table' && tarObj['rightValue'].tableNo != JSON.parse(origiObj['rightValue']).tableNo) {
          isChange=true
        }else {
          //走到这里，说明所有条件都一样，标识为false(即没有变化)
          isChange = false
        }
        if (isChange == true) {
          //有一个条件变化了，跳出循环
          break 
        }
        }
      } catch (e) {
        isChange = true
      }
      break
    }
  }
  return isChange
}

export function genBusiDataName(type: string) {
  let name=''
  switch (type) {
    case NODE_TYPE.ROUTE:
      name=NODE_NAME_TYPE.ROUTE+`_${Date.now()}`
      break;
    case NODE_TYPE.ROUTE_DEFAULT:
      name=NODE_NAME_TYPE.ROUTE_DEFAULT+`_${Date.now()}`
      break
    case NODE_TYPE.DECISION_FLOW:
      name=NODE_NAME_TYPE.DECISION_FLOW+`_${Date.now()}`
      break;
    case NODE_TYPE.RECOGNITION_SET:
      name=NODE_NAME_TYPE.RECOGNITION_SET+`_${Date.now()}`
      break;
    case NODE_TYPE.DECISION_TREE:
      name=NODE_NAME_TYPE.DECISION_TREE+`_${Date.now()}`
      break;
    case NODE_TYPE.RULE_SET:
      name=NODE_NAME_TYPE.RULE_SET+`_${Date.now()}`
      break;
    case NODE_TYPE.DECISION_METRICS:
      name=NODE_NAME_TYPE.DECISION_METRICS+`_${Date.now()}`
      break;
    case NODE_TYPE.ASSIGN:
      name=NODE_NAME_TYPE.ASSIGN+`_${Date.now()}`
      break;
    case NODE_TYPE.DECISION:
      name=NODE_NAME_TYPE.DECISION+`_${Date.now()}`
      break; 
  } 
  return name
  
}