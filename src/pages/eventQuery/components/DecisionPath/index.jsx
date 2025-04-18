import React, { useEffect, useRef } from 'react'
import { Col, Table, Row, Tree, Card, Modal, Tag, Radio, Segmented, message, Select, Input } from 'antd'
import { LeftCircleTwoTone, RightCircleTwoTone } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import ProDescriptions from '@ant-design/pro-descriptions'
import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import GraphView from '@/components/Graph2'
import './index.scss'
import './index.ctc.css'
import { resultCode } from '@/views/config/dataType'
import { generateTree, findTreeNode, findHilightIds } from './helper'
import {
  deciTreeDetail,
  detail,
  flowNodeDetail,
  identiDetail,
  masterFlowDetail,
  masterFlowIndicator
} from '@/services/flow'
import { useState } from 'react'

import { useAsyncEffect, useSetState } from 'ahooks'

import LinkButton from '@/components/LinkButton'

import { getDetail } from '@/services/strategy-manage/rule-depths'
import { getDetail as getRuleDetail } from '@/services/strategy-manage/rule-depth'
import RenderTitle from './RenderTitle'
import RuleConfig from '@/views/flow/indicator/Detail/RuleConfig'
import ProForm from '@ant-design/pro-form'
import { formatBackDomData } from '@/views/flow/indicator/Detail/transform'
import { getAttrFeature, getOperators } from '@/services/graph'
import AuthWrapper from '@/components/AuthWrapper'
import ChildFlowView from '@/views/flow/component/childFlow'

const segmentedOpt = [
  { label: '正式', value: 'sync' },
  { label: '观察', value: 'async' },
]
const SELECT = {
  desc: '选择器',
  descKey: 'selectorDesc',

  flowType: FLOW_TYPE.SELECTOR,
  query: (id, ruleVersion = '') => {
    return detail({
      selectorNo: id,
      ruleVersion,
      skipDomain: true,
    })
  },
}
// DF: '决策流',
// DT: '决策树',
// IS: '识别树',
// RL: '规则集',
// DR: '深度规则',
// }
const DF = {
  desc: '决策流',
  flowType: FLOW_TYPE.DECISION_FLOW,
  descKey: 'flowDesc',
  query: (id, ruleVersion = '') => {
    return masterFlowDetail({
      flowNo: id,
      ruleVersion,
      skipDomain: true,
    })
  },
}
const SF = {
  desc: '识别树',
  flowType: FLOW_TYPE.RECOGNITION_TREE,
  descKey: 'treeDesc',
  query: (id, ruleVersion = '') => {
    return identiDetail({
      treeNo: id,
      ruleVersion,
      skipDomain: true,
    })
  },
}
const DT = {
  desc: '决策树',
  flowType: FLOW_TYPE.DECISION_TREE,
  descKey: 'treeDesc',
  query: (id, ruleVersion = '') => {
    return deciTreeDetail({
      treeNo: id,
      ruleVersion,
      skipDomain: true,
    })
  },
}
const RL = {
  desc: '规则集',
  flowType: null,
  descKey: 'ruleSetDesc',
  // query: (id, ruleVersion = '',curNode) => {
  //   const ruleList=curNode.ruleResults
  //   return {
  //     body:{
  //       ...curNode,
  //       deepRules:curNode.ruleResults
  //     }
  //   }
  // },
  query: async (id, ruleVersion = '', curNode) => {
    //toolbar-cla是流图中创建的节点，规则集用不到，把它删了
    // var toolbar = document.getElementById('toolbar-cla')
    // toolbar.remove()
    let ruleNoMap = {}
    curNode.ruleResults?.forEach((item) => {
      ruleNoMap[item.name] = item
    })
    //数据由两部分组成：1.配置时的数据，2.执行时的数据executeResult为执行时的数据
    const result = await getDetail({
      ruleSetNo: id,
      ruleVersion,
      skipDomain: true,
    })
    if (result.code == '0') {
      result.body.deepRules?.forEach((item) => {
        item.executeResult = ruleNoMap[item.ruleNo]
      })
    }
    return result
  },
}
const DR = {
  desc: '深度规则',
  flowType: null,
  descKey: 'ruleDesc',
  query: (id, ruleVersion = '') => {
    return getRuleDetail({
      ruleNo: id,
      ruleVersion,
      skipDomain: true,
    })
  },
}
const DI = {
  desc: '决策指标',
  flowType: FLOW_TYPE.DECISION_METRICS,
  descKey: 'ruleDesc',
  query: (indicatorRuleNo, nodeId, id, ruleVersion = '') => {
    return flowNodeDetail({
      indicatorRuleNo,
      nodeId,
      ruleNo: id,
      ruleVersion,
      skipDomain: true,
      type: 'identificationNode',
    })
  },
}
const treeNodeType = {
  SELECT,
  DF,
  SF,
  DT,
  RL,
  DR,
  DI,
}

let propertiesMap, golobalNode
export default function Index(props) {
  const { details, properties, decisionFlowIndicators, decisionResult = [], finalRiskDomain } = props
  // const [details, setDetail] = useState(props.details)

  propertiesMap = properties
  const ruleFormRef = useRef()
  const treeDataRef = useRef()
  const [graphVersion, seGraphVersion] = useState(() => 3) //路由节点显示的状态标识,默认是3，都不显示

  const [descObj, setDescObj] = useState({})
  const userInfo = useSelector(({ common }) => common?.userInfo)

  const { authDomains, currentDomain } = userInfo

  const authDomainKeys = authDomains.map((item) => item.split('-')[0])
  // const authDomainKeys =test.filter((item)=>item!="dcard")

  const authDomainMap = authDomains.reduce((pre, next) => {
    let authItem = next.split('-')
    pre[authItem[0]] = `${authItem[1]}(${authItem[0]})`
    return pre
  }, {})
  const [domainVal, setDomainVal] = useState('')
  const [riskDomainList, setRiskDomainList] = useState([])
  const [dtKey, setDTkey] = useState({ sync: '', async: '' })

  const myGraphRef = useRef()
  const [riskObj, setRiskObj] = useState({})
  const [flowObj, setFlowObj] = useState(null)
  const [deepRules, setDeepRules] = useState(null)
  const [DRObj, setDRObj] = useState(null)
  const [node, setNode] = useState(null)
  const nodeRef = useRef()
  const [treeData, setTreeData] = useState({ sync: [], async: [] })
  const [domainsTreeData, setDomainsTreeData] = useState([])
  const [noDomainAuth, setNoDomainAuth] = useState(false)
  const [execEngine, setExecEngine] = useState('sync') //切换正式sync、观察async标识, 默认正式
  const [ruleHit, setRuleHit] = useState('hit') //切换全部all、选中标识hit, 默认命中
  // const [isModalVisible, setIsModalVisible] = useState(false)
  const [graphNodeObj, setGraphNodeObj] = useSetState({
    visible: false,
    decisionVisible: false,
    recognitionVisible: false,
    routerList: [],
    conditionExpression: '',
    highlightID: [],
    data: {},
  })
  const [isExpand, setExpand] = useState(false) //展开收缩标识，true展开,false收缩
  const [forceUpdateKey, setForceUpdateKey] = useState(0) //树切换正式/观察 + 切换风险域都默认展开，用key唯一标识
  // const treeData = generateTree(details, [])

  const [operResult, setOperResult] = useState([])
  const [attrList, setAttrList] = useState([]) //每个流下面的决策指标
  const [attrResult, setAttrResult] = useState({}) //每个流下面的决策指标
  const [indicator, setIndicator] = useState([]) //旧决策指标枚举

  useAsyncEffect(async () => {
    const operResult = await getOperators()
    setOperResult(operResult)
  }, [])

  // useAsyncEffect(async () => {
  //   console.log('details', details)
  //   const { syncdata, aSyncdata } = treeDataRef.current
  //   debugger
  //   const attrResult = await getAttrFeature({
  //     masterDecisionFlowNo: details.masterDecisionFlowNo,
  //   })
  //   setAttrList(attrResult.list)
  //   setAttrResult(attrResult)
  // }, [])

  const handleAttrFeature = async (masterDecisionFlowNo) => {
    const attrResult = await getAttrFeature({
      masterDecisionFlowNo: masterDecisionFlowNo,
    })
    setAttrList(attrResult.list)
    setAttrResult(attrResult)
  }
  const columns = [
    {
      title: '深度规则名称',
      dataIndex: 'ruleNo',
      render: (_, { ruleNo }) => {
        return <a href={`/strategy-manage/rule-depth/detailsView?ruleNo=${ruleNo}`} target="_blank">{ruleNo}</a>
      }
    },
    {
      title: '深度规则描述',
      dataIndex: 'ruleDesc',
      width: 200,
    },
    {
      title: '风险分',
      dataIndex: 'riskLevel',
      width: '100px',
      render: (_, record) => {
        return record.executeResult?.riskResult?.riskLevel
      },
    },
    {
      title: '风险码',
      dataIndex: 'decisionCodePaths',
      render: (_, record) => {
        return <span>{record.executeResult?.riskResult?.riskCodes?.join(',')}</span>
      },
    },
    {
      title: '操作',
      dataIndex: 'options',
      render: (_, record) => {
        return [
          <>
            <AuthWrapper auth={['nse_deep_rule:view', 'B00000047']}>
              <LinkButton
                key="edit"
                onClick={async () => {
                  console.log(record)
                  const {
                    executeResult: { version, conditionResult },
                    ruleNo,
                  } = record
                  const result = await getRuleDetail({
                    ruleNo: ruleNo,
                    ruleVersion: version,
                    skipDomain: true,
                  })
                  let highlightID = []
                  //筛选需高亮的节点ID
                  for (let item in conditionResult.conditionResults) {
                    highlightID.push(item) //把对像转为数组，执行过的都高亮
                  }
                  //
                  const conditionObj = JSON.parse(result.body?.conditionExpression)
                  conditionObj.conditions.forEach((item) => {
                    item.conditions.forEach((item2) => {
                      const { id, leftValue, leftType } = item2
                      if (highlightID.includes(id)) {
                        //执行过的，看下runtime值
                        item2.runtimeValue = propertiesMap?.[leftValue]
                      }
                    })
                  })
                  setGraphNodeObj({
                    ...graphNodeObj,
                    conditionExpression: JSON.stringify(conditionObj),
                    highlightID,
                    visible: true,
                  })
                  //
                }}>
                查看
              </LinkButton>
            </AuthWrapper>
          </>,
        ]
      },
    },
  ]
  const onSelect = async (item, execTreeData) => {
    if (item.length) {
      const prefix = item[0].split('_')
      if (['IS'].includes(prefix[0])) {
        //识别流节点不处理，
        return
      }
      // const execTreeData = treeData.filter((item) => ['sync', 'bypass'].includes(item.execEngine))

      const curNode = findTreeNode(execTreeData, item[0], 'key')
      debugger
      setNode(curNode)
      nodeRef.current = curNode
      setRiskObj(curNode?.riskResult)
      setDTkey({
        ...dtKey,
        [execEngine]: item[0],
      })
    }
  }
  const domainChange = (e) => {
    const val = e.target.value
    setDomainVal(val)
    if (authDomainKeys.includes(val)) {
      setNoDomainAuth(false)
    } else {
      setNoDomainAuth(true)
    }
    const checkedTreeData = domainsTreeData.filter((item) => item.riskDomain == val)
    const treeDataByCate = {
      sync: checkedTreeData.filter((item) => ['sync', 'bypass'].includes(item.execEngine)),
      async: checkedTreeData.filter((item) => ['async'].includes(item.execEngine))
    }
    setTreeData(treeDataByCate)

    setForceUpdateKey(prev => prev + 1)

  }

  // 递归获取所有节点 key
  const getAllKeys = (data) => {
    return data.reduce((keys, item) => {
      keys.push(item.key)
      if (item.children) {
        keys.push(...getAllKeys(item.children))
      }
      return keys
    }, [])
  }

  const renderTree = () => {
    if ([...treeData.sync, ...treeData.async].length == 0) return <></>
    const syncdata = treeData.sync
    const aSyncdata = treeData.async

    //放两个树组件，一个仅显示正式，另一个仅显示观察， 通过display切换显示隐藏
    return (
      <>
        <Tree
          key={forceUpdateKey}
          treeData={execEngine == 'sync' ? syncdata : aSyncdata}
          defaultExpandAll={true}
          selectedKeys={execEngine == 'sync' ? [dtKey.sync] : [dtKey.async]}
          titleRender={(nodeData) => {
            let isHitRL = false //是否存在命中
            if (nodeData.typeCode == 'RL') {
              const { ruleResults } = nodeData
              isHitRL = ruleResults.some(item => item.riskResult != null)
            }
            return <div
              style={isHitRL ? { backgroundColor: "#FFCC99" } : {}}
              onClick={() => onSelect([nodeData.key], execEngine == 'sync' ? syncdata : aSyncdata)}
            >{nodeData.title}</div>
          }}
        />
      </>
    )
  }

  const onTitleChange = (obj) => {
    if (node.typeCode == 'RL') {
      setRuleHit(obj.value)
    }
  }
  const filtRuleDetail = () => {
    //选中全部，直接返回数组
    if (ruleHit == 'all') {
      return deepRules
    } else {
      //选了命中，只返回有结果的
      return deepRules?.filter((item) => {
        return item.executeResult?.riskResult != null
      })
    }
  }
  useEffect(() => {
    ; (async () => {
      if (!node) return
      const curNode = node
      golobalNode = node
      setGraphNodeObj({
        curNode,
      })
      setRiskObj(curNode?.riskResult)
      const treeNodeHelp = treeNodeType[curNode?.typeCode]
      if (curNode?.typeCode == 'DI') {
        const { parentFlowId, id, nodeId } = node
        const parentNode = findTreeNode([...treeData.sync, ...treeData.async], parentFlowId + '丨SF', 'key')
        const {
          graphVersion: version,
          ruleNode,
          flowName,
          flowGraphJson
        } = (await treeNodeHelp?.query(id, nodeId, parentFlowId, parentNode?.version)) || {}
        seGraphVersion(version)

        if (version == 1) {
          // message.info('该节点还未转换暂不支持查看')
          // 找到当前节点的上游的主决策流 - 才能请求到赋值节点点击时的leftValue的枚举
          // const result = await masterFlowIndicator({ flowNo: 'platcredit_1_async_cqtz_mainflow' })
          // if (result.code == '0') {
          //   let indicatorList = []
          //   result.body.forEach((item) => {
          //     indicatorList.push({
          //       label: `${item.name}(${item.desc}) - ${item.dataType}`,
          //       value: item.name,
          //     })
          //   })
          //   setIndicator(indicatorList)
          //   console.log('决策流指标', indicatorList)
          //   console.log('新决策指标', attrResult)
          //   debugger
          // }

          if (treeNodeHelp.flowType) {
            if (flowObj) {
              flowObj.updateGraphData((flowGraphJson && JSON.parse(flowGraphJson)) || {})
              //更新完之后，再居中对齐全下
              flowObj.layout.adaptive()
              const hilightIds = findHilightIds(JSON.parse(flowGraphJson), curNode.hilightNodes)
              flowObj.highlight(hilightIds, { borderColor: '#fe941b' })
            } else {
              const flow = new FlowChart({
                containerId: 'flow-strategy',
                type: 'DECISION_METRICS',
                mode: 'view',
                // eslint-disable-next-line @typescript-eslint/no-empty-function
                onNodeEdit: () => { },
                onNodeClick: (nodeId, data) => {
                  let routeNode = graphNodeObj.routerList.filter(
                    (node) => data.busiData.name == node.nodeId
                  )
                  let highlightID = Object.keys(
                    routeNode?.[0]?.conditionResult?.conditionResults || {}
                  )
                  console.log('highlightID', highlightID)
                  switch (data.nodeData.type) {
                    case NODE_TYPE.ROUTE:
                    case NODE_TYPE.ROUTE_DEFAULT:
                      if (data.busiData.expressionJson) {
                        const conditionObj = JSON.parse(data.busiData.expressionJson)
                        conditionObj.conditions.forEach((item) => {
                          item.conditions.forEach((item2) => {
                            const { id, leftValue, leftType } = item2
                            if (highlightID.includes(id)) {
                              // 高亮的id，运行了，找到运行时的值
                              if (leftType == 'DECISION_INDICATOR') {
                                // 指标节点
                                const flowObj =
                                  decisionFlowIndicators.filter(
                                    (item) => item.flowId == golobalNode.parent
                                  )?.[0] || {}
                                item2.runtimeValue = flowObj?.indicators?.filter(
                                  (item) => item.name == leftValue
                                )?.[0]?.value
                              } else {
                                debugger
                                item2.runtimeValue = propertiesMap?.[leftValue]
                              }
                            }
                            if (node?.typeCode == 'DI') {  //决策指标的默认值直接从properties拿
                              debugger
                              item2.runtimeValue = propertiesMap?.[leftValue]
                            }
                          })
                        })
                        console.log('111conditionObj', conditionObj)

                        setGraphNodeObj({
                          visible: true,
                          conditionExpression: JSON.stringify(conditionObj),
                          highlightID: highlightID,
                          busiData: data.busiData,
                        })
                      }
                      break
                    case NODE_TYPE.DECISION_FLOW:
                      Modal.info({
                        width: 1000,
                        icon: null,
                        title: data.nodeData.name,
                        content: (
                          <Table
                            dataSource={[data.busiData]}
                            pagination={false}
                            columns={[
                              {
                                title: '决策流名称	',
                                dataIndex: 'flowNo',
                              },
                              {
                                title: '描述',
                                dataIndex: 'desc',
                              },
                              {
                                title: '操作',
                                dataIndex: 'codes',
                                render: (_, record) => {
                                  return [
                                    <>
                                      <LinkButton
                                        key="edit"
                                        href={`/flow/deciFlow/detailsView?ruleNo=${record.flowNo}`}
                                        onClick={() => {
                                          window.open(
                                            `/flow/deciFlow/detailsView?ruleNo=${record.flowNo}`
                                          )
                                        }}>
                                        查看
                                      </LinkButton>
                                    </>,
                                  ]
                                },
                              },
                            ]}
                          />
                        ),
                      })
                      break
                    case NODE_TYPE.RULE_SET:
                      Modal.info({
                        icon: null,
                        title: data.busiData.desc,
                        content: data.busiData.ruleSetNo,
                      })
                      break
                    case NODE_TYPE.RECOGNITION_SET:
                      setGraphNodeObj({
                        recognitionVisible: true,
                        busiData: data.busiData,
                      })
                      // window.open(
                      //   `/flow/recognition/detailsView?ruleNo=${data?.busiData?.identificationTreeNos?.[0]}`
                      // )
                      break
                    case NODE_TYPE.DECISION_TREE:
                      Modal.info({
                        width: 1000,
                        icon: null,
                        title: data.nodeData.name,
                        content: (
                          <Table
                            dataSource={[data.busiData]}
                            pagination={false}
                            columns={[
                              {
                                title: '决策子流名称	',
                                dataIndex: 'treeNo',
                              },
                              {
                                title: '描述',
                                dataIndex: 'desc',
                              },
                              {
                                title: '操作',
                                dataIndex: 'codes',
                                render: (_, record) => {
                                  return [
                                    <>
                                      <LinkButton
                                        key="edit"
                                        href={`/flow/deciTree/detailsView?ruleNo=${record.treeNo}`}
                                        onClick={() => {
                                          window.open(
                                            `/flow/deciTree/detailsView?ruleNo=${record.treeNo}`
                                          )
                                        }}>
                                        查看
                                      </LinkButton>
                                    </>,
                                  ]
                                },
                              },
                            ]}
                          />
                        ),
                      })
                      break
                    case NODE_TYPE.DECISION:
                      setGraphNodeObj({
                        decisionVisible: true,
                        busiData: data.busiData,
                      })
                      break
                  }
                },

                graphData: flowGraphJson,
                renderNodeContent: (nodeId, data) => {
                  if (NODE_TYPE.ROUTE == data.nodeData.type) {
                    return data.busiData.desc || '路由'
                  } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
                    return data.busiData.desc || 'default'
                  } else if (NODE_TYPE.DECISION_FLOW == data.nodeData.type) {
                    return data.busiData.desc || '主决策流'
                  }
                  if (NODE_TYPE.RECOGNITION_SET == data.nodeData.type) {
                    if (data.busiData.desc) {
                      let treeNoDescList = []
                      data.busiData?.recogniList?.forEach((item) => {
                        treeNoDescList.push(item.desc)
                      })
                      return (
                        <div className="pt10 pb10 pl10 pr10">
                          <div className="mt10 mb10">{data.busiData.desc}</div>
                          <div className="wsbs cB9B9B9" style={{ wordBreak: 'break-all' }}>
                            {treeNoDescList.join('\n\r')}
                          </div>
                        </div>
                      )
                    }
                    return '识别集'
                  } else if (NODE_TYPE.DECISION_TREE == data.nodeData.type) {
                    return data.busiData.desc || '决策子流'
                  }
                  if (NODE_TYPE.ROUTE == data.nodeData.type) {
                    return data.busiData.desc || '路由'
                  } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
                    return data.busiData.desc || 'default'
                  } else if (NODE_TYPE.RULE_SET == data.nodeData.type) {
                    return data.busiData.desc || '深度规则集'
                  } else if (NODE_TYPE.DECISION_METRICS == data.nodeData.type) {
                    return data.busiData.desc || '决策指标'
                  }
                  if (NODE_TYPE.DECISION == data.nodeData.type) {
                    return data.busiData.desc || '决策'
                  } else if (NODE_TYPE.ROUTE == data.nodeData.type) {
                    return data.busiData.desc || '路由'
                  } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
                    return data.busiData.desc || 'default'
                  } else if (NODE_TYPE.ASSIGN == data.nodeData.type) {
                    return data.busiData.desc || '赋值'
                  }
                },
              })
              const hilightIds = findHilightIds(flowGraphJson, curNode.hilightNodes)
              setFlowObj(flow)
              flow.highlight(hilightIds, {
                borderColor: '#fe941b',
              })
            }
          }
        } else {
          const formatRuleNode = formatBackDomData(ruleNode, properties)
          setTimeout(() => {
            ruleFormRef?.current?.setFieldsValue({
              ruleNode: formatRuleNode,
            })
          }, 100)
        }
        setDescObj({
          type: curNode.type,
          name: curNode.id,
          // executeType: body?.executeType,
          desc: flowName,
          // remark: body?.remark,
        })
        // 新增的决策指标节点
      } else {
        if (noDomainAuth) {
          return false
        }
        const { body } = (await treeNodeHelp?.query(curNode.id, curNode?.version, curNode)) || {}
        const flowGraphJson = (body.flowGraphJson && JSON.parse(body.flowGraphJson)) || {}
        setDescObj({
          type: curNode.type,
          name: curNode.id,
          executeType: body?.executeType,
          desc: body?.[treeNodeHelp.descKey],
          remark: body?.remark,
        })
        if (curNode.typeCode == 'RL') {
          setDeepRules(body?.deepRules)
          flowObj._graphRef.dispose()
          setFlowObj(null)
        }
        if (curNode.typeCode == 'DR') {
          const conditionObj = JSON.parse(body?.conditionExpression)
          conditionObj.conditions.forEach((item) => {
            item.conditions.forEach((item2) => {
              const { id, leftValue, leftType } = item2
              if (curNode.hilightNodes.includes(id)) {
                // 高亮的id，运行了，找到运行时的值
                if (leftType == 'DECISION_INDICATOR') {
                  // 指标节点
                  const flowObj =
                    decisionFlowIndicators.filter(
                      (item) => item.flowId == golobalNode.parent
                    )?.[0] || {}
                  item2.runtimeValue = flowObj?.indicators?.filter(
                    (item) => item.name == leftValue
                  )?.[0]?.value
                } else {
                  item2.runtimeValue = propertiesMap?.[leftValue]
                }
              }
            })
          })
          setDRObj({
            graphData: JSON.stringify(conditionObj),
            highlightID: curNode.hilightNodes,
          })
          flowObj._graphRef.dispose()
          setFlowObj(null)
        }
        if (treeNodeHelp.flowType) {
          if (flowObj) {
            flowObj.updateGraphData(flowGraphJson)
            //更新完之后，再居中对齐全下
            flowObj.layout.adaptive()
            const hilightIds = findHilightIds(flowGraphJson, curNode.hilightNodes)
            flowObj.highlight(hilightIds, { borderColor: '#fe941b' })
          } else {
            const flow = new FlowChart({
              containerId: 'flow-strategy',
              type: 'SELECTOR',
              mode: 'view',
              // eslint-disable-next-line @typescript-eslint/no-empty-function
              onNodeEdit: () => { },
              onNodeClick: (nodeId, data) => {
                console.log(graphNodeObj)
                let routeNode = graphNodeObj.routerList.filter(
                  (node) => data.busiData.name == node.nodeId
                )
                let highlightID = Object.keys(
                  routeNode?.[0]?.conditionResult?.conditionResults || {}
                )
                switch (data.nodeData.type) {
                  case NODE_TYPE.ROUTE:
                  case NODE_TYPE.ROUTE_DEFAULT:
                    if (data.busiData.expressionJson) {
                      const conditionObj = JSON.parse(data.busiData.expressionJson)
                      conditionObj.conditions.forEach((item) => {
                        item.conditions.forEach((item2) => {
                          const { id, leftValue, leftType } = item2
                          if (highlightID.includes(id)) {
                            console.log({ curNode, golobalNode, decisionFlowIndicators })
                            // 高亮的id，运行了，找到运行时的值
                            if (leftType == 'DECISION_INDICATOR') {
                              // 指标节点
                              const flowObj =
                                decisionFlowIndicators.filter(
                                  (item) => item.flowId == golobalNode.parent
                                )?.[0] || {}
                              item2.runtimeValue = flowObj?.indicators?.filter(
                                (item) => item.name == leftValue
                              )?.[0]?.value
                            } else {
                              item2.runtimeValue = propertiesMap?.[leftValue]
                            }
                          }
                          if (nodeRef?.current?.typeCode == 'DI') {  //决策指标的默认值直接从properties拿
                            item2.runtimeValue = propertiesMap?.[leftValue] + ''
                          }
                        })
                      })

                      setGraphNodeObj({
                        visible: true,
                        conditionExpression: JSON.stringify(conditionObj),
                        highlightID: highlightID,
                        busiData: data.busiData,
                      })
                    }
                    break
                  case NODE_TYPE.DECISION_FLOW:
                    Modal.info({
                      width: 1000,
                      icon: null,
                      title: data.nodeData.name,
                      content: (
                        <Table
                          dataSource={[data.busiData]}
                          pagination={false}
                          columns={[
                            {
                              title: '决策流名称	',
                              dataIndex: 'flowNo',
                            },
                            {
                              title: '描述',
                              dataIndex: 'desc',
                            },
                            {
                              title: '操作',
                              dataIndex: 'codes',
                              render: (_, record) => {
                                return [
                                  <>
                                    <LinkButton
                                      key="edit"
                                      href={`/flow/deciFlow/detailsView?ruleNo=${record.flowNo}`}
                                      onClick={() => {
                                        window.open(
                                          `/flow/deciFlow/detailsView?ruleNo=${record.flowNo}`
                                        )
                                      }}>
                                      查看
                                    </LinkButton>
                                  </>,
                                ]
                              },
                            },
                          ]}
                        />
                      ),
                    })
                    break
                  case NODE_TYPE.RULE_SET:
                    Modal.info({
                      icon: null,
                      title: data.busiData.desc,
                      content: data.busiData.ruleSetNo,
                    })
                    break
                  case NODE_TYPE.RECOGNITION_SET:
                    setGraphNodeObj({
                      recognitionVisible: true,
                      busiData: data.busiData,
                    })
                    // window.open(
                    //   `/flow/recognition/detailsView?ruleNo=${data?.busiData?.identificationTreeNos?.[0]}`
                    // )
                    break
                  case NODE_TYPE.DECISION_TREE:
                    Modal.info({
                      width: 1000,
                      icon: null,
                      title: data.nodeData.name,
                      content: (
                        <Table
                          dataSource={[data.busiData]}
                          pagination={false}
                          columns={[
                            {
                              title: '决策子流名称	',
                              dataIndex: 'treeNo',
                            },
                            {
                              title: '描述',
                              dataIndex: 'desc',
                            },
                            {
                              title: '操作',
                              dataIndex: 'codes',
                              render: (_, record) => {
                                return [
                                  <>
                                    <LinkButton
                                      key="edit"
                                      href={`/flow/deciTree/detailsView?ruleNo=${record.treeNo}`}
                                      onClick={() => {
                                        window.open(
                                          `/flow/deciTree/detailsView?ruleNo=${record.treeNo}`
                                        )
                                      }}>
                                      查看
                                    </LinkButton>
                                  </>,
                                ]
                              },
                            },
                          ]}
                        />
                      ),
                    })
                    break
                  case NODE_TYPE.DECISION:
                    setGraphNodeObj({
                      decisionVisible: true,
                      busiData: data.busiData,
                    })
                    break
                  case NODE_TYPE.ASSIGN: //决策指标点击
                    console.log(JSON.parse(data.busiData.expression))
                    let expression = JSON.parse(data.busiData.expression)
                    // 找leftValue的枚举，需要当前节点的主决策流 --'platcredit_1_async_cqtz_mainflow'

                    console.log('curnode', node)
                    Modal.info({
                      width: 1000,
                      icon: null,
                      title: '赋值节点',
                      content: (
                        <div style={{ marginTop: '24px' }}>
                          <Col span={24}>
                            {expression?.assignmentStatements?.map((item) => {
                              return (
                                <>
                                  {/* <div key={item.id} className="mb10 df aic"> */}
                                  <Row key={item.id} gutter={16} className="mb10">
                                    <Col span={12}>
                                      <span className="dib w70b">
                                        <Input
                                          labelInValue
                                          className="w100b"
                                          defaultValue={item.leftValue}
                                          placeholder="请选择识别节点"
                                          readOnly></Input>
                                      </span>
                                      <span className="ml16  " style={{ width: 'calc(30% - 16px)' }}>
                                        <Select
                                          defaultValue={item?.rightType || 'script'}
                                          placeholder="请选择赋值格式"
                                          className="w100b"
                                          open={false}>
                                          <Option value="script">脚本</Option>
                                          <Option value="decision_table">决策表</Option>
                                        </Select>
                                      </span>
                                    </Col>
                                    <Col span={8}>
                                      <span className="w100b">
                                        <Input
                                          placeholder="指标赋值"
                                          style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                                          defaultValue={item.rightValue}
                                          readOnly
                                        />
                                      </span>
                                    </Col>
                                  </Row>

                                  {/* </div> */}

                                  {item.rightType == 'decision_table' && item.rightValue.inputs && (
                                    <Row gutter={16} className="mb10">
                                      <Col span={12}>
                                        <Card size="small" title="决策表入参">
                                          <ProTable
                                            pagination={false}
                                            style={{ border: '1px solid #E5E5E5' }}
                                            options={false}
                                            search={false}
                                            toolBarRender={false}
                                            headerTitle=""
                                            rowKey={'key'}
                                            scroll={{ y: 500 }}
                                            columns={decisionTablecols}
                                            dataSource={item.rightValue.inputs}></ProTable>
                                        </Card>
                                      </Col>
                                      <Col span={8}>
                                        <Card size="small" title="决策表出参">
                                          <Select
                                            // labelInValue
                                            className="w100b"
                                            open={false}
                                            value={item.rightValue?.output}
                                            placeholder="请选择出参"
                                            options={item.rightValue?.fields}></Select>
                                        </Card>
                                      </Col>
                                    </Row>
                                  )}
                                </>
                              )
                            })}
                          </Col>
                        </div>
                      ),
                    })

                    break
                }
              },

              graphData: flowGraphJson,
              renderNodeContent: (nodeId, data) => {
                if (NODE_TYPE.ROUTE == data.nodeData.type) {
                  return data.busiData.desc || '路由'
                } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
                  return data.busiData.desc || 'default'
                } else if (NODE_TYPE.DECISION_FLOW == data.nodeData.type) {
                  return data.busiData.desc || '主决策流'
                }
                if (NODE_TYPE.RECOGNITION_SET == data.nodeData.type) {
                  if (data.busiData.desc) {
                    let treeNoDescList = []
                    data.busiData?.recogniList?.forEach((item) => {
                      treeNoDescList.push(item.desc)
                    })
                    return (
                      <div className="pt10 pb10 pl10 pr10">
                        <div className="mt10 mb10">{data.busiData.desc}</div>
                        <div className="wsbs cB9B9B9" style={{ wordBreak: 'break-all' }}>
                          {treeNoDescList.join('\n\r')}
                        </div>
                      </div>
                    )
                  }
                  return '识别集'
                } else if (NODE_TYPE.DECISION_TREE == data.nodeData.type) {
                  return data.busiData.desc || '决策子流'
                }
                if (NODE_TYPE.ROUTE == data.nodeData.type) {
                  return data.busiData.desc || '路由'
                } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
                  return data.busiData.desc || 'default'
                } else if (NODE_TYPE.RULE_SET == data.nodeData.type) {
                  return data.busiData.desc || '深度规则集'
                } else if (NODE_TYPE.DECISION_METRICS == data.nodeData.type) {
                  return data.busiData.desc || '决策指标'
                }
                if (NODE_TYPE.DECISION == data.nodeData.type) {
                  return data.busiData.desc || '决策'
                } else if (NODE_TYPE.ROUTE == data.nodeData.type) {
                  return data.busiData.desc || '路由'
                } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
                  return data.busiData.desc || 'default'
                } else if (NODE_TYPE.ASSIGN == data.nodeData.type) {
                  return data.busiData.desc || '赋值'
                }
              },
            })
            const hilightIds = findHilightIds(flowGraphJson, curNode.hilightNodes)
            setFlowObj(flow)
            flow.highlight(hilightIds, {
              borderColor: '#fe941b',
            })
          }
        }
      }
    })()
  }, [node?.key])

  useEffect(() => {
    const [domainsTreePath, routerList] = generateTree('', details, [])
    setGraphNodeObj({
      routerList,
    })
    setDomainsTreeData(domainsTreePath)
    // const domainList =  domainsTreePath.map((item) => item.riskDomain)
    const domainList = Array.from(new Set(domainsTreePath.map((item) => item.riskDomain)))

    const intersectionArr = domainList.filter((v) => authDomainKeys.includes(v))

    const domainListObj = domainList
      .map((key) => ({
        label: authDomainMap[key],
        value: key,
      }))
      .filter((item) => item.label)
    let curTreeData
    // 逻辑改掉了--改成初始选择出结果的那个风险域；如果出结果的风险域(可能多个风险域的决策分一样)包含当前风险域，则默认选择当前风险域
    if (domainList.includes(currentDomain?.code) && finalRiskDomain.includes(currentDomain?.code)) {
      setDomainVal(currentDomain?.code)
      curTreeData = domainsTreePath.filter((item) => item.riskDomain === currentDomain?.code)
    } else if (domainList.includes(finalRiskDomain?.[0])) { //选择出风险域结果的第一个风险域
      setDomainVal(finalRiskDomain[0])
      curTreeData = domainsTreePath.filter((item) => item.riskDomain === finalRiskDomain[0])
    } else if (intersectionArr.length > 0) {
      // 有权限的域，单不在当前域，则默认选择第一个
      setDomainVal(intersectionArr[0])
      curTreeData = domainsTreePath.filter((item) => item.riskDomain === intersectionArr[0])
    } else {
      // 没有权限的风险域数据,直接选择第一个
      curTreeData = [domainsTreePath[0]]
      setNoDomainAuth(true)
    }

    const treeDataByCate = {
      sync: curTreeData.filter((item) => ['sync', 'bypass'].includes(item.execEngine)),
      async: curTreeData.filter((item) => ['async'].includes(item.execEngine))
    }
    setTreeData(treeDataByCate)

    setRiskDomainList(domainListObj)
    // setTreeData(treeData),
    //默认展示选择器
    //设置左侧菜单默认选中项
    const syncdata = curTreeData.filter((item) => ['sync', 'bypass'].includes(item.execEngine))
    const aSyncdata = curTreeData.filter((item) => item.execEngine == 'async')
    treeDataRef.current = {
      syncdata,
      aSyncdata,
    }


    handleAttrFeature(syncdata[0]?.children?.[0]?.id)
    setDTkey({
      sync: syncdata[0]?.key,
      async: aSyncdata[0]?.key,
    })
    //end
    setNode(syncdata[0])
    nodeRef.current = syncdata[0]
    setRiskObj(syncdata[0]?.riskResult)
  }, [details])

  return (
    <>
      <Row>
        <Col
          span={12}
          style={{
            display: 'flex',
            marginBottom: '15px',
          }}>
          <Segmented
            options={segmentedOpt}
            className="segmented_content"
            onChange={(value) => {
              // console.log('正式/观察', value, dtKey[value])
              if (dtKey[value]) {
                const curNode = findTreeNode([...treeData.sync, treeData.async], dtKey[value], 'key')
                debugger
                setNode(curNode)
                nodeRef.current = curNode
                setRiskObj(curNode?.riskResult)
              }
              setRuleHit('hit') //规则集选中状态恢复初始(命中)
              setExecEngine(value)
              setForceUpdateKey(prev => prev + 1)
            }}
          />
        </Col>
        <Col
          span={12}
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
          }}>
          <Radio.Group
            value={domainVal}
            buttonStyle="solid"
            optionType="button"
            options={riskDomainList}
            onChange={domainChange}></Radio.Group>
        </Col>
        <Col
          style={{
            overflow: 'auto',
            height: '920px',
          }}
          className="gutter-row"
          span={isExpand == false ? 6 : 0}>
          {renderTree()}
          {/* <renderTree/> */}
        </Col>
        <Col className="gutter-row" span={isExpand == false ? 16 : 22}>
          {isExpand == false ? (
            <LeftCircleTwoTone className="fs24 pl20 fwb" onClick={() => setExpand(!isExpand)} />
          ) : (
            <RightCircleTwoTone className="fs24 pl20 fwb" onClick={() => setExpand(!isExpand)} />
          )}

          {!noDomainAuth && (
            <Card title="基础信息" bordered={false}>
              <ProDescriptions
                dataSource={descObj}
                column={node?.typeCode == 'SELECT' ? 4 : 3}
                columns={
                  node?.typeCode == 'SELECT'
                    ? [
                      {
                        title: '类型',
                        dataIndex: 'type',
                      },
                      {
                        title: '执行方式',
                        dataIndex: 'executeType',
                        valueEnum: { SYNC: '正式', ASYNC: '观察' },
                      },
                      {
                        title: '名称',
                        dataIndex: 'name',
                      },
                      {
                        title: '描述',
                        dataIndex: 'desc',
                      },
                      {
                        title: '备注',
                        dataIndex: 'remark',
                      },
                    ]
                    : [
                      {
                        title: '类型',
                        dataIndex: 'type',
                      },
                      {
                        title: '名称',
                        dataIndex: 'name',
                      },
                      {
                        title: '描述',
                        dataIndex: 'desc',
                      },
                      {
                        title: '备注',
                        dataIndex: 'remark',
                      },
                    ]
                }
              />
            </Card>
          )}
          {!noDomainAuth && (
            <Card
              title={
                <RenderTitle
                  oldLink={props.oldLink}
                  typeCode={node?.typeCode}
                  callback={onTitleChange}
                  ruleHit={ruleHit}
                />
              }
              bordered={false}>
              {/* {node?.typeCode != 'RL' && node?.typeCode != 'DR' && node?.typeCode != 'DI' && ( */}

              <div
                style={{
                  height:
                    node?.typeCode == 'RL' || node?.typeCode == 'DR' || (node?.typeCode == 'DI' && graphVersion == '2')
                      ? '0'
                      : '100%',
                  overflow: 'hidden',
                  position: 'relative',
                }}>
                <div
                  style={{
                    width: '100%',
                    height: '500px',
                    flex: 1,
                    display: 'flex',

                    border: '1px solid #eaeaea',
                  }}>
                  <div id="flow-strategy" style={{ flex: 1 }}></div>
                </div>
              </div>

              {/* // )} */}
              {node?.typeCode == 'RL' && (
                <Table
                  rowKey="ruleNo"
                  dataSource={filtRuleDetail()}
                  columns={columns}
                  pagination={false}></Table>
              )}
              {node?.typeCode == 'DR' && DRObj && (
                <>
                  <GraphView
                    id="graph-strategy-event"
                    graphRef={myGraphRef}
                    graphData={DRObj?.graphData}
                    highlightID={DRObj?.highlightID}
                    mode={'view'}
                    className="mih500 graphBorder w100b graph-strategy-event-container"
                  />
                  {/* {DRObj?.graphData}
                {DRObj?.highlightID} */}
                </>
                // <Table dataSource={deepRules} columns={columns}></Table>
              )}
              {node?.typeCode == 'DI' && graphVersion == 2 && (
                <ProForm
                  // form={form}
                  formRef={ruleFormRef}
                  // {...layout}
                  layout="horizontal"
                  labelAlign="right"
                  submitter={false}
                  // onFinish={submit}
                  initialValues={{
                    ...details,
                    // ruleNode: JSON.parse(
                    //   '[{"name":"规则1","id":"node_68E35157","type":"assignment","expressionJson":{"conditions":[{"alias":"条件A","conditions":[{"id":"node_AED67797","leftVal":"feature-lx1","leftType":"FEATURE","valueDataType":"long","operator":"eq","rightValue":"8"}]}],"logical":"or"},"collapsed":false,"logical":"or"},{"name":"默认执行规则","id":"node_071FA86B","type":"assignment","collapsed":false}]'
                    // ),
                  }}>
                  {graphVersion == 2 && (
                    <RuleConfig
                      initialProcessConditions={''}
                      // label="配置信息"
                      attrList={attrList}
                      attrResult={attrResult}
                      operResult={operResult}
                      mode={'view'}
                      hilightNodes={golobalNode.hilightNodes}
                      level={1}
                      masterDecisionFlowNo={details?.masterDecisionFlowNo}
                    // assignList={currentNode.data.busiData?.assignList || []}
                    />
                  )}
                </ProForm>
              )}
            </Card>
          )}
          {riskObj && node?.typeCode != 'DR' && (
            <Card title="决策信息" bordered={false}>
              <ProDescriptions
                dataSource={riskObj}
                column={3}
                columns={[
                  {
                    title: '决策结果',
                    dataIndex: 'riskResult',
                    valueEnum: Object.fromEntries(
                      decisionResult?.map((item) => [item.value, item.label])
                    ),
                  },
                  {
                    title: '决策分',
                    dataIndex: 'riskLevel',
                  },
                  {
                    title: '决策码',
                    dataIndex: 'riskCodes',
                  },
                ]}
              />
            </Card>
          )}
          {riskObj && node?.typeCode == 'DR' && (
            <Card title="决策信息" bordered={false}>
              <ProDescriptions
                dataSource={riskObj}
                column={3}
                columns={[
                  {
                    title: '风险分',
                    dataIndex: 'riskLevel',
                  },
                  {
                    title: '风险码',
                    dataIndex: 'riskCodes',
                  },
                ]}
              />
            </Card>
          )}
        </Col>
        <Modal
          title="路由节点"
          open={graphNodeObj.visible}
          destroyOnClose
          onOk={() => {
            // setIsModalVisible(false)
            setGraphNodeObj({ visible: false })
          }}
          width={1100}
          footer={null}
          onCancel={() => {
            // setIsModalVisible(false)
            setGraphNodeObj({ visible: false })
          }}>
          <GraphView
            id="graph-strategy-event-modal"
            graphData={graphNodeObj?.conditionExpression}
            highlightID={graphNodeObj?.highlightID}
            mode="view"
            masterFlowNo={graphNodeObj?.curNode?.parent}
            className="mih500 graphBorder w100b graph-strategy-event-container"
          />
        </Modal>
        <Modal
          title="决策节点"
          open={graphNodeObj.decisionVisible}
          onOk={() => {
            // setIsModalVisible(false)
            setGraphNodeObj({ decisionVisible: false })
          }}
          width={500}
          footer={null}
          onCancel={() => {
            // setIsModalVisible(false)
            setGraphNodeObj({ decisionVisible: false })
          }}>
          <ProDescriptions
            dataSource={graphNodeObj.busiData}
            column={1}
            columns={[
              {
                title: '决策结果',
                dataIndex: 'result',
                valueEnum: Object.fromEntries(
                  decisionResult?.map((item) => [item.value, item.label])
                ),
              },
              {
                title: '决策分',
                dataIndex: 'riskLevel',
              },
              {
                title: '决策码',
                dataIndex: 'codes',
                render: (item) => {
                  return item?.map((v) => {
                    return v && <Tag key={v}>{v}</Tag>
                  })
                },
              },
            ]}
          />
        </Modal>

        <Modal
          title="决策节点"
          open={graphNodeObj.recognitionVisible}
          onOk={() => {
            // setIsModalVisible(false)
            setGraphNodeObj({ recognitionVisible: false })
          }}
          width={1000}
          footer={null}
          onCancel={() => {
            // setIsModalVisible(false)
            setGraphNodeObj({ recognitionVisible: false })
          }}>
          <Table
            dataSource={graphNodeObj.busiData?.recogniList || []}
            pagination={false}
            columns={[
              {
                title: '识别子流名称	',
                dataIndex: 'treeNo',
              },
              {
                title: '描述',
                dataIndex: 'desc',
              },
              {
                title: '操作',
                dataIndex: 'codes',
                render: (_, record) => {
                  return [
                    <>
                      <LinkButton
                        key="edit"
                        href={`/flow/recognition/detailsView?ruleNo=${record.treeNo}`}
                        onClick={() => {
                          window.open(`/flow/recognition/detailsView?ruleNo=${record.treeNo}`)
                        }}>
                        查看
                      </LinkButton>
                    </>,
                  ]
                },
              },
            ]}
          />
        </Modal>
      </Row>
    </>
  )
}
// {"conditions":[{"alias":"","conditions":[{"id":"c_node1_row1","leftValue":"ztyx_0001","leftType":"FEATURE","operator":"eq","rightValue":"11"}],"logical":"OR"}],"logical":"AND"}c_node1_row1
