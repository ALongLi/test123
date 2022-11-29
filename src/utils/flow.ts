import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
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
export function compareNodeData(type:string,currentNodeData: any, originalNodeData: any) {
  switch (type) {
    case NODE_TYPE.ROUTE:
      //路由节点比较
      break
    case NODE_TYPE.DECISION_FLOW:
      //决策流节点比较
      break
    case NODE_TYPE.RECOGNITION_SET:
      //识别集节点比较
      break;
    case NODE_TYPE.DECISION_TREE:
      //决策子流节点
      break;
    //case 
    
  }
}