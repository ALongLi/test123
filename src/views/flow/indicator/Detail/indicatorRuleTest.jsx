import { Modal } from 'antd'
import { cloneDeep } from 'lodash-es'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import { parseGraph, parseRuleTree, testGraph, testRuleTree } from '@/services/flow'
import { formatDomData } from './transform'

const renderTestFailContent = (message) => (
  <pre
    className="code"
    style={{
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      overflowWrap: 'anywhere',
      maxHeight: '60vh',
      overflow: 'auto',
      margin: 0,
    }}>
    {message}
  </pre>
)

export const buildParamGroupList = (dataSource) =>
  dataSource.map(({ testPlatform, inputParams }) => ({
    testPlatform,
    paramDtoList: inputParams.map(({ paramName, value, dataType }) => ({
      paramName,
      ...(dataType ? { dataType } : {}),
      value,
    })),
  }))

/** 旧版画布结构，供 parseGraph / testGraph 使用 */
export const buildFlowGraphPayload = (flowChart) => {
  const flowData = flowChart?.getGraphData?.()
  if (!flowData?.nodes?.length) {
    throw new Error('请先配置指标规则')
  }
  const flowParam = {
    startNode: {},
    routeNodes: [],
    defaultNodes: [],
    assignmentNodes: [],
    flowEdges: [],
  }
  flowData.nodes.forEach((item) => {
    const {
      data: { busiData, nodeData },
    } = item
    switch (nodeData.type) {
      case NODE_TYPE.START:
        flowParam.startNode = {
          desc: nodeData.type,
          name: nodeData.type,
        }
        break
      case NODE_TYPE.ROUTE:
        flowParam.routeNodes.push({ ...busiData })
        break
      case NODE_TYPE.ROUTE_DEFAULT:
        flowParam.defaultNodes.push({ ...busiData })
        break
      case NODE_TYPE.ASSIGN:
        flowParam.assignmentNodes.push({ ...busiData })
        break
      default:
        break
    }
  })
  flowData.edges.forEach((item) => {
    const { id, data, source, target } = item
    const sourceData = flowChart.getNodeData(source.cell)
    const targetData = flowChart.getNodeData(target.cell)
    flowParam.flowEdges.push({
      desc: id,
      instruct: data.level || '',
      name: id,
      startPoint: source.cell === 'start' ? NODE_TYPE.START : sourceData.busiData.name,
      endPoint: targetData.busiData.name,
    })
  })
  return flowParam
}

export const INDICATOR_RULE_TREE_TYPE = 'INDICATOR_RULE'
/** script/testHistory 接口 sceneType 枚举值 */
export const INDICATOR_RULE_SCENE_TYPE = 'INDICATOR_RULE'

export const buildRuleTreeNo = (treeNo, indicatorRuleNo) => {
  if (treeNo && indicatorRuleNo) {
    return `${treeNo}|${indicatorRuleNo}`
  }
  return indicatorRuleNo || treeNo || ''
}

export const buildRuleTreeRequestBase = ({
  getIndicatorRuleConfig,
  masterDecisionFlowNo,
  identificationTreeNo,
  indicatorRuleNo: indicatorRuleNoFromQuery,
}) => {
  const ruleConfig = getIndicatorRuleConfig()
  if (!ruleConfig.ruleNode?.length) {
    throw new Error('请先配置指标规则')
  }
  const clonedRuleNode = cloneDeep(ruleConfig.ruleNode)
  const { rootNode } = formatDomData(clonedRuleNode)
  const treeNo = ruleConfig.treeNo || identificationTreeNo
  const indicatorRuleNo = ruleConfig.indicatorRuleNo || indicatorRuleNoFromQuery
  return {
    masterDecisionFlowNo,
    ruleNode: rootNode,
    ruleTreeNo: buildRuleTreeNo(treeNo, indicatorRuleNo),
    ruleTreeType: INDICATOR_RULE_TREE_TYPE,
    displayRuleNode: ruleConfig.ruleNode,
  }
}

const isDecisionNode = (item) =>
  item?.nodeType === 'decisionNode' || item?.realNodeType === 'routeNode'

const getLeftValueKeys = (leftValue = '') => {
  const keys = [leftValue]
  if (leftValue.indexOf('-') > -1) {
    keys.push(leftValue.split('-').slice(1).join('-'))
  }
  return keys.filter(Boolean)
}

/**
 * 用 testRuleTree 返回的 inputs 回填条件 runtimeValue（快照值）
 * inputs 形如 { "attr-order_type": "", "feature-tezheng34": "xxx" }
 */
export const fillRuntimeValueByInputs = (ruleNode = [], inputs = {}, highlightID) => {
  const inputMap = inputs && typeof inputs === 'object' ? inputs : {}
  const onlyExecuted = highlightID && Object.keys(highlightID).length > 0
  const cloned = cloneDeep(ruleNode)

  const resolveSnapshot = (leftValue) => {
    const candidates = getLeftValueKeys(leftValue)
    for (const key of candidates) {
      if (Object.prototype.hasOwnProperty.call(inputMap, key)) {
        return { found: true, value: inputMap[key] }
      }
    }
    const matchedKey = Object.keys(inputMap).find((k) => {
      const kBare = k.indexOf('-') > -1 ? k.split('-').slice(1).join('-') : k
      return candidates.includes(k) || candidates.includes(kBare)
    })
    if (matchedKey !== undefined) {
      return { found: true, value: inputMap[matchedKey] }
    }
    return { found: false }
  }

  const walk = (nodes) => {
    nodes?.forEach((node) => {
      node?.expressionJson?.conditions?.forEach((group) => {
        group?.conditions?.forEach((cond) => {
          if (!cond) return
          if (onlyExecuted && highlightID[cond.id] === undefined) return
          const snapshot = resolveSnapshot(cond.leftValue)
          if (snapshot.found) {
            cond.runtimeValue = snapshot.value
          }
        })
      })
      if (node?.ruleNode?.length) {
        walk(node.ruleNode)
      }
    })
  }

  walk(cloned)
  return cloned
}

/** 从 flowResult 提取执行路径高亮节点 & decisionNode 条件执行结果（对齐 NewAndOr highlightID） */
export const buildTraceLogFromFlowResult = (flowResult) => {
  if (!flowResult) {
    return null
  }
  const nodeResults = flowResult.nodeResults || {}
  const hilightNodes = new Set()
  const highlightID = {}
  const nodeConditionMap = {}

  Object.entries(nodeResults).forEach(([key, item]) => {
    if (key) {
      hilightNodes.add(key)
    }
    if (item?.nodeId) {
      hilightNodes.add(item.nodeId)
    }
    const conditionResult = item?.conditionResult
    const conditionResults = conditionResult?.conditionResults
    if (conditionResults) {
      Object.keys(conditionResults).forEach((id) => hilightNodes.add(id))
      if (isDecisionNode(item)) {
        Object.assign(highlightID, conditionResults)
        const mapKey = item.nodeId || key
        if (mapKey) {
          nodeConditionMap[mapKey] = conditionResult
        }
      }
    }
  })
  return {
    ...flowResult,
    hilightNodes: Array.from(hilightNodes),
    highlightID,
    nodeConditionMap,
  }
}

export function createIndicatorRuleTestHandlers({
  graphVersion,
  masterDecisionFlowNo,
  identificationTreeNo,
  indicatorRuleNo,
  flowChart,
  getIndicatorRuleConfig,
  buildRuleNodeFromFlowChart,
}) {
  const isLegacyGraph = graphVersion === 1

  const buildParsePayload = () => {
    if (isLegacyGraph) {
      return {
        masterDecisionFlowNo,
        ...buildFlowGraphPayload(flowChart),
      }
    }
    return buildRuleTreeRequestBase({
      getIndicatorRuleConfig,
      masterDecisionFlowNo,
      identificationTreeNo,
      indicatorRuleNo,
    })
  }

  const buildTestPayload = (dataSource) => ({
    ...buildParsePayload(),
    paramGroupList: buildParamGroupList(dataSource),
  })

  const getDisplayRuleNode = () =>
    isLegacyGraph
      ? buildRuleNodeFromFlowChart()
      : buildRuleTreeRequestBase({
          getIndicatorRuleConfig,
          masterDecisionFlowNo,
          identificationTreeNo,
          indicatorRuleNo,
        }).displayRuleNode

  const handleParseIndicatorRuleParams = async () => {
    try {
      const parseApi = isLegacyGraph ? parseGraph : parseRuleTree
      const { body, code } = await parseApi(buildParsePayload())
      if (code !== '0') {
        return []
      }
      return body?.paramDtoList || []
    } catch (error) {
      return []
    }
  }

  const handleIndicatorRuleTest = async (dataSource) => {
    const ruleConfig = getIndicatorRuleConfig()
    try {
      const displayRuleNode = getDisplayRuleNode()
      const testApi = isLegacyGraph ? testGraph : testRuleTree
      const { body, code, message: msg } = await testApi(buildTestPayload(dataSource))
      if (code !== '0') {
        Modal.error({
          width: '50%',
          title: '测试失败',
          content: renderTestFailContent(msg),
          zIndex: 1100,
        })
        return dataSource
      }
      return dataSource.map((item, index) => {
        const traceLog = buildTraceLogFromFlowResult(body[index]?.flowResult)
        const inputs = body[index]?.inputs || {}
        return {
          ...item,
          result: body[index]?.resultVal ?? '',
          traceLog,
          inputs,
          ruleConfig: {
            ...ruleConfig,
            ruleNode: fillRuntimeValueByInputs(
              displayRuleNode,
              inputs,
              traceLog?.highlightID
            ),
            masterDecisionFlowNo,
          },
        }
      })
    } catch (error) {
      Modal.error({
        width: '50%',
        title: '测试失败',
        content: renderTestFailContent(error?.message || '测试失败'),
        zIndex: 1100,
      })
      return dataSource
    }
  }

  return {
    handleParseIndicatorRuleParams,
    handleIndicatorRuleTest,
  }
}
