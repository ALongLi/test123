import { renderTreeNode } from '@/components/AttrFeatTreeSelect'
import { diffColorMap } from '@/components/config'
import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import { treePrefixEnum } from '@/config/common'
import { detail } from '@/services/decision-table'
import { getAttrFeature } from '@/services/graph'
import RuleConfig from '@/views/flow/indicator/Detail/RuleConfig'
import { formatBackDomData } from '@/views/flow/indicator/Detail/transform'
import ProForm from '@ant-design/pro-form'
import ProTable from '@ant-design/pro-table'
import { Card, Col, Drawer, Form, Input, Row, Select, TreeSelect } from 'antd'
import { cloneDeep } from 'lodash-es'
import { useEffect, useRef, useState } from 'react'

export default function IndicatorRuleCompare({
  details,
  ruleNo,
  ruleVersion,
  ruleCartType,
  setIndicatorRuleVisible,
  indicatorRuleVisible,
}) {
  const leftFlowObjRef = useRef(null)
  const rightFlowObjRef = useRef(null)
  const drawFormLeftRef = useRef(null)
  const drawFormRightRef = useRef(null)

  const leftRuleFormRef = useRef()
  const rightRuleFormRef = useRef()

  const { leftGraphVersion, rightGraphVersion, diffNodeIds } = details

  const [attrList, setAttrList] = useState([]) //每个流下面的决策指标

  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [assignVisible, setAssignVisible] = useState(false) //赋值节点显示的状态标识
  const [indicatorVisible, setIndicatorVisible] = useState(false) //决策指标节点显示的状态标识

  const [clickNode, setClickNode] = useState({
    nodeId: '',
    leftData: { busiData: { name: '', desc: '', expressionJson: '' } },
    rightData: { busiData: { name: '', desc: '', expressionJson: '' } },
  })

  const decisionTablecols = [
    {
      title: 'key',
      dataIndex: 'keyCodeDesc',
    },
    {
      title: 'value',
      dataIndex: 'valueCode',
      render: (value, record) => {
        const type = record['valueType']
        const valueCode = `${treePrefixEnum[type]}-${record.valueCode}` //返显时要补上前缀，因为下拉框里是有前缀的
        return (
          <div className="table-select">
            <TreeSelect
              placeholder="请选择(特征、属性、指标)"
              // onChange={(val) => handleSelectLeft(val, rowIndex,record)}
              value={valueCode}
              // showSearch
              style={{ width: '100%', marginBottom: 0 }}
              dropdownStyle={{ maxHeight: 600, overflow: 'auto' }}
              //open={false}
              treeDefaultExpandAll>
              {renderTreeNode(attrList)}
            </TreeSelect>
          </div>
        )
      },
    },
  ]
  const nodeDbClick = async (nodeId, leftData, rightData, flow, nodeItemId) => {
    let rightParamdata = {},
      leftParamdata = {}
    switch (rightData.nodeData.type) {
      case NODE_TYPE.ROUTE:
      case NODE_TYPE.ROUTE_DEFAULT:
        if (diffNodeIds.includes(nodeId)) {
          // 说明是变更节点
          debugger
          setClickNode({ nodeId, leftData, rightData })
          setVisible(true)
        }

        break

      case NODE_TYPE.ASSIGN:
        if (diffNodeIds.includes(nodeId)) {
          // 说明是变更节点
          leftParamdata = Object.assign({}, leftData)
          rightParamdata = Object.assign({}, rightData)
          if (leftData.busiData.expression) {
            //expression是传给服务端用的数据格式，assignList是页面中UI层用的数据格式
            const assignList = cloneDeep(leftData.busiData.expression.assignmentStatements)

            const list = []
            await assignList.myForEach(async (item) => {
              const { rightType, rightValue } = item
              if (rightType == 'decision_table') {
                const valObj = JSON.parse(rightValue)
                const { tableNo, tableDesc } = valObj
                const { body } = await detail({
                  decisionName: tableNo,
                  version: '',
                })
                const { fields } = body
                valObj.fields = fields.map((item) => ({
                  ...item,
                  value: item.name,
                  label: item.desc ? `${item.name}(${item.desc}) - ${item.dataType}` : item.name,
                }))
                item.rightValue = valObj
                list.filter((item) => item.value == tableNo).length == 0
                  ? list.push({ value: tableNo, label: `${tableNo}(${tableDesc || ''})` })
                  : null
              }
            })
            leftParamdata.busiData.assignList = assignList
            //   setDecisionTableList(list)
          } else if (!leftData.busiData.assignList) {
            //如果是一个空的识别树节点时，默认给一个空数组
            leftParamdata.busiData.assignList = [
              { id: new Date().getTime(), leftValue: '', rightValue: '' },
            ]
          }

          if (rightData.busiData.expression) {
            //expression是传给服务端用的数据格式，assignList是页面中UI层用的数据格式
            const assignList = cloneDeep(rightData.busiData.expression.assignmentStatements)

            const list = []
            await assignList.myForEach(async (item) => {
              const { rightType, rightValue } = item
              if (rightType == 'decision_table') {
                const valObj = JSON.parse(rightValue)
                const { tableNo, tableDesc } = valObj
                const { body } = await detail({
                  decisionName: tableNo,
                  version: '',
                })
                const { fields } = body
                valObj.fields = fields.map((item) => ({
                  ...item,
                  value: item.name,
                  label: item.desc ? `${item.name}(${item.desc}) - ${item.dataType}` : item.name,
                }))
                item.rightValue = valObj
                list.filter((item) => item.value == tableNo).length == 0
                  ? list.push({ value: tableNo, label: `${tableNo}(${tableDesc || ''})` })
                  : null
              }
            })
            rightParamdata.busiData.assignList = assignList
            //   setDecisionTableList(list)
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
    }
  }

  useEffect(() => {
    ;(async () => {
      let indicatorList = []

      const attrResult = await getAttrFeature({
        masterDecisionFlowNo: details.masterDecisionFlowNo,
      })
      // const decisionTableRes = await getList({ pageNo: 1, pageSize: 9999999 })
      // if (decisionTableRes.code == '0') {
      //   const list = decisionTableRes.body?.data?.map((item) => ({
      //     label: `${item.decisionName}(${item.desc})`,
      //     value: item.decisionName,
      //   }))
      //   setDecisionTableList(list)
      // }
      setAttrList(attrResult.list)
    })()
  }, [])
  useEffect(() => {
    if (indicatorRuleVisible == false) {
      //隐藏
      leftFlowObjRef.current?._graphRef?.dispose()
      rightFlowObjRef.current?._graphRef?.dispose()
    }
  }, [indicatorRuleVisible])
  useEffect(() => {
    setTimeout(() => {
      if (details) {
        if (leftGraphVersion == 1) {
          const flow = new FlowChart({
            containerId: 'flow-indicator-left',
            type: FLOW_TYPE.DECISION_METRICS,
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
              } else if (NODE_TYPE.ASSIGN == data.nodeData.type) {
                return data.busiData.desc || '赋值'
              } else if (NODE_TYPE.DECISION_FLOW == data.nodeData.type) {
                return data.busiData.desc || '主决策流'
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

          debugger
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
        } else {
          const formatRuleNode = formatBackDomData(details.leftRuleNode || [])
          leftRuleFormRef.current.setFieldsValue({
            ruleNode: formatRuleNode,
          })
        }
      }
    }, 0)
  }, [details])

  useEffect(() => {
    setTimeout(() => {
      if (rightGraphVersion == 1) {
        const flow = new FlowChart({
          containerId: 'flow-indicator-right',
          type: FLOW_TYPE.DECISION_METRICS,
          graphData: (details.rightGraphJson && JSON.parse(details.rightGraphJson)) || {},
          mode: 'view',
          onNodeClick: (nodeId, data) => {
            const className = event.target.className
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
            } else if (NODE_TYPE.ASSIGN == data.nodeData.type) {
              return data.busiData.desc || '赋值'
            } else if (NODE_TYPE.DECISION_FLOW == data.nodeData.type) {
              return data.busiData.desc || '主决策流'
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
        rightFlowObjRef.current = flow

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
      } else {
        const formatRuleNode = formatBackDomData(details.rightRuleNode || [])
        rightRuleFormRef.current.setFieldsValue({
          ruleNode: formatRuleNode,
        })
      }
    }, 0)
  }, [details])
  return (
    <>
      <Drawer
        title="指标规则差异"
        width={'85%'}
        forceRender
        onClose={() => {
          setIndicatorRuleVisible(false)
        }}
        open={indicatorRuleVisible}>
        <Row gutter={20}>
          <Col span={12} style={{ paddingBottom: '30px' }}>
            {/* 画布自适应 */}

            {leftGraphVersion == 1 && (
              <div
                style={{
                  width: '100%',
                  height: '500px',
                  flex: 1,
                  display: 'flex',
                  border: '1px solid #eaeaea',
                }}>
                <div id="flow-indicator-left" style={{ flex: 1 }}></div>
              </div>
            )}
            <div
              style={{
                height: leftGraphVersion == 2 ? '100%' : 0,
                overflow: 'hidden',
              }}>
              <ProForm
                // form={form}
                formRef={leftRuleFormRef}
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
                  //   attrResult={attrResult}
                  //   operResult={operResult}
                  level={1}
                  masterDecisionFlowNo={details?.masterDecisionFlowNo}
                  assignList={clickNode.leftData.busiData?.assignList || []}
                />
              </ProForm>
            </div>
          </Col>
          <Col span={12} style={{ paddingBottom: '30px' }}>
            {/* 画布自适应 */}

            {rightGraphVersion == 1 && (
              <div
                style={{
                  width: '100%',
                  height: '500px',
                  flex: 1,
                  display: 'flex',
                  border: '1px solid #eaeaea',
                }}>
                <div id="flow-indicator-right" style={{ flex: 1 }}></div>
              </div>
            )}
            <div
              style={{
                height: rightGraphVersion == 2 ? '100%' : 0,
                overflow: 'hidden',
              }}>
              <ProForm
                // form={form}
                formRef={rightRuleFormRef}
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
                  //   attrResult={attrResult}
                  //   operResult={operResult}
                  level={1}
                  masterDecisionFlowNo={details?.masterDecisionFlowNo}
                  assignList={clickNode.rightData.busiData?.assignList || []}
                />
              </ProForm>
            </div>
          </Col>
        </Row>

        <Drawer
          title="路由节点详情"
          width={'85%'}
          destroyOnClose={true}
          onClose={() => {
            setVisible(false)
          }}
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
                    // configType="flowNode"
                    showTips={false}
                    highlightID={[]}
                    mode="view"
                  />
                </Col>
              </Form>
            </Col>
            <Col span={12}>
              <Form
                // ref={drawFormLeftRef}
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
                      }>
                      <Input style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                </Row>
                <div className="fwb mb10">配置信息</div>
                <Col span={24} style={{ overflowY: 'auto' }}>
                  <NewAndOr
                    data={JSON.stringify(clickNode.rightData.busiData.expressionJson)}
                    nodeType={clickNode?.leftData?.nodeData?.type}
                    masterFlowNo={details.masterDecisionFlowNo}
                    // configNo={ruleNo}
                    // configVersion={ruleVersion}
                    // configType="flowNode"
                    showTips={false}
                    highlightID={[]}
                    mode="view"
                  />
                </Col>
              </Form>
            </Col>
          </Row>
        </Drawer>

        <Drawer
          title="赋值节点差异"
          width={'70%'}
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
                        {/* <div key={item.id} className="mb10 df aic"> */}
                        <Row
                          key={item.id}
                          gutter={16}
                          className={'mb-[10px] diffcolor_' + _diffType}>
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
                              {item.rightType != 'decision_table' ? (
                                <Input
                                  placeholder="指标赋值"
                                  style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                                  defaultValue={item.rightValue}
                                  readOnly
                                />
                              ) : (
                                // 选择决策表decisionTableList
                                <Select
                                  // labelInValue
                                  className="w100b"
                                  open={false}
                                  defaultValue={item.rightValue?.tableNo}
                                  // defaultValue={{ value: item.rightValue?.val }}
                                  placeholder="请选择决策表节点"
                                  //   onSearch={handleSearch}
                                  //   options={decisionTableList}
                                ></Select>
                              )}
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
                        {/* <div key={item.id} className="mb10 df aic"> */}
                        <Row
                          key={item.id}
                          gutter={16}
                          className={'mb-[10px] diffcolor_' + _diffType}>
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
                              {item.rightType != 'decision_table' ? (
                                <Input
                                  placeholder="指标赋值"
                                  style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                                  defaultValue={item.rightValue}
                                  readOnly
                                />
                              ) : (
                                // 选择决策表decisionTableList
                                <Select
                                  // labelInValue
                                  className="w100b"
                                  open={false}
                                  defaultValue={item.rightValue?.tableNo}
                                  // defaultValue={{ value: item.rightValue?.val }}
                                  placeholder="请选择决策表节点"
                                  //   onSearch={handleSearch}
                                  //   options={decisionTableList}
                                ></Select>
                              )}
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
              </Form>
            </Col>
          </Row>
        </Drawer>
      </Drawer>
    </>
  )
}
