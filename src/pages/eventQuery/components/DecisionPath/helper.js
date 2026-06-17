/**
 * @description 查找包含自身节点的父代节点
 * @param tree 需要查找的树数据
 * @param curKey 当前节点key
 * @param keyField 自定义 key 字段
 * @param node 找到的node 可以不传
 */

export function findTreeNode(tree, curKey, keyField, node = null) {
  tree.forEach((item) => {
    if (item[keyField] === curKey) {
      node = item
    }
    if (item.children && item.children.length) {
      const findChildren = findTreeNode(item.children, curKey, keyField, node)
      if (findChildren) {
        node = findChildren
      }
    }
  })
  return node
}
let typeEnum = {
  SELECT: '选择器',
  DF: '主决策流',
  DT: '决策子流',
  DI: '决策指标',
  IS: '识别流节点',
  RL: '深度规则集',
  DR: '深度规则',
}

/** configToExperimentMap 的 key 与树节点 typeCode 的对应，后续类型在此扩充 */
export const EXPERIMENT_CONFIG_KEY_BY_TYPE_CODE = {
  RL: 'ruleSet',
}

export function getExperimentForResource(typeCode, resourceNo, configToExperimentMap) {
  const mapKey = EXPERIMENT_CONFIG_KEY_BY_TYPE_CODE[typeCode]
  if (!mapKey || resourceNo == null || resourceNo === '') return null
  const item = configToExperimentMap?.[mapKey]?.[resourceNo]
  if (item?.no == null || String(item.no).trim() === '') return null
  return item
}

const calcHilightEdgesMap = (nodeResults, hilightEdgesMap = []) => {
  for (const key in nodeResults) {
    if (Object.prototype.hasOwnProperty.call(nodeResults, key)) {
      const element = nodeResults[key]
      let source,
        target = key
      if (key != 'START') {
        source = element.prevNodeId
        hilightEdgesMap.push({ source, target })
      }
    }
  }

  return hilightEdgesMap
}

/**
 *
 * @param { Array | Object } data 数据源
 * @param { Array } result 输出结果
 * 2025-04-17 添加parentId 原因:可能存在不同节点下的子节点一样，那么子节点key一样会造成收缩/展开时混乱，因此给每个节点在原有key基础上加上"|父节点id'
 */

export const generateTree = (
  parentId,
  data,
  result = [],
  routeList = [],
  rootMainFLowId = undefined,
  configToExperimentMap = {}
) => {
  if (Array.isArray(data)) {
    data.forEach(
      ({
        name,
        flowVersion,
        version,
        riskResult,
        conditionResult,
        realFlowType,
        flowId,
        nodeResults,
        ...rest
      }) => {
        if (realFlowType == 'identificationTree') {
          // 识别树
          let newItem = {
            title: `识别子流（${flowId}）`,
            type: '识别子流',
            key: flowId + '丨SF',
            // key:generateUUID(),
            id: flowId,
            version: flowVersion || version,
            typeCode: 'SF',
            hilightNodes: Object.keys(nodeResults),
            hilightEdgesMap: calcHilightEdgesMap(nodeResults, []),
            riskResult,
            rootMainFLowId,
            children: [],
          }
          result.push(newItem)

          if (nodeResults) {
            generateTree(
              flowId,
              nodeResults,
              newItem.children,
              routeList,
              rootMainFLowId,
              configToExperimentMap
            )
          }
        }
      }
    )
  } else {
    for (const key in data) {
      if (Object.hasOwnProperty.call(data, key)) {
        const element = data[key]
        if (
          key.startsWith('RO_') ||
          key.startsWith('RT_') ||
          key.startsWith('START') ||
          key.startsWith('AS_') ||
          key.startsWith('RS_') ||
          key.startsWith('DE_') ||
          key.startsWith('DI_')
        ) {
          // 左边树过滤节点
          if (key.startsWith('DI_')) {
            element.flowResults.forEach(({ nodeResults, parentFlowId, flowId, ...flow }) => {
              let hilightNodes,
                hilightEdgesMap = [],
                version
              let typeCode

              if (nodeResults) {
                hilightNodes = Object.keys(nodeResults)

                hilightEdgesMap = calcHilightEdgesMap(nodeResults, [])

                version = flow?.flowVersion
                typeCode = 'DI'
              }
              let newItem = {
                title: `${typeEnum[typeCode]}(${flowId})`,
                key: `${flowId}丨${typeCode}丨${parentId}`,
                id: flowId,
                version,
                parentFlowId,
                type: typeEnum[typeCode],
                typeCode,

                hilightNodes,
                hilightEdgesMap,
                rootMainFLowId,
              }
              newItem.nodeId = element.nodeId
              result.push(newItem)
            })
          } else {
            if (element.nodeResults) {
              generateTree(
                element.flowId || element.nodeId,
                element.nodeResults,
                [],
                routeList,
                rootMainFLowId,
                configToExperimentMap
              )
            }
            if (element.flowResults) {
              generateTree(
                element.flowId | element.nodeId,
                element.flowResults[0].nodeResults,
                [],
                routeList,
                rootMainFLowId,
                configToExperimentMap
              )
            }
            if (element.ruleSetResults) {
              generateTree(
                element.flowId | element.nodeId,
                element.ruleSetResults[0].ruleResults,
                [],
                routeList,
                rootMainFLowId,
                configToExperimentMap
              )
            }
            if (key.startsWith('RO_')) {
              routeList.push(element)
            }
          }
        } else {
          let hilightNodes,
            hilightEdgesMap = [],
            id,
            execEngine,
            title,
            version,
            parentFlowId
          let typeCode = key.split('_')[0]

          if (element.nodeResults) {
            hilightNodes = Object.keys(element.nodeResults)
            hilightEdgesMap = calcHilightEdgesMap(element.nodeResults, [])

            id = element.flowId
            version = element?.flowVersion
            typeCode = 'SELECT'
            execEngine = element.execEngine == 'async' ? '观察' : '正式'
          }
          if (element?.flowResults?.[0]?.nodeResults) {
            hilightNodes = Object.keys(element?.flowResults?.[0]?.nodeResults)
            hilightEdgesMap = calcHilightEdgesMap(element?.flowResults?.[0]?.nodeResults)

            id = element.flowResults?.[0]?.flowId
            version = element.flowResults?.[0]?.flowVersion
            parentFlowId = element.flowResults?.[0]?.parentFlowId
          }
          if (element.ruleSetResults) {
            hilightNodes = element?.ruleSetResults?.[0]?.ruleResults?.filter(
              (item) => item.conditionResult.finalResult
            )
            // debugger
            // hilightEdgesMap = calcHilightEdgesMap(element?.flowResults?.[0]?.nodeResults)

            id = element.ruleSetResults?.[0]?.name
            version = element.ruleSetResults?.[0]?.version
          }
          if (typeCode == 'IS') {
            id = element.nodeId
            version = element.flowResults?.[0]?.flowVersion
          }
          title = execEngine
            ? `${typeEnum[typeCode]}(${id})(${execEngine || ''})`
            : `${typeEnum[typeCode]}(${id})`

          let newItem = {
            title,
            key: `${id}丨${typeCode}丨${parentId}`,
            id,
            version,
            parentFlowId,
            type: typeEnum[typeCode],
            typeCode,
            hilightNodes,
            hilightEdgesMap,
            riskResult: element.riskResult,
            riskDomain: element?.riskDomain,
            children: [],
            execEngine: element.execEngine,
            rootMainFLowId,
          }
          if (typeCode == 'RL') {
            //遍历到深度规则集时，把数量显示出来
            const count = element.ruleSetResults[0]?.ruleResults?.filter((item) => {
              return item.riskResult != null
            })
            title += ` （命中数量:${count})`
            const experimentInfo = getExperimentForResource('RL', id, configToExperimentMap)
            newItem = {
              ...newItem,
              title: newItem.title,
              ruleResults: element.ruleSetResults[0]?.ruleResults || [],
              ...(experimentInfo ? { experimentInfo } : {}),
            }
          }
          if (typeCode == 'DT') {
            result.push(newItem)
          } else if (typeCode == 'DI') {
            newItem.nodeId = element.nodeId
            result.push(newItem)
          } else {
            result.unshift(newItem)
          }

          if (typeCode != 'DI') {
            if (element.nodeResults && typeCode != 'DT') {
              generateTree(
                element.flowId || element.nodeId,
                element.nodeResults,
                newItem.children,
                routeList,
                rootMainFLowId,
                configToExperimentMap
              )
            }
            if (element.flowResults && typeCode != 'DT') {
              if (typeCode == 'IS') {
                generateTree(
                  element.flowId || element.nodeId,
                  element.flowResults,
                  newItem.children,
                  routeList,
                  // newItem,
                  rootMainFLowId,
                  configToExperimentMap
                )
              } else {
                element.flowResults.forEach((flow) => {
                  let rootMainFLowId
                  if (flow.flowType == 'mainFlow') {
                    rootMainFLowId = flow.flowId
                  }
                  generateTree(
                    element.flowId || element.nodeId,
                    flow.nodeResults,
                    newItem.children,
                    routeList,
                    // newItem,
                    rootMainFLowId,
                    configToExperimentMap
                  )
                })
                newItem.children.forEach((item) => {
                  item.parent = newItem.id
                })
              }
            }

            if (element.ruleSetResults && typeCode != 'DT') {
              // console.log(element.ruleSetResults[0].ruleResults)
              generateTree(
                element.flowId,
                element.ruleSetResults[0].ruleResults,
                newItem.children,
                routeList,
                rootMainFLowId,
                configToExperimentMap
              )
            }
            if (typeCode == 'DT') {
              if (element.flowResults) {
                element.flowResults.forEach((flow) => {
                  // generateTree(flow.nodeResults, newItem.children,routeList)
                  generateTree(
                    flow.nodeId || flow.flowId,
                    flow.nodeResults,
                    [],
                    routeList,
                    rootMainFLowId,
                    configToExperimentMap
                  )
                })
              }
            }
          } else {
          }
        }
      }
    }
  }

  return [result, routeList]
}

export function findHilightIds(graphData, busiNodes, hilightEdgesMap) {
  const { nodes, edges } = graphData

  let hilightNodesIdMap = {} // 高亮节点id映射表
  const hilightNodesId = nodes
    .map(({ id, data }) => {
      if (data.nodeData.type == 'START') {
        hilightNodesIdMap['START'] = id
        return id
      } else {
        if (busiNodes.includes(data.busiData.name)) {
          hilightNodesIdMap[data.busiData.name] = id

          return id
        }
      }
    })
    .filter(Boolean)

  const hilightEdgesId = edges
    .map(({ id, source, target }) => {
      const hilightEdge = hilightEdgesMap?.filter((item) => {
        if (
          hilightNodesIdMap[item.source] == source.cell &&
          hilightNodesIdMap[item.target] == target.cell
        ) {
          return true
        }
      })
      if (hilightEdge.length > 0) {
        return id
      }
      // if (hilightNodesId.includes(source.cell) && hilightNodesId.includes(target.cell)) {
      //   return id
      // }
    })
    .filter(Boolean)

  return [...hilightNodesId, ...hilightEdgesId]
}

// selector/detail

// masterDecisionFlow/detail?flowNo=demo_flow_hotel&ruleVersion=
