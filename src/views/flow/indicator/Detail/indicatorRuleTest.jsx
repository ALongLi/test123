import { Modal, message } from 'antd'
import { cloneDeep } from 'lodash-es'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import { parseGraph, parseRuleTree, testGraph, testRuleTree } from '@/services/flow'
import { formatDomData } from './transform'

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

export const buildRuleTreeRequestBase = ({ getIndicatorRuleConfig, masterDecisionFlowNo }) => {
  const ruleConfig = getIndicatorRuleConfig()
  if (!ruleConfig.ruleNode?.length) {
    throw new Error('请先配置指标规则')
  }
  const clonedRuleNode = cloneDeep(ruleConfig.ruleNode)
  const { rootNode } = formatDomData(clonedRuleNode)
  return {
    masterDecisionFlowNo,
    ruleNode: rootNode,
    displayRuleNode: ruleConfig.ruleNode,
  }
}

export const buildTraceLogFromFlowResult = (flowResult) => {
  if (!flowResult) {
    return null
  }
  const nodeResults = flowResult.nodeResults || {}
  const hilightNodes = new Set()
  Object.entries(nodeResults).forEach(([key, item]) => {
    if (key) {
      hilightNodes.add(key)
    }
    if (item?.nodeId) {
      hilightNodes.add(item.nodeId)
    }
    const conditionResults = item?.conditionResult?.conditionResults
    if (conditionResults) {
      Object.keys(conditionResults).forEach((id) => hilightNodes.add(id))
    }
  })
  return {
    ...flowResult,
    hilightNodes: Array.from(hilightNodes),
  }
}

export function createIndicatorRuleTestHandlers({
  graphVersion,
  masterDecisionFlowNo,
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
    return buildRuleTreeRequestBase({ getIndicatorRuleConfig, masterDecisionFlowNo })
  }

  const buildTestPayload = (dataSource) => ({
    ...buildParsePayload(),
    paramGroupList: buildParamGroupList(dataSource),
  })

  const getDisplayRuleNode = () =>
    isLegacyGraph
      ? buildRuleNodeFromFlowChart()
      : buildRuleTreeRequestBase({ getIndicatorRuleConfig, masterDecisionFlowNo }).displayRuleNode

  const handleParseIndicatorRuleParams = async () => {
    try {
      const parseApi = isLegacyGraph ? parseGraph : parseRuleTree
      const { body, code, message: msg } = await parseApi(buildParsePayload())
      if (code !== '0') {
        message.warning(msg || '解析规则参数失败')
        return []
      }
      return body?.paramDtoList || []
    } catch (error) {
      message.warning(error?.message || '解析规则参数失败')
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
          content: <pre className="code">{msg}</pre>,
          zIndex: 1100,
        })
        return dataSource
      }
      return dataSource.map((item, index) => ({
        ...item,
        result: body[index]?.resultVal ?? '',
        traceLog: buildTraceLogFromFlowResult(body[index]?.flowResult),
        ruleConfig: {
          ...ruleConfig,
          ruleNode: displayRuleNode,
          masterDecisionFlowNo,
        },
      }))
    } catch (error) {
      Modal.error({
        width: '50%',
        title: '测试失败',
        content: <pre className="code">{error?.message || '测试失败'}</pre>,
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
