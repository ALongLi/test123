import { generateid } from '@/components/AndOr/utility'
import { getData } from '@/components/Graph2/util'
import { treePrefixEnum } from '@/config/common'

const stripTreeValueCode = (valueCode = '', valueType) => {
  if (!valueCode || valueCode.indexOf('-') === -1) return valueCode
  const prefix = treePrefixEnum[valueType]
  if (prefix && valueCode.startsWith(`${prefix}-`)) {
    return valueCode.slice(prefix.length + 1)
  }
  const matched = Object.values(treePrefixEnum).find((p) => valueCode.startsWith(`${p}-`))
  return matched ? valueCode.slice(matched.length + 1) : valueCode
}

// 初始节点为开始节点

export default function graphData2domData(targetEdges, ruleNodes, nodes, edges, utils) {
  targetEdges.forEach((edge) => {
    const targetNode = nodes.find((node) => node.id === edge.target.cell)
    const { type } = targetNode.data.nodeData
    const { name, desc, expression } = targetNode.data.busiData

    console.log(targetNode)
    if (type === 'ASSIGN') {
      // 没有路由节点, 直接赋值节点
      const assignmentStatements = JSON.parse(expression).assignmentStatements
      utils.assignList.push(assignmentStatements)
      ruleNodes.push({
        name: generateid(),
        desc,
        collapsed: true,
        ruleNode: [],
        assignmentNode: {
          expression: assignmentStatements,
          name,
          desc,
        },
        type: 'ASSIGN',
      })
      // return assignList
    }
    // 处理默认节点
    const defaulTargetEdges = edges
      .filter((edge) => edge.source.cell === targetNode.id)
      .sort((a, b) => a.data.level - (b.data.level || 999))
    console.log('length', defaulTargetEdges.length)

    if (defaulTargetEdges.length == 0) return
    if (defaulTargetEdges.length == 1) {
      // 只有一个子节点, 则为赋值节点
      const assignNode = nodes.find((node) => node.id === defaulTargetEdges[0].target.cell)
      console.log('assignNode', assignNode.data.busiData)
      const { expression, name: assignName } = assignNode.data.busiData
      const { name, desc, expressionJson } = targetNode.data.busiData
      const assignmentStatements = expression ? JSON.parse(expression).assignmentStatements : []
      utils.assignList.push(assignmentStatements)
      ruleNodes.push({
        name: generateid(),
        desc,
        ruleNode: [],
        collapsed: true,
        expressionJson: getData(expressionJson),
        assignmentNode: {
          expression: assignmentStatements,
          // name: assignName,
          name: 'AS_' + assignName + generateid(),
        },
        type: 'ASSIGN',
      })
      // return assignList
      // 赋值节点
    } else {
      // 规则节点

      const { name, desc, expressionJson } = targetNode.data.busiData
      const nodeData = {
        name,
        desc,
        collapsed: true,
        // expressionJson: expressionJson ? JSON.parse(expressionJson) : '',
        expressionJson: getData(expressionJson),
        ruleNode: [],
        type: 'RULE',
      }
      ruleNodes.push(nodeData)
      graphData2domData(defaulTargetEdges, nodeData.ruleNode, nodes, edges, utils)
    }
    //   ruleNodes.push(targetNode)
  })
}

//提交时处理 配置信息 条件表达式提交
export const subtrfixGraphData = function (graphData) {
  if (!graphData.conditions) return graphData
  const logical = graphData?.logical
  let newConditions = graphData?.conditions?.map((item) => {
    return {
      ...item,
      logical: logical == 'AND' ? 'OR' : 'AND',
      conditions: item?.conditions
        ?.map((childItem) => {
          const { flagStatus, offlineObj, ...newItem } = childItem
          const { leftValue = '', leftType = '', operator = '', rightValue = '' } = newItem
          const newLeft = leftValue.indexOf('-') > -1 ? leftValue.split('-')[1] : leftValue //提交给后端时只截取横线(-)后

          return {
            ...newItem,
            leftValue: newLeft,
          }
        })
        .filter(Boolean),
    }
  })
  const res = {
    ...graphData,
    conditions: newConditions.filter((item) => item?.conditions?.length > 0) || [],
  }
  console.log('提交时的res----', res)
  return res
}
export function formatDomData(rootNode, initExprList = []) {
  const exprList = [...initExprList]
  rootNode.forEach((ruleNode) => {
    const { name, desc, expressionJson, assignmentNode, type } = ruleNode
    const submitGraphData = expressionJson && subtrfixGraphData(expressionJson)

    ruleNode.expressionJson = expressionJson && JSON.stringify(submitGraphData)
    if (expressionJson) {
      exprList.push({
        name,
        desc,
        expr: ruleNode.expressionJson,
      })
    }

    if (type === 'ASSIGN') {
      // 赋值节点·
      const { expression } = assignmentNode
      ruleNode.ruleNode = null
      // 决策表数据
      // expression.rightValue = JSON.stringify(rightValue)
      expression?.forEach((item) => {
        if (item.rightType == 'decision_table') {
          let { rightValue } = item
          while (typeof rightValue === 'string') {
            try {
              rightValue = JSON.parse(rightValue)
            } catch (error) {
              break
            }
          }
          if (rightValue?.inputs) {
            rightValue = {
              ...rightValue,
              inputs: rightValue.inputs.map((input) => ({
                ...input,
                valueCode: stripTreeValueCode(input?.valueCode, input?.valueType),
              })),
            }
          }
          item.rightValue = JSON.stringify(rightValue)
        }
      })
      ruleNode.assignmentNode.expression = JSON.stringify({
        assignmentStatements: expression,
      })
      // ruleNode.assignmentNode.name = 'AS_' + generateid()
      return ruleNode
    }
    if (type === 'RULE') {
      ruleNode.assignmentNode = null
      // 规则节点·
      if (ruleNode.ruleNode.length > 0) {
        formatDomData(ruleNode.ruleNode, exprList)
      }
    }
  })
  return {
    exprList,
    rootNode,
  }
}

export const generateCloneId = (rootNode) => {
  const key = generateid()

  rootNode.name = key
  rootNode.id = key
  if (rootNode.type === 'ASSIGN') {
    // 赋值节点·
    rootNode.assignmentNode.name = 'AS_' + generateid()
  }
  if (rootNode.ruleNode) {
    rootNode.ruleNode.forEach((item) => {
      generateCloneId(item)
    })
  }
}
export function formatBackDomData(rootNode, properties = {}, indicators) {
  rootNode.forEach((ruleNode) => {
    const { name, desc, expressionJson, assignmentNode, type } = ruleNode
    // const submitGraphData = expressionJson && subtrfixGraphData(expressionJson)
    ruleNode.expressionJson = getData(expressionJson, properties, indicators)
    ruleNode.collapsed = false
    if (type === 'ASSIGN') {
      // 赋值节点·
      ruleNode.collapsed = true

      const { name: assignName, expression } = assignmentNode
      const parseExpression = typeof expression === 'string' ? JSON.parse(expression) : expression
      ruleNode.assignmentNode.expression = parseExpression?.assignmentStatements || [{}]

      return ruleNode
    }
    if (type === 'RULE') {
      // 规则节点·
      formatBackDomData(ruleNode.ruleNode)
    }
  })
  return rootNode
}
// graphData2domData(targetEdges, ruleNodes)
// // console.log(targetEdges)
// console.log('ruleNodes', ruleNodes)
// console.log('ruleNodes.ruleNodes', ruleNodes[0].ruleNodes)

// if (targetNode.data.nodeData.type === 'ROUTE') {
// } else if (targetNode.data.nodeData.type === 'ROUTE_DEFAULT') {
