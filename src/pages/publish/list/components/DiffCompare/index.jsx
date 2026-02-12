import { diffColorMap } from '@/components/config'
import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import { ruleCompare } from '@/services/rename'
import { useSetState } from 'ahooks'
import { Col, Drawer, Form, Input, Row, Select, Table, TreeSelect } from 'antd'
import { cloneDeep, isEqual } from 'lodash-es'
import { useEffect, useRef, useState } from 'react'
import IndicatorRuleCompare from '../IndicatorRuleCompare'

export default function DiffCompare({ details, ruleNo, ruleVersion, ruleCartType }) {
  const leftFlowObjRef = useRef(null)
  const rightFlowObjRef = useRef(null)
  const drawFormLeftRef = useRef(null)
  const drawFormRightRef = useRef(null)
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [decisionFlowVisible, setDecisionFlowVisible] = useState(false) //决策流节点显示的状态标识
  const [ruleSetVisible, setRuleSetVisible] = useState(false) //规则集节点显示的状态标识
  const [decisionChildFlowVisible, setDecisionChildFlowVisible] = useState(false) //决策子流节点显示的状态标识
  const [decisionNodeVisible, setDecisionNodeVisible] = useState(false) //决策节点显示的状态标识
  const [recognitionSetVisible, setRecognitionSetVisible] = useState(false) //识别集节点显示的状态标识
  const [indicatorVisible, setIndicatorVisible] = useState(false) //决策指标节点显示的状态标识
  const [indicatorRuleVisible, setIndicatorRuleVisible] = useState(false) //指标规则抽屉显示的状态标识
  const [assignVisible, setAssignVisible] = useState(false) //赋值节点显示的状态标识

  const [indicatorRuleState, setIndicatorRuleState] = useSetState({
    indicatorRuleVisible: false,
    details: undefined,
  })

  const [clickNode, setClickNode] = useState({
    nodeId: '',
    leftData: { busiData: { name: '', desc: '', expressionJson: '' } },
    rightData: { busiData: { name: '', desc: '', expressionJson: '' } },
  })
  const { diffNodeIds, newNodeIds, deleteNodeIds } = details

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
              const { graphVersion: version, body } = await ruleCompare({
                indicatorRuleNo: id,
                ruleNo,
                ruleVersion,
                type: ruleCartType,
              })
              setIndicatorRuleState({
                indicatorRuleVisible: true,
                details: body,
              })
              setIndicatorRuleVisible(true)
              // seGraphVersion(version)
              // if (version == 1) {
              //   //决策指标节点，点击了某个具体指标，则把对应数据筛出来
              //   const indicatorNodes =
              //     details.decisionIndicatorNodes?.filter((item) => {
              //       return item.name == currentNode.data.busiData?.name
              //     }) || []
              //   const indiDetail =
              //     indicatorNodes[0]?.decisionIndicatorRules.filter((item) => {
              //       return item.indicatorRuleNo == id
              //     })[0] || {}
              //   setChildFlowData({
              //     type: FLOW_TYPE.DECISION_METRICS,
              //     id,
              //     details: indiDetail,
              //     ext: { ruleNo, ruleVersion, nodeCode: currentNode.data.busiData.name },
              //   })
              // } else {
              //   const formatRuleNode = formatBackDomData(ruleNode || [])
              //   ruleFormRef.current.setFieldsValue({
              //     ruleNode: formatRuleNode,
              //   })
              // }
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
    // {
    //   title: '赋值指标',
    //   dataIndex: 'assignedIndicators',
    //   ellipsis: true,
    //   render: (_, record) => {
    //     return <span className="wsbs">{record.assignedIndicators.join('\n\r')}</span>
    //   },
    // },
    // {
    //   title: '操作',
    //   key: 'option',
    //   width: 80,
    //   render: (_, record, index) => {
    //     //const nodeCode = drawFormRef.current?.getFieldValue('name')
    //     const nodeCode = clickNode.leftData.busiData.name || clickNode.rightData.busiData.name
    //     const indicatorRuleNo = record.indicatorRuleNo
    //     return [
    //       <>
    //         <a
    //           href={`/flow/indicator/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}&nodeCode=${nodeCode}&indicatorRuleNo=${indicatorRuleNo}`}
    //           target="_blank"
    //           rel="noreferrer">
    //           查看
    //         </a>
    //       </>,
    //     ]
    //   },
    // },
  ]

  const recognitionSetColumns = [
    {
      title: '识别子流名称',
      dataIndex: 'treeNo',
      ellipsis: true,
    },
    {
      title: '描述',
      dataIndex: 'desc',
      ellipsis: true,
    },
    // {
    //   title: '赋值指标',
    //   dataIndex: 'assignedIndicators',
    //   ellipsis: true,
    //   render: (_, record) => {
    //     return <span className="wsbs">{record.assignedIndicators.join('\n\r')}</span>
    //   },
    // },
    // {
    //   title: '操作',
    //   key: 'option',
    //   width: 80,
    //   render: (_, record, index) => {
    //     //const nodeCode = drawFormRef.current?.getFieldValue('name')
    //     const nodeCode = clickNode.leftData.busiData.name || clickNode.rightData.busiData.name
    //     const indicatorRuleNo = record.indicatorRuleNo
    //     return [
    //       <>
    //         <a
    //           href={`/flow/indicator/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}&nodeCode=${nodeCode}&indicatorRuleNo=${indicatorRuleNo}`}
    //           target="_blank"
    //           rel="noreferrer">
    //           查看
    //         </a>
    //       </>,
    //     ]
    //   },
    // },
  ]
  const nodeDbClick = async (nodeId, leftData, rightData, flow, nodeItemId) => {
    let rulesSetDetail = {}

    //去掉高亮
    // flow.unHighlight()
    // if (leftData.nodeData.type && rightData.nodeData.type) {
    // 说明是修改接口
    switch (rightData.nodeData.type) {
      case NODE_TYPE.RULE_SET:
        // if (rightData.busiData?.ruleSetNo) {
        //   rulesSetDetail = await getRuleSetDetail({ ruleSetNo: data.busiData.ruleSetNo })
        //   // const nodedata = Object.assign({}, clickNode)

        //   data.busiData.dataSource = rulesSetDetail.body || []
        //   setCurrentNode({ nodeId, data })
        // } else {
        //   setCurrentNode({ nodeId, data })
        // }
        if (diffNodeIds.includes(nodeId)) {
          // 说明是变更节点
          setClickNode({ nodeId, leftData, rightData })
          setRuleSetVisible(true)
        }

        break
      case NODE_TYPE.ROUTE:
      case NODE_TYPE.ROUTE_DEFAULT:
        if (diffNodeIds.includes(nodeId)) {
          // 说明是变更节点
          setClickNode({ nodeId, leftData, rightData })
          setVisible(true)
        }

        break

      case NODE_TYPE.DECISION_FLOW:
        if (diffNodeIds.includes(nodeId)) {
          // 说明是变更节点
          setClickNode({ nodeId, leftData, rightData })
          setDecisionFlowVisible(true)
        }

        break
      case NODE_TYPE.DECISION_METRICS: {
        //重新取接口中的指标信息，塞到节点中
        if (diffNodeIds.includes(nodeId)) {
          // 说明是变更节点
          setClickNode({ nodeId, leftData, rightData })
          setIndicatorVisible(true)
        }

        // const res = await NodeDetail({
        //   nodeId: data.busiData.name,
        //   ruleNo,
        //   ruleVersion,
        //   type: 'indicatorRule',
        // })
        // data.busiData.entities = res.entities

        // setCurrentNode({ nodeId, data })

        // if (nodeItemId) {
        //   //决策指标节点，点击了某个具体指标，则把对应数据筛出来
        //   const indicatorNodes =
        //     details.decisionIndicatorNodes?.filter((item) => {
        //       return item.name == data.busiData?.name
        //     }) || []
        //   const indiDetail =
        //     indicatorNodes[0]?.decisionIndicatorRules.filter((item) => {
        //       return item.indicatorRuleNo == nodeItemId
        //     })[0] || {}
        //   setChildFlowData({
        //     type: FLOW_TYPE.DECISION_METRICS,
        //     id: nodeItemId,
        //     details: indiDetail,
        //     ext: { ruleNo, ruleVersion, nodeCode: data.busiData.name },
        //   })
        // } else {
        //   setChildFlowData({ type: FLOW_TYPE.DECISION_METRICS, id: '', details: {} })
        // }
        // setMetricSetVisible(true)
        break
      }

      case NODE_TYPE.DECISION_TREE: {
        // 决策子流节点
        if (diffNodeIds.includes(nodeId)) {
          // 说明是变更节点
          setClickNode({ nodeId, leftData, rightData })
          setDecisionChildFlowVisible(true)
        }

        break
      }
      case NODE_TYPE.RECOGNITION_SET: {
        // 识别集节点
        if (diffNodeIds.includes(nodeId)) {
          // 说明是变更节点
          setClickNode({ nodeId, leftData, rightData })
          setRecognitionSetVisible(true)
        }

        break
      }
      case NODE_TYPE.DECISION: {
        // 决策节点
        leftData.busiData.pushActionCodes = leftData.busiData.pushActionCodes || []
        rightData.busiData.pushActionCodes = rightData.busiData.pushActionCodes || []

        setClickNode({ nodeId, leftData, rightData })
        setDecisionNodeVisible(true)

        break
      }
      case NODE_TYPE.ASSIGN:
        if (diffNodeIds.includes(nodeId)) {
          // 说明是变更节点
          let leftParamdata = Object.assign({}, leftData)
          let rightParamdata = Object.assign({}, rightData)
          if (leftData.busiData.expression) {
            //expression是传给服务端用的数据格式，assignList是页面中UI层用的数据格式
            const assignList = cloneDeep(leftData.busiData.expression.assignmentStatements)

            leftParamdata.busiData.assignList = assignList
          } else if (!leftData.busiData.assignList) {
            //如果是一个空的识别树节点时，默认给一个空数组
            leftParamdata.busiData.assignList = [
              { id: new Date().getTime(), leftValue: '', rightValue: '' },
            ]
          }

          if (rightData.busiData.expression) {
            //expression是传给服务端用的数据格式，assignList是页面中UI层用的数据格式
            const assignList = cloneDeep(rightData.busiData.expression.assignmentStatements)

            rightParamdata.busiData.assignList = assignList
          } else if (!leftData.busiData.assignList) {
            //如果是一个空的识别树节点时，默认给一个空数组
            rightParamdata.busiData.assignList = [
              { id: new Date().getTime(), leftValue: '', rightValue: '' },
            ]
          }
          setClickNode({ nodeId, leftData: leftParamdata, rightData: rightParamdata })
          setAssignVisible(true)
        }

        break
    }
  }

  const onClose = () => {
    setVisible(false)
    // setRuleSetVisible(false)
    // setMetricSetVisible(false)
    // seGraphVersion(3)
  }

  const onLeftView = async () => {
    const param = drawFormLeftRef.current.getFieldValue()
    window.open(`/strategy-manage/rule-depths/detailsView?ruleNo=${param.ruleSetNo}`)
  }

  const onRightView = async () => {
    const param = drawFormRightRef.current.getFieldValue()
    window.open(`/strategy-manage/rule-depths/detailsView?ruleNo=${param.ruleSetNo}`)
  }

  useEffect(() => {
    ;(async () => {
      const flow = new FlowChart({
        containerId: 'flow-strategy-left',
        type: FLOW_TYPE.RECOGNITION_TREE,
        graphData: (details.leftGraphJson && JSON.parse(details.leftGraphJson)) || {},
        //graphData: mock,
        //onNodeClick: this.handleNodeClick,
        mode: 'view',
        onNodeClick: (nodeId, data) => {
          const rightData = rightFlowObjRef.current.getNodeData(nodeId) || data //先模拟两边都有数据
          //遇到特定处理的节点(classname为custom-event),执行自定义的事件，其它情况默认展开侧边栏
          if (diffNodeIds.includes(nodeId)) {
            // 说明是变更节点
            nodeDbClick(nodeId, data, rightData, flow)
          }
        },
        onNodeEdit: (nodeId, data) => {
          // nodeDbClick(nodeId, data, flow)
        },
        renderNodeContent: (nodeId, data) => {
          if (NODE_TYPE.ROUTE == data.nodeData.type) {
            return data.busiData.desc || '路由'
          } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
            return data.busiData.desc || 'default'
          } else if (NODE_TYPE.RULE_SET == data.nodeData.type) {
            return data.busiData.desc || '深度规则集'
          } else if (NODE_TYPE.DECISION_METRICS == data.nodeData.type) {
            const decisionIndicatorRules = data.busiData.decisionIndicatorRules || []
            if (data.busiData.desc) {
              return (
                <div className="pt10 pb10">
                  <div className="mt10 mb10">{data.busiData.desc}</div>
                  <div className="c006705 fwb">指标明细</div>
                  {decisionIndicatorRules?.map((item, index) => {
                    return (
                      <a
                        className="db custom-event block"
                        key={`indicatorList_${index}`}
                        // onClick={()=>regonclick(NODE_TYPE.RECOGNITION_SET,item.treeNo)}
                        onClick={() => {
                          nodeDbClick(nodeId, data, flow, item.indicatorRuleNo)
                        }}>
                        {`${item.indicatorRuleNo}`}
                      </a>
                    )
                  })}
                </div>
              )
            }
            return '决策指标'
          } else if (NODE_TYPE.DECISION_FLOW == data.nodeData.type) {
            return data.busiData.desc || '主决策流'
          } else if (NODE_TYPE.RECOGNITION_SET == data.nodeData.type) {
            if (data.busiData.desc) {
              let treeNoDescList = []
              data.busiData?.recogniList?.forEach((item) => {
                treeNoDescList.push(item.desc)
              })
              return (
                <div className="pt10 pb10">
                  <div className="mt10 mb10">{data.busiData.desc}</div>
                  {/* <div className="wsbs cB9B9B9">{treeNoDescList.join('\n\r')}</div> */}
                  {data.busiData?.recogniList.map((item, index) => {
                    return (
                      <a
                        className="db custom-event block"
                        key={`treeNoDescList_${index}`}
                        // onClick={()=>regonclick(NODE_TYPE.RECOGNITION_SET,item.treeNo)}
                        onClick={() => {
                          nodeDbClick(nodeId, data, flow, item.treeNo)
                        }}>
                        {`${item.treeNo}`}
                      </a>
                    )
                  })}
                </div>
              )
            }
            return '识别集'
          } else if (NODE_TYPE.DECISION_TREE == data.nodeData.type) {
            return data.busiData.desc || '决策子流'
          } else {
            return data.busiData.desc
          }
        },
      })
      const { diffNodeIds, newNodeIds, deleteNodeIds } = details
      leftFlowObjRef.current = flow

      // 修改变更
      flow.highlight(diffNodeIds, {
        borderColor: diffColorMap[2],
      })

      // 删除节点
      flow.highlight(deleteNodeIds, {
        borderColor: diffColorMap[0],
      })

      // 新增节点
      flow.highlight(newNodeIds, {
        borderColor: diffColorMap[1],
      })
    })()
  }, [])

  useEffect(() => {
    ;(async () => {
      const flow = new FlowChart({
        containerId: 'flow-strategy-right',
        type: FLOW_TYPE.RECOGNITION_TREE,
        graphData: (details.rightGraphJson && JSON.parse(details.rightGraphJson)) || {},
        mode: 'view',
        onNodeClick: (nodeId, data) => {
          const leftData = leftFlowObjRef.current.getNodeData(nodeId) || data //先模拟两边都有数据
          //遇到特定处理的节点(classname为custom-event),执行自定义的事件，其它情况默认展开侧边栏
          if (diffNodeIds.includes(nodeId)) {
            // 说明是变更节点
            nodeDbClick(nodeId, leftData, data, flow)
          }
        },
        onNodeEdit: (nodeId, data) => {
          // nodeDbClick(nodeId, data, flow)
        },
        renderNodeContent: (nodeId, data) => {
          if (NODE_TYPE.ROUTE == data.nodeData.type) {
            return data.busiData.desc || '路由'
          } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
            return data.busiData.desc || 'default'
          } else if (NODE_TYPE.RULE_SET == data.nodeData.type) {
            return data.busiData.desc || '深度规则集'
          } else if (NODE_TYPE.DECISION_METRICS == data.nodeData.type) {
            const decisionIndicatorRules = data.busiData.decisionIndicatorRules || []
            if (data.busiData.desc) {
              return (
                <div className="pt10 pb10">
                  <div className="mt10 mb10">{data.busiData.desc}</div>
                  <div className="c006705 fwb">指标明细</div>
                  {decisionIndicatorRules?.map((item, index) => {
                    return (
                      <a
                        className="db custom-event block"
                        key={`indicatorList_${index}`}
                        // onClick={()=>regonclick(NODE_TYPE.RECOGNITION_SET,item.treeNo)}
                        onClick={() => {
                          nodeDbClick(nodeId, data, flow, item.indicatorRuleNo)
                        }}>
                        {`${item.indicatorRuleNo}`}
                      </a>
                    )
                  })}
                </div>
              )
            }
            return '决策指标'
          } else if (NODE_TYPE.DECISION_FLOW == data.nodeData.type) {
            return data.busiData.desc || '主决策流'
          } else if (NODE_TYPE.RECOGNITION_SET == data.nodeData.type) {
            if (data.busiData.desc) {
              let treeNoDescList = []
              data.busiData?.recogniList?.forEach((item) => {
                treeNoDescList.push(item.desc)
              })
              return (
                <div className="pt10 pb10">
                  <div className="mt10 mb10">{data.busiData.desc}</div>
                  {/* <div className="wsbs cB9B9B9">{treeNoDescList.join('\n\r')}</div> */}
                  {data.busiData?.recogniList.map((item, index) => {
                    return (
                      <a
                        className="db custom-event block"
                        key={`treeNoDescList_${index}`}
                        // onClick={()=>regonclick(NODE_TYPE.RECOGNITION_SET,item.treeNo)}
                        onClick={() => {
                          nodeDbClick(nodeId, data, flow, item.treeNo)
                        }}>
                        {`${item.treeNo}`}
                      </a>
                    )
                  })}
                </div>
              )
            }
            return '识别集'
          } else if (NODE_TYPE.DECISION_TREE == data.nodeData.type) {
            return data.busiData.desc || '决策子流'
          } else {
            return data.busiData.desc
          }
        },
      })

      const { diffNodeIds, newNodeIds, deleteNodeIds } = details
      console.log(diffNodeIds, newNodeIds, deleteNodeIds)
      rightFlowObjRef.current = flow

      flow.unHighlight()
      // 新增节点
      flow.highlight(newNodeIds, {
        borderColor: diffColorMap[1],
      })

      // 修改变更
      flow.highlight(diffNodeIds, {
        borderColor: diffColorMap[2],
      })
      // 删除节点
      flow.highlight(deleteNodeIds, {
        borderColor: diffColorMap[0],
      })

      // const nodes = JSON.parse(details.flowGraphJson).nodes
      // nodes.forEach((item) => {
      //   const {
      //     data: {
      //       busiData: { name, desc },
      //       nodeData,
      //     },
      //     id,
      //   } = item
      //   if (nodeData.type != NODE_TYPE.DECISION_METRICS) return
      //   //识别树和决策指标规则是多个页面操作，需要把服务端数据回填到识别树中的决策节点
      //   const decisionIndicator = details.decisionIndicatorNodes.filter((item, index) => {
      //     return item.name == name
      //   })
      //   flow.updateNodeData(id, {
      //     name,
      //     desc,
      //     decisionIndicatorRules: decisionIndicator[0]?.decisionIndicatorRules || [],
      //   })
      // })

      // setFlow(flow)
      // updateBusiData(flow, nodeDetail)
    })()
  }, [])
  return (
    <>
      <Row>
        <Col span={12} style={{ paddingBottom: '30px' }}>
          {/* 画布自适应 */}
          <div
            style={{
              width: '100%',
              height: '500px',
              flex: 1,
              display: 'flex',
              border: '1px solid #eaeaea',
            }}>
            <div id="flow-strategy-left" style={{ flex: 1 }}></div>
          </div>
        </Col>
        <Col span={12} style={{ paddingBottom: '30px' }}>
          {/* 画布自适应 */}
          <div
            style={{
              width: '100%',
              height: '500px',
              flex: 1,
              display: 'flex',
              border: '1px solid #eaeaea',
            }}>
            <div id="flow-strategy-right" style={{ flex: 1 }}></div>
          </div>
        </Col>
      </Row>
      <Drawer
        title="路由节点差异（左生产，右旁路）"
        width={'85%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={onClose}
        open={visible}>
        <Row gutter={24}>
          <Col span={12}>
            <Form
              ref={drawFormLeftRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.leftData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                    validateStatus={
                      clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                        ? 'warning'
                        : 'success'
                    }
                    rules={[{ required: true, message: '请输入节点描述' }]}>
                    <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                  </Form.Item>
                </Col>
              </Row>
              <div className="fwb mb10">配置信息</div>
              <Col span={24} style={{ overflowY: 'auto' }}>
                <NewAndOr
                  data={JSON.stringify(clickNode.leftData.busiData.expressionJson)}
                  nodeType={clickNode?.leftData?.nodeData?.type}
                  masterFlowNo={details.masterDecisionFlowNo}
                  // configNo={ruleNo}
                  // configVersion={ruleVersion}
                  configType="flowNode"
                  showTips={false}
                  highlightID={[]}
                  mode="diff"
                />
              </Col>
              {/* <div className="justify-end mt10 flex">
                <Button className="mr10" onClick={onClose}>
                  取消
                </Button>
              </div> */}
            </Form>
          </Col>
          <Col span={12}>
            <Form
              // ref={drawFormLeftRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.rightData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                    validateStatus={
                      clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                        ? 'warning'
                        : 'success'
                    }>
                    <Input style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              <div className="fwb mb10">配置信息</div>
              <Col span={24} style={{ overflowY: 'auto' }}>
                <NewAndOr
                  data={JSON.stringify(clickNode.rightData.busiData.expressionJson)}
                  nodeType={clickNode?.rightData?.nodeData?.type}
                  masterFlowNo={details.masterDecisionFlowNo}
                  // configNo={ruleNo}
                  // configVersion={ruleVersion}
                  configType="flowNode"
                  showTips={false}
                  highlightID={[]}
                  mode="diff"
                />
              </Col>
              {/* <div className="justify-end mt10 flex">
                <Button className="mr10" onClick={onClose}>
                  取消
                </Button>
              </div> */}
            </Form>
          </Col>
        </Row>
      </Drawer>

      <Drawer
        title="深度规则集节点差异（左生产，右旁路）"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={() => {
          setRuleSetVisible(false)
        }}
        open={ruleSetVisible}>
        <Row gutter={24}>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormLeftRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.leftData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Form.Item label="深度规则集">
                  <div className="flex items-center">
                    <Form.Item
                      name="ruleSetNo"
                      style={{ width: '90%' }}
                      validateStatus={
                        clickNode.leftData.busiData.ruleSetNo !=
                        clickNode.rightData.busiData.ruleSetNo
                          ? 'warning'
                          : 'success'
                      }
                      rules={[{ required: true, message: '请选择深度规则集' }]}>
                      <Select
                        placeholder="请选择深度规则集"
                        showSearch
                        // options={ruleSetList}
                        disabled
                        // onChange={ruleSetListChange}
                      />
                    </Form.Item>
                    {/* <span className="ml10 mb-[24px] w10b">
                      <a className="mr5" onClick={onLeftView}>
                        查看
                      </a>
                    </span> */}
                  </div>
                </Form.Item>
              </Col>
            </Form>
          </Col>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormRightRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.rightData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Form.Item label="深度规则集">
                  <div className="flex items-center">
                    <Form.Item
                      name="ruleSetNo"
                      style={{ width: '90%' }}
                      validateStatus={
                        clickNode.leftData.busiData.ruleSetNo !=
                        clickNode.rightData.busiData.ruleSetNo
                          ? 'warning'
                          : 'success'
                      }
                      rules={[{ required: true, message: '请选择深度规则集' }]}>
                      <Select
                        placeholder="请选择深度规则集"
                        showSearch
                        // options={ruleSetList}
                        disabled
                        // onChange={ruleSetListChange}
                      />
                    </Form.Item>
                    {/* <span className="ml10 mb-[24px] w10b">
                      <a className="mr5" onClick={onRightView}>
                        查看
                      </a>
                    </span> */}
                  </div>
                </Form.Item>
              </Col>
            </Form>
          </Col>
        </Row>
      </Drawer>

      <Drawer
        title="决策子流差异（左生产，右旁路）"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={() => {
          setDecisionChildFlowVisible(false)
        }}
        open={decisionChildFlowVisible}>
        <Row gutter={24}>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormLeftRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.leftData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Form.Item label="决策子流">
                  <div className="flex items-center">
                    <Form.Item
                      name="treeNo"
                      style={{ width: '90%' }}
                      validateStatus={
                        clickNode.leftData.busiData.treeNo != clickNode.rightData.busiData.treeNo
                          ? 'warning'
                          : 'success'
                      }
                      rules={[{ required: true, message: '' }]}>
                      <Select
                        placeholder=""
                        showSearch
                        // options={ruleSetList}
                        disabled
                        // onChange={ruleSetListChange}
                      />
                    </Form.Item>
                    {/* <span className="ml10 mb-[24px] w10b">
                      <a className="mr5" onClick={onLeftView}>
                        查看
                      </a>
                    </span> */}
                  </div>
                </Form.Item>
              </Col>
            </Form>
          </Col>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormRightRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.rightData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Form.Item label="决策子流">
                  <div className="flex items-center">
                    <Form.Item
                      name="treeNo"
                      style={{ width: '90%' }}
                      validateStatus={
                        clickNode.leftData.busiData.treeNo != clickNode.rightData.busiData.treeNo
                          ? 'warning'
                          : 'success'
                      }>
                      <Select
                        showSearch
                        // options={ruleSetList}
                        disabled
                        // onChange={ruleSetListChange}
                      />
                    </Form.Item>
                    {/* <span className="ml10 mb-[24px] w10b">
                      <a className="mr5" onClick={onRightView}>
                        查看
                      </a>
                    </span> */}
                  </div>
                </Form.Item>
              </Col>
            </Form>
          </Col>
        </Row>
      </Drawer>
      <Drawer
        title="主决策流差异（左生产，右旁路）"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={() => {
          setDecisionFlowVisible(false)
        }}
        open={decisionFlowVisible}>
        <Row gutter={24}>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormLeftRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.leftData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Form.Item
                  label="主决策流"
                  validateStatus={
                    clickNode.leftData.busiData.flowNo != clickNode.rightData.busiData.flowNo
                      ? 'warning'
                      : 'success'
                  }>
                  <div className="flex items-center">
                    <Form.Item
                      name="flowNo"
                      style={{ width: '90%' }}
                      validateStatus={
                        clickNode.leftData.busiData.flowNo != clickNode.rightData.busiData.flowNo
                          ? 'warning'
                          : 'success'
                      }
                      rules={[{ required: true, message: '请选择深度规则集' }]}>
                      <Select
                        showSearch
                        // options={ruleSetList}
                        disabled
                        // onChange={ruleSetListChange}
                      />
                    </Form.Item>
                    {/* <span className="ml10 mb-[24px] w10b">
                      <a className="mr5" onClick={onLeftView}>
                        查看
                      </a>
                    </span> */}
                  </div>
                </Form.Item>
              </Col>
            </Form>
          </Col>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormRightRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.rightData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Form.Item label="主决策流">
                  <div className="flex items-center">
                    <Form.Item
                      name="flowNo"
                      style={{ width: '90%' }}
                      validateStatus={
                        clickNode.leftData.busiData.flowNo != clickNode.rightData.busiData.flowNo
                          ? 'warning'
                          : 'success'
                      }
                      rules={[{ required: true, message: '请选择深度规则集' }]}>
                      <Select
                        showSearch
                        // options={ruleSetList}
                        disabled
                      />
                    </Form.Item>
                    {/* <span className="ml10 mb-[24px] w10b">
                      <a className="mr5" onClick={onRightView}>
                        查看
                      </a>
                    </span> */}
                  </div>
                </Form.Item>
              </Col>
            </Form>
          </Col>
        </Row>
      </Drawer>
      <Drawer
        title="识别集节点差异（左生产，右旁路）"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={() => {
          setRecognitionSetVisible(false)
        }}
        open={recognitionSetVisible}>
        <Row gutter={24} className="diff_content">
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormLeftRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.leftData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }>
                  <Input style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Table
                  headerTitle=""
                  rowKey="ruleNo"
                  columns={recognitionSetColumns}
                  manualRequest={false}
                  toolBarRender={false}
                  bordered
                  pagination={{ pageSize: 10 }}
                  rowClassName={(record, index) => {
                    const { _diffType } = record
                    return 'diffcolor_' + _diffType
                  }}
                  dataSource={clickNode.leftData.busiData?.recogniList}
                  search={false}></Table>
              </Col>
            </Form>
          </Col>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormRightRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.rightData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Table
                  headerTitle=""
                  rowKey="ruleNo"
                  columns={recognitionSetColumns}
                  manualRequest={false}
                  toolBarRender={false}
                  bordered
                  pagination={{ pageSize: 10 }}
                  rowClassName={(record, index) => {
                    const { _diffType } = record
                    return 'diffcolor_' + _diffType
                  }}
                  dataSource={clickNode.rightData.busiData?.recogniList}
                  search={false}></Table>
              </Col>
            </Form>
          </Col>
        </Row>
      </Drawer>

      <Drawer
        title="决策指标节点差异（左生产，右旁路）"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={() => {
          setIndicatorVisible(false)
        }}
        open={indicatorVisible}>
        <Row gutter={24} className="diff_content">
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormLeftRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.leftData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }>
                  <Input style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Table
                  headerTitle=""
                  rowKey="ruleNo"
                  columns={indicatorColumns}
                  manualRequest={false}
                  toolBarRender={false}
                  bordered
                  pagination={{ pageSize: 10 }}
                  rowClassName={(record, index) => {
                    const { _diffType } = record
                    return 'diffcolor_' + _diffType
                  }}
                  dataSource={clickNode.leftData.busiData?.decisionIndicatorRules}
                  search={false}></Table>
              </Col>
            </Form>
          </Col>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormRightRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.rightData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Table
                  headerTitle=""
                  rowKey="ruleNo"
                  columns={indicatorColumns}
                  manualRequest={false}
                  toolBarRender={false}
                  bordered
                  pagination={{ pageSize: 10 }}
                  rowClassName={(record, index) => {
                    const { _diffType } = record
                    return 'diffcolor_' + _diffType
                  }}
                  dataSource={clickNode.rightData.busiData?.decisionIndicatorRules}
                  search={false}></Table>
              </Col>
            </Form>
          </Col>
        </Row>

        {indicatorRuleState.details && (
          <IndicatorRuleCompare
            // setIndicatorRuleVisible={(val) => {
            //   setIndicatorRuleState({
            //     indicatorRuleVisible: val,
            //   })
            // }}
            setIndicatorRuleVisible={setIndicatorRuleVisible}
            details={indicatorRuleState.details}
            indicatorRuleVisible={indicatorRuleVisible}
          />
        )}
      </Drawer>

      <Drawer
        title="决策节点差异（左生产，右旁路）"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={() => {
          setDecisionNodeVisible(false)
        }}
        open={decisionNodeVisible}>
        <Row gutter={24} className="diff_content">
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormLeftRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.leftData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }>
                  <Input style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Form.Item
                  name="result"
                  label="决策结果"
                  validateStatus={
                    clickNode.leftData.busiData.result != clickNode.rightData.busiData.result
                      ? 'warning'
                      : 'success'
                  }>
                  <Input style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="riskLevel"
                  label="决策分"
                  validateStatus={
                    clickNode.leftData.busiData.riskLevel != clickNode.rightData.busiData.riskLevel
                      ? 'warning'
                      : 'success'
                  }>
                  <Input
                    placeholder="请输入决策分"
                    // addonAfter={
                    //   <Popover content={riskLevelContent} title="分值说明">
                    //     <ExclamationCircleOutlined className="ml10" />
                    //   </Popover>
                    // }
                  />
                </Form.Item>
              </Col>
              {/* isEqual */}
              <Col span={24}>
                <Form.Item
                  name="codes"
                  label="决策码"
                  validateStatus={
                    isEqual(
                      clickNode.leftData.busiData.codes?.sort(),
                      clickNode.rightData.busiData.codes?.sort()
                    )
                      ? 'success'
                      : 'warning'
                  }>
                  <TreeSelect
                    showSearch
                    treeNodeFilterProp="title"
                    allowClear
                    styles={{
                      popup: {
                        root: {
                          maxHeight: 400,
                          overflow: 'auto',
                        },
                      },
                    }}
                    // treeData={treeData}
                    placeholder="请选择决策码"
                    multiple
                    disabled
                    treeDefaultExpandAll
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  label="Action配置编号:"
                  name="pushActionCodes"
                  validateStatus={
                    isEqual(
                      clickNode.leftData.busiData.pushActionCodes?.sort(),
                      clickNode.rightData.busiData.pushActionCodes?.sort()
                    )
                      ? 'success'
                      : 'warning'
                  }>
                  <Select
                    placeholder="请输入关键字搜索"
                    showSearch
                    style={{ width: '100%' }}
                    allowClear
                    disabled
                    // options={actionsList}
                    mode="multiple"></Select>
                </Form.Item>
              </Col>
            </Form>
          </Col>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormRightRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.rightData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                <Form.Item
                  name="result"
                  label="决策结果"
                  validateStatus={
                    clickNode.leftData.busiData.result != clickNode.rightData.busiData.result
                      ? 'warning'
                      : 'success'
                  }>
                  <Input style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="riskLevel"
                  label="决策分"
                  validateStatus={
                    clickNode.leftData.busiData.riskLevel != clickNode.rightData.busiData.riskLevel
                      ? 'warning'
                      : 'success'
                  }>
                  <Input placeholder="请输入决策分" />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="codes"
                  label="决策码"
                  validateStatus={
                    isEqual(
                      clickNode.leftData.busiData.codes?.sort(),
                      clickNode.rightData.busiData.codes?.sort()
                    )
                      ? 'success'
                      : 'warning'
                  }>
                  <TreeSelect
                    showSearch
                    treeNodeFilterProp="title"
                    allowClear
                    styles={{
                      popup: {
                        root: {
                          maxHeight: 400,
                          overflow: 'auto',
                        },
                      },
                    }}
                    // treeData={treeData}
                    placeholder="请选择决策码"
                    multiple
                    disabled
                    treeDefaultExpandAll
                  />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item
                  label="Action配置编号:"
                  name="pushActionCodes"
                  validateStatus={
                    isEqual(
                      clickNode.leftData.busiData.pushActionCodes?.sort(),
                      clickNode.rightData.busiData.pushActionCodes?.sort()
                    )
                      ? 'success'
                      : 'warning'
                  }>
                  <Select
                    placeholder="请输入关键字搜索"
                    showSearch
                    style={{ width: '100%' }}
                    allowClear
                    disabled
                    // options={actionsList}
                    mode="multiple"></Select>
                </Form.Item>
              </Col>
            </Form>
          </Col>
        </Row>
      </Drawer>

      <Drawer
        title="赋值节点差异（左生产，右旁路）"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={() => {
          setAssignVisible(false)
        }}
        open={assignVisible}>
        <Row gutter={24} className="diff_content">
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormLeftRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.leftData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }>
                  <Input style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                {clickNode.leftData.busiData?.assignList?.map((item) => {
                  const { _diffType } = item
                  return (
                    <>
                      {/* <div key={item.id} className="mb10 flex items-center"> */}
                      <Row key={item.id} gutter={16} className={'mb-[10px] diffcolor_' + _diffType}>
                        <Col span={12}>
                          <span className="inline-block w-[70%]">
                            <Select
                              labelInValue
                              className="w100b"
                              defaultValue={{ value: item.leftValue }}
                              placeholder="请选择识别节点"
                              // options={indicator}
                              open={false}></Select>
                          </span>
                          <span
                            className="ml-[16px] inline-block  "
                            style={{ width: 'calc(30% - 16px)' }}>
                            <Select
                              defaultValue={item?.rightType || 'script'}
                              placeholder="请选择赋值格式"
                              className="w100b"
                              open={false}>
                              <Select.Option value="script">脚本</Select.Option>
                              <Select.Option value="decision_table">决策表</Select.Option>
                            </Select>
                          </span>
                        </Col>
                        <Col span={8}>
                          <span className="w100b">
                            <Input
                              placeholder="指标赋值"
                              style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                              defaultValue={item.rightValue}
                              title={item.rightValue}
                              readOnly
                            />
                          </span>
                        </Col>
                      </Row>

                      {/* </div> */}

                      {/* {item.rightType == 'decision_table' && item.rightValue.inputs && (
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
                              )} */}
                    </>
                  )
                })}
              </Col>
            </Form>
          </Col>
          <Col span={12}>
            <Form
              hideRequiredMark
              // {...layoutLong}
              ref={drawFormRightRef}
              // onFinish={onOK}
              initialValues={{
                ...clickNode.leftData.busiData,
              }}>
              <div className="fwb mb10">基本信息</div>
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
                  validateStatus={
                    clickNode.leftData.busiData.desc != clickNode.rightData.busiData.desc
                      ? 'warning'
                      : 'success'
                  }
                  rules={[{ required: true, message: '请输入节点描述' }]}>
                  <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              {/* </Row> */}
              <div className="fwb mb10">配置信息</div>
              <Col span={24}>
                {clickNode.rightData.busiData?.assignList?.map((item) => {
                  const { _diffType } = item
                  return (
                    <>
                      {/* <div key={item.id} className="mb10 flex items-center"> */}
                      <Row key={item.id} gutter={16} className={'mb-[10px] diffcolor_' + _diffType}>
                        <Col span={12}>
                          <span className="inline-block w-[70%]">
                            <Select
                              labelInValue
                              className="w100b"
                              defaultValue={{ value: item.leftValue }}
                              placeholder="请选择识别节点"
                              // options={indicator}
                              open={false}></Select>
                          </span>
                          <span
                            className="ml-[16px] inline-block  "
                            style={{ width: 'calc(30% - 16px)' }}>
                            <Select
                              defaultValue={item?.rightType || 'script'}
                              placeholder="请选择赋值格式"
                              className="w100b"
                              open={false}>
                              <Select.Option value="script">脚本</Select.Option>
                              <Select.Option value="decision_table">决策表</Select.Option>
                            </Select>
                          </span>
                        </Col>
                        <Col span={8}>
                          <span className="w100b">
                            <Input
                              placeholder="指标赋值"
                              style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                              defaultValue={item.rightValue}
                              title={item.rightValue}
                              readOnly
                            />
                          </span>
                        </Col>
                      </Row>

                      {/* </div> */}
                    </>
                  )
                })}
              </Col>
            </Form>
          </Col>
        </Row>
      </Drawer>
    </>
  )
}
