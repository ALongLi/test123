import ProForm, {
  DrawerForm,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
import ProTable from '@ant-design/pro-table'
import { Button, Card, Col, Drawer, Form, Input, Modal, Row, Select, Space, message } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'

const { warning, confirm } = Modal

import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import {
  getEnableFlowList,
  getRuleSetDetail,
  getRuleSetList,
  identiDetail,
  identiSave,
  isOpenDomain,
  getSelectorList,
  NodeDetail,
  flowNodeDetail,
} from '@/services/flow'
import { checkQualified } from '@/utils/common'
import { compareFlow } from '@/utils/flow'
import { layout2, layoutLong, NODE_NAME_TYPE } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import FlowChart from '@/components/FlowChart'
import ChildFlowView from '@/views/flow/component/childFlow'
import { compareNodeData, updateBusiData } from '@/utils/flow'
import { cloneDeep } from 'lodash-es'
import './index.scss'
import RuleConfig from '../../indicator/Detail/RuleConfig'
import { formatBackDomData } from '../../indicator/Detail/transform'
import { useAsyncEffect } from 'ahooks'
import { getAttrFeature, getOperators } from '@/services/graph'
import * as clogging from '@/utils/clogging'
import { replaceAndOrSubmit } from '@/views/StrategyManage/RuleSpeed/Details'

const initColumns = [
  {
    title: '规则编号',
    dataIndex: 'ruleNo',
    ellipsis: true,
  },
  {
    title: '规则名称',
    dataIndex: 'ruleDesc',
    ellipsis: true,
  },
  {
    title: '风险分',
    dataIndex: 'riskLevel',
    ellipsis: true,
  },
  {
    title: '风险码',
    dataIndex: 'decisionCodePaths',
    width: 200,
    render: (code) => {
      if (code != '-' && code.length > 0) {
        return <span className="whitespace-break-spaces">{code.join('\n\r')}</span>
      }
    },
  },
  {
    title: '操作',
    key: 'option',
    width: 60,
    render: (_, record) => {
      return [
        <>
          <a
            key="edit"
            href={`/strategy-manage/rule-depth/detailsView?ruleNo=${record.ruleNo}`}
            target="_blank"
            rel="noreferrer">
            查看
          </a>
        </>,
      ]
    },
  },
]

function Detail(props) {
  const { details, goto, nodeDetail } = props
  const { type, ruleNo, indicatorRuleNo } = props.query
  const ruleVersion = props.query.ruleVersion || details.treeVersion //url上带了ruleversion则取之，没有的话用details中的，觪决从主流进来没有version
  const [form] = Form.useForm()
  const formRef = useRef()
  const ruleFormRef = useRef()
  const drawFormRef = useRef()
  const andOrRef = useRef()
  const groupRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [graphVersion, seGraphVersion] = useState(() => 3) //路由节点显示的状态标识,默认是3，都不显示

  const [enableFlowList, setEnableFlow] = useState([])
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [ruleSetVisible, setRuleSetVisible] = useState(false) //规则集节点显示的状态标识
  const [metricVisible, setMetricSetVisible] = useState(false) //决策指标节点显示的状态标识
  const [ruleSetList, setRuleSetList] = useState({}) //规则集
  const [childFlowData, setChildFlowData] = useState({ type: '', id: '', details: {} })
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: {
      busiData: {
        name: '',
        desc: '',
        expressionJson: '',
      },
    },
  })
  const [saveLoading, setSaveLoading] = useState(false)
  const [tempSaveLoading, setTempSaveLoading] = useState(false)
  const [operResult, setOperResult] = useState([])
  const [attrList, setAttrList] = useState([]) //每个流下面的决策指标
  const [attrResult, setAttrResult] = useState({}) //每个流下面的决策指标
  useAsyncEffect(async () => {
    const operResult = await getOperators()
    setOperResult(operResult)
  }, [])

  useAsyncEffect(async () => {
    const attrResult = await getAttrFeature({
      masterDecisionFlowNo: details.masterDecisionFlowNo,
    })
    setAttrList(attrResult.list)
    setAttrResult(attrResult)
  }, [])
  const indicatorColumns = [
    {
      title: '指标规则名称',
      dataIndex: 'indicatorRuleNo',
      ellipsis: true,
      render: (val, record) => {
        const id = record.indicatorRuleNo
        return (
          <a
            onClick={async () => {
              const { graphVersion: version, ruleNode } = await flowNodeDetail({
                nodeId: currentNode.data.busiData.name,
                indicatorRuleNo: id,
                ruleNo,
                ruleVersion,
                type: 'identificationNode',
              })

              seGraphVersion(version)
              if (version == 1) {
                const indicatorNodes =
                  details.decisionIndicatorNodes?.filter((item) => {
                    return item.name == currentNode.data.busiData?.name
                  }) || []
                const indiDetail =
                  indicatorNodes[0]?.decisionIndicatorRules.filter((item) => {
                    return item.indicatorRuleNo == id
                  })[0] || {}
                setChildFlowData({
                  type: FLOW_TYPE.DECISION_METRICS,
                  id,
                  details: indiDetail,
                  ext: { ruleNo, ruleVersion, nodeCode: currentNode.data.busiData.name },
                })
              } else {
                const formatRuleNode = formatBackDomData(ruleNode || [])
                ruleFormRef.current.setFieldsValue({
                  ruleNode: formatRuleNode,
                })
              }
            }}>
            {id}
          </a>
        )
      },
    },
    {
      title: '描述',
      dataIndex: 'indicatorRuleDesc',
      ellipsis: true,
    },
    {
      title: '赋值指标',
      dataIndex: 'assignedIndicators',
      ellipsis: true,
      render: (_, record) => {
        return (
          <span className="whitespace-break-spaces">{record.assignedIndicators.join('\n\r')}</span>
        )
      },
    },
    {
      title: '操作',
      key: 'option',
      width: 180,
      render: (_, record, index) => {
        //const nodeCode = drawFormRef.current?.getFieldValue('name')
        const nodeCode = currentNode.data.busiData.name
        const indicatorRuleNo = record.indicatorRuleNo
        return [
          <>
            <a
              href={`/flow/indicator/detailsView?ruleNo=${details.treeNo}&ruleVersion=${ruleVersion}&nodeCode=${nodeCode}&indicatorRuleNo=${indicatorRuleNo}`}
              target="_blank"
              rel="noreferrer">
              查看
            </a>
            <a
              className="ml10"
              onClick={() => {
                const treeNo = form.getFieldValue('treeNo')
                if (type == 'edit') {
                  assignmentOpt(
                    'edit',
                    `flow/indicator/details?ruleNo=${treeNo}&nodeCode=${nodeCode}&indicatorRuleNo=${indicatorRuleNo}&type=edit`
                  )
                } else {
                  assignmentOpt(
                    'edit',
                    `flow/indicator/details?ruleNo=${treeNo}&nodeCode=${nodeCode}&indicatorRuleNo=${indicatorRuleNo}&type=edit`
                  )
                }
              }}>
              编辑
            </a>
            <a
              className="ml10"
              onClick={() => {
                if (type == 'copy') {
                  const treeNo = form.getFieldValue('treeNo')
                  assignmentOpt(
                    'copy',
                    `flow/indicator/details?ruleNo=${treeNo}&nodeCode=${nodeCode}&indicatorRuleNo=${indicatorRuleNo}&type=copy`
                  )
                } else {
                  assignmentOpt(
                    'copy',
                    `flow/indicator/details?ruleNo=${details.treeNo}&nodeCode=${nodeCode}&indicatorRuleNo=${indicatorRuleNo}&type=copy`
                  )
                }
              }}>
              复制
            </a>
            <a onClick={() => delAssignment(indicatorRuleNo)} className="ml10">
              删除
            </a>
          </>,
        ]
      },
    },
  ]
  useEffect(() => {
    ;(async () => {
      const result = await getRuleSetList()
      if (result.code == '0' && result.body) {
        result.body.forEach((item) => {
          item.label = `${item.key}(${item.desc})`
        })
        setRuleSetList(result.body)
      }
      const masterFlow = await getEnableFlowList()
      if (masterFlow.code == '0' && masterFlow.body) {
        masterFlow.body.forEach((item) => {
          item.label = `${item.key}(${item.desc})`
        })
        setEnableFlow(masterFlow.body)
      }

      const resultDomain = await isOpenDomain()
      let flow = new FlowChart({
        containerId: 'flow-strategy',
        type: FLOW_TYPE.RECOGNITION_TREE,
        graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
        //graphData: mock,
        //onNodeClick: this.handleNodeClick,
        nodesRule: {
          [NODE_TYPE.DECISION_METRICS]: {
            maxLimitForPath: resultDomain.body == false ? 0 : Infinity,
          },
        },
        onNodeDbClick: (nodeId, data) => nodeDbClick(nodeId, data, '', flow),
        onNodeEdit: (nodeId, data) => {
          nodeDbClick(nodeId, data, '', flow)
        },
        renderNodeContent: (nodeId, data) => {
          if (NODE_TYPE.ROUTE == data.nodeData.type) {
            return data.busiData.desc || '路由'
          } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
            return data.busiData.desc || 'default'
          } else if (NODE_TYPE.RULE_SET == data.nodeData.type) {
            return data.busiData.desc || '深度规则集'
          } else if (NODE_TYPE.DECISION_METRICS == data.nodeData.type) {
            // let indicatorRuleNoList = data.busiData.indicatorRuleNoList || []

            // //做兼容，原来节点上业务数据命名叫decisionIndicatorRules，后来改成了indicatorRuleNoList
            // if (indicatorRuleNoList.length == 0 && data.busiData.decisionIndicatorRules?.length > 0) {
            //   indicatorRuleNoList= data.busiData.decisionIndicatorRules
            // }
            let indicatorRuleNoList = data.busiData.decisionIndicatorRules || []
            if (data.busiData.desc) {
              return (
                <div className="pt10 pb10">
                  <div className="mt10 mb10">{data.busiData.desc}</div>
                  <div className="c-#006705 font-bold">指标明细</div>
                  {indicatorRuleNoList?.map((item, index) => {
                    return (
                      <a
                        className="block custom-event"
                        key={`indicatorList_${index}`}
                        // onClick={()=>regonclick(NODE_TYPE.RECOGNITION_SET,item.treeNo)}
                        onClick={() => {
                          nodeDbClick(nodeId, data, item.indicatorRuleNo, flow)
                        }}>
                        {`${item.indicatorRuleNo}`}
                      </a>
                    )
                  })}
                </div>
              )
            }
            return '决策指标'
          }
        },
      })
      setFlow(flow)
      updateBusiData(flow, nodeDetail)
    })()
  }, [])

  const ruleSetListChange = async (value) => {
    const result = await getRuleSetDetail({ ruleSetNo: value })
    if (result.code == '0') {
      const nodedata = Object.assign({}, currentNode)
      nodedata.data.busiData.dataSource = result.body
      setCurrentNode(nodedata)
    }
  }
  const nodeDbClick = async (nodeId, data, nodeItemId, flow) => {
    let rulesSetDetail = {}
    //去掉高亮
    flow.unHighlight && flow.unHighlight()
    switch (data.nodeData.type) {
      case NODE_TYPE.RULE_SET:
        if (data.busiData?.ruleSetNo) {
          rulesSetDetail = await getRuleSetDetail({ ruleSetNo: data.busiData.ruleSetNo })
          // const nodedata = Object.assign({}, currentNode)

          data.busiData.dataSource = rulesSetDetail.body || []
          setCurrentNode({ nodeId, data })
        } else {
          setCurrentNode({ nodeId, data })
        }
        setRuleSetVisible(true)
        break
      case NODE_TYPE.ROUTE:
        if (!formRef.current.getFieldValue('masterDecisionFlowNo')) {
          warning({
            title: '决策流不可为空',
            content: '路由节点中的决策指标,需先指定决策流才能获取',
          })
          return
        }
        setCurrentNode({ nodeId, data })
        setVisible(true)
        break
      case NODE_TYPE.DECISION_METRICS: {
        //重新取接口中的指标信息，塞到节点中
        if (data.busiData.decisionIndicatorRules?.length > 0) {
          const res = await NodeDetail({
            nodeId: data.busiData.name,
            ruleNo,
            ruleVersion,
            type: 'indicatorRule',
          })

          data.busiData.entities = res.entities
        } else {
          data.busiData.entities = []
        }

        setCurrentNode({ nodeId, data })
        if (nodeItemId) {
          //决策指标节点，点击了某个具体指标，则把对应数据筛出来
          const indicatorNodes =
            details.decisionIndicatorNodes?.filter((item) => {
              return item.name == data.busiData?.name
            }) || []
          const indiDetail =
            indicatorNodes[0]?.decisionIndicatorRules.filter((item) => {
              return item.indicatorRuleNo == nodeItemId
            })[0] || {}
          setChildFlowData({
            type: FLOW_TYPE.DECISION_METRICS,
            id: nodeItemId,
            details: indiDetail,
            ext: { ruleNo, ruleVersion, nodeCode: data.busiData.name },
          })
        } else {
          setChildFlowData({ type: FLOW_TYPE.DECISION_METRICS, id: '', details: {} })
        }
        setMetricSetVisible(true)
        break
      }
    }
  }

  const createParam = (values) => {
    let flowData = flowChart.getGraphData()
    //default节点因不能点击，给它赋予一些默认值
    let selectGroupNodeId = []
    flowData.nodes.forEach((item, index) => {
      const name = item.data.busiData.name
      const type = item.data.nodeData.type
      if (type == NODE_TYPE.SELECT_GROUP) {
        selectGroupNodeId.push(item.id)
      }
      if (NODE_TYPE.ROUTE_DEFAULT == type) {
        //路由节点保存时给默认数据
        flowChart.updateNodeData(item.id, {
          name: name ? name : `${NODE_NAME_TYPE.ROUTE_DEFAULT}_${Date.now()}_${index}`,
          desc: 'default',
          expressionJson: '',
        })
      }
    })
    if (!values.temporaryTag == true) {
      //非暂存状态要检查图中数据
      const verifyGraph = flowChart.verifyGraph()
      if (verifyGraph?.length) {
        let errTitle = [],
          errNodeIds = []
        verifyGraph.forEach((item) => {
          errTitle.push(item.errMsg)
          errNodeIds = errNodeIds.concat(item.nodeIds)
        })

        flowChart.highlight(errNodeIds)
        warning({
          title: `流组件校验错误`,
          content: <div className="whitespace-break-spaces">{errTitle.join('\n\r')}</div>,
          afterClose: () => {
            setSaveLoading(false)
          },
        })
        return
      }
    }

    flowData = flowChart.getGraphData()
    let flowParam = {
      startNode: {},
      routeNodes: [],
      defaultNodes: [],
      ruleSetNodes: [],
      decisionIndicatorNodes: [],
      flowEdges: [],
    }

    flowData.nodes.forEach((item) => {
      let ruleNoList = [],
        filterData = [],
        decisionIndicatorRules = []
      const {
        data: { busiData, nodeData },
      } = item
      switch (nodeData.type) {
        case NODE_TYPE.START:
          flowParam['startNode'] = {
            desc: nodeData.type,
            name: nodeData.type,
          }
          break
        case NODE_TYPE.ROUTE:
          flowParam['routeNodes'].push({ ...busiData })
          break
        case NODE_TYPE.ROUTE_DEFAULT:
          flowParam['defaultNodes'].push({ ...busiData })
          break
        case NODE_TYPE.RULE_SET:
          flowParam['ruleSetNodes'].push({ ...busiData })
          break
        case NODE_TYPE.DECISION_METRICS:
          //此处逻辑稍复杂，图中节点存不下太多数据，数组decisionIndicatorRules只存了indicatorRuleNo,desc,根据indicatorRuleNo重新到details中取出数据，塞回请求报文中
          busiData.decisionIndicatorRules?.forEach((item) => {
            ruleNoList.push(item.indicatorRuleNo)
          })
          //第一步找到这个节点
          filterData = details.decisionIndicatorNodes?.filter((nodeItem) => {
            return nodeItem.name == busiData.name
          })
          //第二步，筛选出节点中decisionIndicatorRules数据
          if (filterData && filterData[0]) {
            decisionIndicatorRules = filterData[0].decisionIndicatorRules.filter((item) => {
              return ruleNoList.includes(item.indicatorRuleNo)
            })
          }
          //第三步，组合报文
          flowParam['decisionIndicatorNodes'].push({
            name: busiData.name,
            desc: busiData.desc,
            decisionIndicatorRules,
          })
          break
      }
    })
    flowData.edges.forEach((item) => {
      const { id, data, source, target } = item
      const sourceData = flowChart.getNodeData(source.cell)
      const targetData = flowChart.getNodeData(target.cell)
      if (selectGroupNodeId.includes(source.cell) || selectGroupNodeId.includes(target.cell)) {
        //线连接的是选择框节点，这种线丢弃，用不到
        return
      }
      flowParam['flowEdges'].push({
        desc: id,
        instruct: data.level || '',
        name: id,
        source: source.cell == 'start' ? NODE_TYPE.START : sourceData.busiData.name, //source如果是开始节点的话，因为没有busiData,直接写死start
        target: targetData.busiData.name,
      })
    })

    const param = { ...values, ...flowParam, flowGraphJson: JSON.stringify(flowData) }
    if (type == 'edit') {
      param.id = details.id
    }

    return { param, flowData }
  }
  const addGroupNode = () => {
    const cells = flowChart.nodeManager.getSelectedCells()

    let errTitle = []
    const selectNodeId = cells.map((item) => {
      return item.id
    })
    cells.forEach((item) => {
      const data = item.getData()
      const isJoinGroup = item.getParent()
      if (['RULE_SET', 'START'].includes(data.nodeData.type)) {
        errTitle.push('开始节点、深度规则集节点不可加入组')
      }

      if (isJoinGroup) {
        errTitle.push(`节点${data.busiData.desc}已加入组，不可重复加入`)
      }
      if (['ROUTE', 'ROUTE_DEFAULT'].includes(data.nodeData.type)) {
        //路由节点
        const edges = flowChart.getGraphData().edges
        //const upNode=flowChart.nodeManager.getUpPathNodes(item.id,[],0)  //当前节点的上一级节点
        const upNode = edges
          .filter((edgeItem) => {
            return edgeItem.target.cell == item.id
          })
          .map((a) => {
            return a.source.cell
          })
        //当前节点的同级节点
        const brotherNode = edges
          .filter((edgeItem) => {
            return edgeItem.source.cell == upNode[0]
          })
          .map((a) => {
            return a.target.cell
          })
        brotherNode.forEach((broItem) => {
          if (!selectNodeId.includes(broItem)) {
            //判断当前路由节点，它的兄弟节点有没有框选范围中
            errTitle.push(`路由节点需框选同层级所有节点`)
          }
        })

        const child = flowChart.nodeManager.getSuccessors(item.id)
        if (child.length == 0) {
          errTitle.push('路由节点还未配置出度，不可框选')
        }
        if (child.length > 0 && !selectNodeId.includes(child[0].id)) {
          errTitle.push(`需将路由节点第一级分支一并选中`)
        }
      }
    })

    if (errTitle.length > 0) {
      Modal.warning({
        title: '框选错误',
        content: (
          <div>
            {errTitle.map((errItem) => {
              return <div>{errItem}</div>
            })}
          </div>
        ),
      })
      return
    }
    Modal.confirm({
      title: '给框选组件取个名称',
      content: (
        <div>
          <Input ref={groupRef} />
        </div>
      ),
      onOk: () => {
        //新增框选节点
        const title = groupRef.current.input.value
        if (!title.trim()) {
          message.warning('组名不可为空')
          return
        }
        const selected = flowChart.nodeManager.addGroupNode(title)
      },
    })
  }

  //暂存
  const tempSubmit = async () => {
    await formRef.current.validateFields()
    const values = formRef.current.getFieldsValue()
    setTempSaveLoading(true)
    submit({ ...values, temporaryTag: true })
  }
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    if (!values.temporaryTag == true) {
      setSaveLoading(true)
    }
    const { param, flowData } = createParam(values)
    if (!param) return
    try {
      let result = await identiSave(param)
      warning({
        title: `保存识别子流`,
        content: <>{result.code == '0' ? '操作成功' : result.message}</>,
        afterClose: () => {
          setTempSaveLoading(false)
          setSaveLoading(false)
          if (result.code == '0') {
            goto('/flow/recognition')
          }
        },
      })
      //Loading.hide()
    } catch (e) {
      clogging.custom({
        type: 'error',
        title: '保存识别子流出错',
        message: e.message,
      })
      //Loading.hide()
    }
  }
  // const refreshAssignment = async () => {
  //   if (!details.treeNo) return
  //   const nodedata = drawFormRef.current.getFieldsValue()
  //   const newCurrent = Object.assign({}, currentNode)
  //   const result = await identiDetail({ treeNo: details.treeNo, ruleVersion })
  //   if (result.code == '0') {
  //     const decisionIndicator = result.body.decisionIndicatorNodes?.filter((item) => {
  //       return item.name == nodedata.name
  //     })
  //     newCurrent.data.busiData.decisionIndicatorRules =
  //       decisionIndicator[0]?.decisionIndicatorRules || []
  //     setCurrentNode(newCurrent)
  //   }
  // }
  const delAssignment = async (indicatorRuleNo) => {
    const newCurrent = cloneDeep(currentNode)
    let rowIndex = undefined
    newCurrent.data.busiData?.decisionIndicatorRules?.forEach((item, index) => {
      if (item.indicatorRuleNo == indicatorRuleNo) {
        rowIndex = index
      }
    })
    newCurrent.data.busiData?.decisionIndicatorRules.splice(rowIndex, 1)
    newCurrent.data.busiData.entities.splice(rowIndex, 1)
    setCurrentNode(newCurrent)
  }
  const assignmentOpt = async (optType, linkUrl) => {
    const {
      nodeId,
      data: { busiData, nodeData },
    } = currentNode
    await drawFormRef.current.validateFields()
    let nodedata = drawFormRef.current.getFieldsValue()
    const baseFields = formRef.current.getFieldsValue()
    let errTitle = []
    if (!baseFields.treeNo) {
      errTitle.push('识别子流名称不可为空')
    }
    if (!baseFields.treeDesc) {
      errTitle.push('识别子流描述不可为空')
    }
    if (!baseFields.masterDecisionFlowNo) {
      errTitle.push('所属决策不可为空')
    }
    if (errTitle.length > 0) {
      warning({
        title: '缺少识别子流基础信息',
        content: <span className="whitespace-break-spaces">{errTitle.join('/n/r')}</span>,
        afterClose: () => {
          onClose()
        },
      })
      return
    }
    //新建指标时先把节点的内容存下来
    nodedata.name = nodedata.name
      ? nodedata.name
      : `${NODE_NAME_TYPE.DECISION_METRICS}_${Date.now()}`
    flowChart.updateNodeDataForRecogn(nodeId, {
      name: nodedata.name,
      desc: nodedata.desc,
      decisionIndicatorRules: currentNode.data.busiData?.decisionIndicatorRules || [],
    })
    const { param, flowData } = createParam({ ...baseFields, temporaryTag: true })
    let isCheck = compareFlow(param, details)
    const selectGroup = flowData.nodes.filter((item) => {
      return item.data.nodeData.type == NODE_TYPE.SELECT_GROUP
    })
    if (selectGroup.length > 0) {
      //带了选择框节点，无脑保存
      isCheck = false
    }

    if (['add', 'copy'].includes(type) || isCheck == false) {
      confirm({
        title: `保存识别子流`,
        content: `${optType == 'add' ? '新建' : '编辑'}决策指标时，需先暂存识别子流`,
        okText: '暂存',
        onOk: async () => {
          if (!param) return
          try {
            let result = await identiSave(param)
            warning({
              title: `保存识别子流`,
              content: <>{result.code == '0' ? '操作成功' : result.message}</>,
              afterClose: () => {
                //暂存后会生成新的草稿(之前无草稿状态)，此时ruleVersion要用草稿的
                if (result.code == '0') {
                  if (optType == 'add') {
                    goto(
                      `/flow/indicator/details?ruleNo=${baseFields.treeNo}&ruleVersion=${result.body}&nodeCode=${nodedata.name}`
                    )
                  } else if (optType == 'edit') {
                    goto(`/${linkUrl}&ruleVersion=${result.body}`)
                  } else if (optType == 'copy') {
                    goto(`/${linkUrl}&ruleVersion=${result.body}`)
                  }
                }
              },
            })
          } catch (e) {
            clogging.custom({
              type: 'error',
              title: '保存识别子流出错',
              message: e.message,
            })
            // Loading.hide()
          }
        },
      })
    } else {
      //没有变化直接跳转
      if (optType == 'add') {
        goto(
          `/flow/indicator/details?ruleNo=${baseFields.treeNo}&ruleVersion=${ruleVersion}&nodeCode=${nodedata.name}`
        )
      } else if (optType == 'edit') {
        goto(`/${linkUrl}&ruleVersion=${ruleVersion}`)
      } else if (optType == 'copy') {
        goto(`/${linkUrl}&ruleVersion=${ruleVersion}`)
      }
    }
  }

  // const getFlowData = () => {
  //   // const flowdata = myFlowRef.current.getFlowData()
  //   // console.log(flowdata)
  //   console.log('getGraphData', flowChart.getGraphData())
  //   const verifyGraph = flowChart.verifyGraph()
  //   console.log('verifyGraph', verifyGraph)
  // }
  const onView = async () => {
    await drawFormRef.current.validateFields(['ruleSetNo'])
    const param = drawFormRef.current.getFieldValue()
    window.open(`/strategy-manage/rule-depths/detailsView?ruleNo=${param.ruleSetNo}`)
  }
  const onEdit = async () => {
    await drawFormRef.current.validateFields(['ruleSetNo'])
    const param = drawFormRef.current.getFieldValue()
    window.open(`/strategy-manage/rule-depths/details?ruleNo=${param.ruleSetNo}&type=edit`)
  }
  const onCloseForOK = async () => {
    setVisible(false)
    setRuleSetVisible(false)
    setMetricSetVisible(false)
  }
  const onClose = async () => {
    let data = {}
    const param = drawFormRef.current.getFieldValue()
    const nodeDataType = currentNode.data.nodeData.type
    let originalNodeData = {}
    if (NODE_TYPE.ROUTE == nodeDataType) {
      const result = await andOrRef.current.getData()
      data = {
        desc: param.desc,
        expressionJson: result.graphJSON,
      }
      originalNodeData = currentNode
      if (result.code == '-1') {
        Modal.confirm({
          title: '条件校验不通过',
          content: <span className="whitespace-break-spaces">{result.message.join('\r\n')}</span>,
          okText: '检查一遍',
          cancelText: '放弃修改',
          onCancel: () => {
            setVisible(false)
            setRuleSetVisible(false)
            setMetricSetVisible(false)
          },
        })
        return
      }
    } else if (NODE_TYPE.RULE_SET == nodeDataType) {
      data = {
        desc: param.desc,
        ruleSetNo: param.ruleSetNo,
      }
      originalNodeData = currentNode
    } else if (NODE_TYPE.DECISION_METRICS == nodeDataType) {
      //决策指标节点
      data = {
        desc: param.desc,
        entities: currentNode.data.busiData.entities || [],
      }
      originalNodeData = {
        nodeId: currentNode.nodeId,
        data: flowChart.getNodeData(currentNode.nodeId),
      }
    }
    if (compareNodeData(data, originalNodeData)) {
      Modal.confirm({
        title: '缓存提醒',
        content: '检测到节点内容有变化，是否先缓存',
        okText: '确认',
        cancelText: '取消',
        onOk: async () => {
          onOK()
          // setVisible(false)
          // setRuleSetVisible(false)
          // setMetricSetVisible(false)
        },
        onCancel: () => {
          setVisible(false)
          setRuleSetVisible(false)
          setMetricSetVisible(false)
        },
        // centered: true,
      })
      return
    }

    setVisible(false)
    setRuleSetVisible(false)
    setMetricSetVisible(false)
    seGraphVersion(3)
  }
  const handleUpdataNodeData = replaceAndOrSubmit(async (params, replaceStr) => {
    if (replaceStr) {
      andOrRef.current.setData(replaceStr)
      return false
    }
    //更新节点中数据
    const nodeId = params.nodeId
    delete params.nodeId
    delete params.conditionExpression
    flowChart.updateNodeData(nodeId, params)
    onCloseForOK()
  })
  const onOK = async () => {
    //验证form表单中项
    const {
      nodeId,
      data: { nodeData },
    } = currentNode
    let result = {}
    const param = drawFormRef.current.getFieldValue()
    if ([NODE_TYPE.ROUTE_DEFAULT, NODE_TYPE.ROUTE].includes(nodeData.type)) {
      //路由节点的处理
      result = await andOrRef.current.getData()
      if (result.code == '-1') {
        warning({
          title: `条件表达式验证错误`,
          content: <div className="whitespace-break-spaces">{result.message.join('\n\r')}</div>,
        })
        return
      }
    }
    if (NODE_TYPE.ROUTE_DEFAULT == nodeData.type) {
      //更新节点中数据
      handleUpdataNodeData({
        name: param.name ? param.name : `${NODE_NAME_TYPE.ROUTE_DEFAULT}_${Date.now()}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
        conditionExpression: result.graphJSON,
        nodeId,
      })
    } else if (NODE_TYPE.ROUTE == nodeData.type) {
      //更新节点中数据
      handleUpdataNodeData({
        name: param.name ? param.name : `${NODE_NAME_TYPE.ROUTE}_${Date.now()}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
        conditionExpression: result.graphJSON,

        nodeId,
      })
    } else if (NODE_TYPE.RULE_SET == nodeData.type) {
      //规则集节点的处理
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.RULE_SET}_${Date.now()}`,
        desc: param.desc,
        ruleSetNo: param.ruleSetNo,
      })
      onCloseForOK()
    } else if (NODE_TYPE.DECISION_METRICS == nodeData.type) {
      //决策指标节点处理
      //let indicatorRuleNoList = []
      // currentNode.data.busiData?.decisionIndicatorRules?.forEach((item) => {
      //   const { indicatorRuleDesc, indicatorRuleNo } = item
      //   indicatorRuleNoList.push({ indicatorRuleDesc, indicatorRuleNo })
      // })
      flowChart.updateNodeDataForRecogn(nodeId, {
        ...currentNode.data.busiData,
        name: param.name ? param.name : `${NODE_NAME_TYPE.DECISION_METRICS}_${Date.now()}`,
        desc: param.desc,
        // decisionIndicatorRules: currentNode.data.busiData?.decisionIndicatorRules || [],
        //decisionIndicatorRules: indicatorRuleNoList, //最初是把整个指标规则节点所有数据塞进去，发现数据结构太复杂引起图形更新时错乱，改成只存指标规则编号
      })
      onCloseForOK()
    }
  }
  return (
    <div className={'fmDetails'}>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout2}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
        }}>
        <Card title="基础信息(识别子流)">
          <Row>
            <Col span={24}>
              <ProFormText
                name="treeNo"
                fieldProps={{
                  isreplace: 'true',
                }}
                label="识别子流名称"
                disabled={type == 'edit' ? true : false}
                placeholder="请输入识别子流名称"
                rules={[
                  { required: true, message: '请输入识别子流名称' },
                  { validator: checkQualified },
                ]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="treeDesc"
                label="识别子流描述"
                placeholder="请输入识别子流描述"
                rules={[{ required: true, message: '请输入识别子流描述' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                label="所属主决策流"
                showSearch
                options={enableFlowList}
                name="masterDecisionFlowNo"
                disabled={type == 'edit' ? true : false}
                rules={[{ required: true, message: '不能为空' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormTextArea
                label="备注信息"
                name="remark"
                placeholder="请输入选择器备注"
                rows={4}
                maxLength={256}
              />
            </Col>
          </Row>
        </Card>
        <Card title="配置信息" extra={<FlowDescView type={FLOW_TYPE.RECOGNITION_TREE} />}>
          <Row>
            <Col span={24} style={{ paddingBottom: '30px' }}>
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
            </Col>
          </Row>
        </Card>
        {type == 'edit' && (
          <Card>
            <Col span={24}>
              <ProFormTextArea
                label="变更描述:"
                name="comment"
                labelCol={{}}
                placeholder="请输入变更描述"
                rules={[{ required: true, message: '请输入变更描述' }]}
                rows={4}
                maxLength={256}
              />
            </Col>
          </Card>
        )}

        <div className={'fmDetails_footer'}>
          <div className={'fmDetails_footer_left'}></div>
          <Space>
            <Button type="primary" onClick={addGroupNode}>
              添加群组
            </Button>
            <Button type="primary" onClick={tempSubmit} loading={tempSaveLoading}>
              暂存
            </Button>
            <Button type="primary" htmlType="submit" loading={saveLoading}>
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/flow/recognition')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>

      <Drawer
        title="路由节点详情"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={onClose}
        open={visible}
        // bodyStyle={{ paddingBottom: 80 }}
        // extra={
        // }
      >
        <Form
          ref={drawFormRef}
          onFinish={onOK}
          initialValues={{
            ...currentNode.data.busiData,
          }}>
          <div className="font-bold mb10">基本信息</div>
          <Row gutter={16} className={'borderBottom1'}>
            <Col span={12}>
              <Form.Item name="name" label="节点名称">
                <Input readOnly placeholder="节点名称自动生成" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="desc"
                label="节点描述"
                rules={[{ required: true, message: '请输入节点描述' }]}>
                <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
              </Form.Item>
            </Col>
          </Row>
          <div className="font-bold mb10">配置信息</div>
          <Col span={24}>
            <NewAndOr
              data={currentNode.data.busiData.expressionJson}
              nodeType={currentNode?.data?.nodeData?.type}
              masterFlowNo={formRef.current?.getFieldValue('masterDecisionFlowNo')}
              configNo={ruleNo}
              configVersion={ruleVersion}
              configType="flowNode"
              highlightID={[]}
              andOrRef={andOrRef}
            />
          </Col>
          <div className="justify-end mt10 flex">
            <Button className="mr10" onClick={onClose}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              确定
            </Button>
          </div>
        </Form>
      </Drawer>

      <Drawer
        title="深度规则集节点详情"
        width={'40%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={onClose}
        open={ruleSetVisible}>
        <Form
          hideRequiredMark
          {...layoutLong}
          ref={drawFormRef}
          onFinish={onOK}
          initialValues={{
            ...currentNode.data.busiData,
          }}>
          <div className="font-bold mb10">基本信息</div>
          {/* <Row gutter={16} className={'borderBottom1'}> */}
          <Col span={24}>
            <Form.Item name="name" label="节点名称">
              <Input readOnly placeholder="节点名称自动生成" />
            </Form.Item>
          </Col>
          <Col span={24} className={'borderBottom1'}>
            <Form.Item
              name="desc"
              label="节点描述"
              rules={[{ required: true, message: '请输入节点描述' }]}>
              <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
            </Form.Item>
          </Col>
          {/* </Row> */}
          <div className="font-bold mb10">配置信息</div>
          {/* <div className="mb20">
            <a href="http://xxxxx">新建规则集</a>
          </div> */}
          <Col span={24}>
            <Form.Item label="深度规则集">
              <div className="flex items-center">
                <Form.Item
                  name="ruleSetNo"
                  style={{ width: '80%' }}
                  rules={[{ required: true, message: '请选择深度规则集' }]}>
                  <Select
                    placeholder="请选择深度规则集"
                    showSearch
                    options={ruleSetList}
                    onChange={ruleSetListChange}
                  />
                </Form.Item>
                <span className="ml10 mb24">
                  <a className="mr5" onClick={onView}>
                    查看
                  </a>
                  <a onClick={onEdit}>编辑</a>
                </span>
              </div>
            </Form.Item>
            {currentNode.data.busiData?.dataSource?.deepRules.length > 0 && (
              <>
                <div className="mb20">规则集详情</div>
                <ProTable
                  headerTitle=""
                  rowKey="ruleNo"
                  columns={initColumns}
                  manualRequest={false}
                  toolBarRender={false}
                  bordered
                  dataSource={currentNode.data.busiData.dataSource.deepRules}
                  search={false}></ProTable>
              </>
            )}
          </Col>
          <div className="justify-end mt10 flex absolute bottom-0 right-10px">
            <Button className="mr10" onClick={onClose}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              确定
            </Button>
          </div>
        </Form>
      </Drawer>

      <Drawer
        title="决策指标节点详情"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        layout="horizontal"
        labelAlign="right"
        // onClose={onClose}
        open={metricVisible}
        onClose={onClose}>
        <Form ref={drawFormRef} onFinish={onOK} initialValues={{
          ...currentNode.data.busiData,
        }}>
          <div className="font-bold mb10">基本信息</div>
          {/* <Row gutter={16} className={'borderBottom1'}> */}
          <Col span={24}>
            <Form.Item name="name" label="节点名称">
              <Input readOnly placeholder="节点名称自动生成" />
            </Form.Item>
          </Col>
          <Col span={24} className={'borderBottom1'}>
            <Form.Item
              name="desc"
              label="节点描述"
              rules={[{ required: true, message: '请输入节点描述' }]}>
              <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
            </Form.Item>
          </Col>
          {/* </Row> */}
          <div className="font-bold mb10">配置信息</div>
          <div className="mb20">
            <a onClick={() => assignmentOpt('add')}>新建指标规则</a>
          </div>
          <Col span={24}>
            <>
              <div className="mb20">指标规则详情</div>
              <ProTable
                headerTitle=""
                rowKey="indicatorRuleNo"
                columns={indicatorColumns}
                manualRequest={false}
                toolBarRender={false}
                bordered
                pagination={{ pageSize: 10 }}
                rowClassName={(record, index) => {
                  if (record.indicatorRuleNo == childFlowData.id) {
                    return 'indicatorRow1'
                  }
                  return 'indicatorRow2'
                }}
                dataSource={currentNode.data.busiData?.entities}
                search={false}></ProTable>
            </>
          </Col>
          {/* <ChildFlowView childFlowData={childFlowData} className="mt20" isShow={metricVisible} /> */}
          {graphVersion == 1 && (
            <ChildFlowView childFlowData={childFlowData} className="mt20" isShow={metricVisible} />
          )}

          <div
            style={{
              height: graphVersion == 2 ? '100%' : 0,
              overflow: 'hidden',
            }}>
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
              <RuleConfig
                initialProcessConditions={''}
                // label="配置信息"
                attrList={attrList}
                attrResult={attrResult}
                operResult={operResult}
                level={1}
                masterDecisionFlowNo={details?.masterDecisionFlowNo}
                assignList={currentNode.data.busiData?.assignList || []}
                eventPoint={details?.epNos?.[0] || details?.epNo || ''}
              />
            </ProForm>
          </div>
          <div className="justify-end mt10 flex absolute bottom-0 right-10px ">
            <Button className="mr10" onClick={onClose}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              确定
            </Button>
          </div>
        </Form>
      </Drawer>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    eventPoint,
    decisionCodeList: { treeData },
  } = state.common
  return { eventPoint, treeData }
}
export default connect(mapStateToProps)(Detail)
