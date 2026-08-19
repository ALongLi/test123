/**
 * @Description: 子契约条件-编辑页（流程图交互）
 * 路由节点条件配置使用 Expression 组件（与 business-contract/scene 条件配置一致）
 */
import React, { useEffect, useRef, useState } from 'react'
import { Button, Card, Col, Drawer, Form, Input, message, Modal, Row, Select, Space } from 'antd'
import ProForm, { ProFormSelect, ProFormTextArea } from '@ant-design/pro-form'
import { ModalForm } from '@ant-design/pro-form'
import { connect } from 'react-redux'
import {
  save,
  querySubContractOptions,
  testCondition,
} from '@/services/cp-manager/sub-contract-condition'
import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import { Expression } from '@/components/index'
import FlowDescView from '@/views/flow/component'
import { updateBusiData } from '@/utils/flow'
import { NODE_NAME_TYPE } from '@/views/config/dataType'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import customClog from '@/utils/clogging'
import { queryList } from '@/services/business-contract/bizScene'
import ReadonlyFieldWithActions from '@/components/ReadonlyFieldWithActions'

const { warning } = Modal

const ROUTE_REGION_OPTIONS = [
  { label: 'Ctrip', value: 'Ctrip' },
  { label: 'Trip', value: 'Trip' },
]

const Details = (props) => {
  const { details, goto, type, eventPointWrite, nodeDetail } = props

  const [form] = Form.useForm()
  const formRef = useRef()
  const [routeForm] = Form.useForm()
  const [subContractForm] = Form.useForm()

  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false)
  const [subContractVisible, setSubContractVisible] = useState(false)
  const [subContractOptions, setSubContractOptions] = useState([])
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', condition: '' } },
  })

  const fetchSubContractOptions = async (epNo) => {
    if (!epNo) {
      setSubContractOptions([])
      return
    }
    // 查询非禁用的契约
    const res = await queryList({ epNos: [epNo], pageSize: 1000, status: 'NON_DISABLED' })
    if (res.code === '0') {
      setSubContractOptions(res.body.data || [])
    } else {
      setSubContractOptions([])
    }
  }

  useEffect(() => {
    const epNo = details?.epNo
    if (epNo) {
      fetchSubContractOptions(epNo)
    }

    const flow = new FlowChart({
      containerId: 'flow-sub-contract-condition',
      type: FLOW_TYPE.SUB_CONTRACT_CONDITION,
      graphData: (details?.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
      onNodeDbClick: (nodeId, data) => nodeDbClick(nodeId, data, flow),
      onNodeEdit: (nodeId, data) => {
        nodeDbClick(nodeId, data, flow)
      },
      renderNodeContent: (nodeId, data) => {
        if (NODE_TYPE.ROUTE === data.nodeData.type) {
          return data.busiData.desc || '路由'
        } else if (NODE_TYPE.ROUTE_DEFAULT === data.nodeData.type) {
          return data.busiData.desc || 'default'
        } else if (NODE_TYPE.SUB_CONTRACT === data.nodeData.type) {
          return data.busiData.desc || '子契约'
        }
      },
    })
    setFlow(flow)
    if (nodeDetail) {
      updateBusiData(flow, nodeDetail)
    }
  }, [])

  /**
   * 节点双击 — 打开对应 Drawer
   */
  const nodeDbClick = (nodeId, data, flow) => {
    setCurrentNode({ nodeId, data })
    flow.unHighlight()
    switch (data.nodeData.type) {
      case NODE_TYPE.ROUTE:
        routeForm.resetFields()
        setVisible(true)
        break
      case NODE_TYPE.SUB_CONTRACT:
        subContractForm.resetFields()
        setSubContractVisible(true)
        break
    }
  }

  /** 保存 */
  const submitFlow = async (values) => {
    let flowData = flowChart.getGraphData()
    // default 节点赋默认值
    flowData.nodes.forEach((item, index) => {
      const name = item.data.busiData.name
      const nodeType = item.data.nodeData.type
      if (NODE_TYPE.ROUTE_DEFAULT === nodeType) {
        flowChart.updateNodeData(item.id, {
          name: name || `${NODE_NAME_TYPE.ROUTE_DEFAULT}_${Date.now()}_${index}`,
          desc: 'default',
          condition: '',
        })
      }
    })
    flowData = flowChart.getGraphData()

    if (!values.temporaryTag) {
      const verifyGraph = flowChart.verifyGraph()
      if (verifyGraph?.length) {
        const errTitle = []
        let errNodeIds = []
        verifyGraph.forEach((item) => {
          errTitle.push(item.errMsg)
          errNodeIds = errNodeIds.concat(item.nodeIds)
        })
        flowChart.highlight(errNodeIds)
        warning({
          title: '流组件校验错误',
          content: <div className="whitespace-break-spaces">{errTitle.join('\n\r')}</div>,
        })
        return
      }
    }

    const flowParam = {
      startNode: {},
      routeNodes: [],
      defaultNodes: [],
      contractNodes: [],
      flowEdges: [],
    }
    flowData.nodes.forEach((item) => {
      const {
        data: { busiData, nodeData },
      } = item
      switch (nodeData.type) {
        case NODE_TYPE.START:
          flowParam.startNode = { desc: nodeData.type, name: nodeData.type }
          break
        case NODE_TYPE.ROUTE:
          flowParam.routeNodes.push({ ...busiData })
          break
        case NODE_TYPE.ROUTE_DEFAULT:
          flowParam.defaultNodes.push({ ...busiData })
          break
        case NODE_TYPE.SUB_CONTRACT:
          flowParam.contractNodes.push({ ...busiData })
          break
      }
    })
    flowData.edges.forEach((item) => {
      const { id, data, source, target } = item
      const sourceData = flowChart.getNodeData(source.cell)
      const targetData = flowChart.getNodeData(target.cell)
      flowParam.flowEdges.push({
        desc: id,
        instruct: data?.level || '',
        name: id,
        source: source.cell === 'start' ? NODE_TYPE.START : sourceData.busiData.name,
        target: targetData.busiData.name,
      })
    })

    const epNo = typeof values.epNo === 'object' ? values.epNo[0] : values.epNo
    const param = {
      ...values,
      epNo,
      ...flowParam,
      flowGraphJson: JSON.stringify(flowData),
    }
    if (type === 'edit') {
      param.id = details?.id
      param.conditionNo = details?.conditionNo
    }

    try {
      const result = await save(param)
      if (result.code === '0') {
        message.success('保存成功')
        goto('/cp-manager/sub-contract-condition')
      }
    } catch (e) {
      customClog({
        type: 'error',
        title: '子契约条件保存失败',
        message: e.message,
      })
    }
  }

  const onCloseDrawer = () => {
    setVisible(false)
    setSubContractVisible(false)
  }

  /**
   * 路由节点 Drawer 确定
   */
  const onRouteOK = async () => {
    try {
      await routeForm.validateFields()
    } catch {
      return
    }
    const {
      nodeId,
      data: { nodeData },
    } = currentNode
    const values = routeForm.getFieldsValue()
    const conditionStr = convertExpressionToStr(values.condition)
    const { busiData: prevBusiData = {} } = currentNode.data

    flowChart.updateNodeData(nodeId, {
      ...prevBusiData,
      name: values.name || `${NODE_NAME_TYPE[nodeData.type] || 'ROUTE'}_${Date.now()}`,
      desc: values.desc,
      region: values.region,
      expressionJson: conditionStr,
    })
    onCloseDrawer()
  }

  /**
   * 子契约节点 Drawer 确定
   */
  const onSubContractOK = async () => {
    try {
      await subContractForm.validateFields()
    } catch {
      return
    }
    const { nodeId } = currentNode
    const values = subContractForm.getFieldsValue()
    // const selectedOption = subContractOptions.find(
    //   (item) => item.configNo === values.contractName
    // )
    flowChart.updateNodeData(nodeId, {
      name: values.name || `SUB_CONTRACT_${Date.now()}`,
      desc: values.contractName || '子契约',
      contractName: values.contractName,
    })
    onCloseDrawer()
  }

  /**
   * 获取当前路由节点的 condition 初始值（从 busiData.condition 反序列化）
   */
  const getRouteConditionInitial = () => {
    const conditionStr = currentNode.data.busiData.expressionJson
    if (conditionStr) {
      return convertStrToExpression(conditionStr)
    }
    return { expr: '', conditions: [] }
  }

  return (
    <div className="fmDetails">
      <ProForm
        form={form}
        formRef={formRef}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submitFlow}
        initialValues={{
          ...details,
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={12}>
              <ProFormSelect
                name="epNo"
                showSearch
                valueEnum={eventPointWrite?.selectMap}
                label="CP点"
                disabled={type === 'edit'}
                placeholder="请选择"
                rules={[{ required: true, message: '请选择CP点' }]}
                onChange={async (value) => {
                  await fetchSubContractOptions(value)
                }}
              />
            </Col>
          </Row>
        </Card>

        <Card title="接入流程配置" extra={<FlowDescView type={FLOW_TYPE.SUB_CONTRACT_CONDITION} />}>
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
                <div id="flow-sub-contract-condition" style={{ flex: 1 }}></div>
              </div>
            </Col>
          </Row>
        </Card>

        {type === 'edit' && (
          <Card>
            <Col span={24}>
              <ProFormTextArea
                label="变更描述:"
                name="comment"
                placeholder="请输入变更描述"
                rules={[{ required: true, message: '请输入变更描述' }]}
                rows={4}
                maxLength={256}
              />
            </Col>
          </Card>
        )}

        <div className="details_footer">
          <Space size="large">
            {/* todo: 此版本先去掉这个功能 */}
            {/* <ModalForm
              title="测试配置"
              trigger={<Button type="primary">测试</Button>}
              width={600}
              modalProps={{ destroyOnClose: true }}
              onFinish={async (values) => {
                try {
                  // 校验 JSON 格式
                  let jsonData
                  try {
                    jsonData = JSON.parse(values.requestBody)
                  } catch {
                    message.error('请输入合法的 JSON 数据')
                    return false
                  }
                  // 组装当前画布数据
                  const flowData = flowChart.getGraphData()
                  const epNo = formRef.current.getFieldValue('epNo')
                  const res = await testCondition({
                    epNo,
                    requestBody: jsonData,
                    flowGraphJson: JSON.stringify(flowData),
                  })
                  if (res.code === '0') {
                    message.success('测试完成')
                    // 高亮命中路径
                    const hitNodeIds = res.body?.hitNodeIds || []
                    if (hitNodeIds.length > 0) {
                      flowChart.unHighlight()
                      flowChart.highlight(hitNodeIds)
                    }
                    return true
                  }
                  return false
                } catch (e) {
                  message.error('测试请求失败')
                  return false
                }
              }}>
              <ProFormTextArea
                name="requestBody"
                label="报文"
                placeholder="请输入JSON数据"
                rules={[{ required: true, message: '请输入报文' }]}
                fieldProps={{ rows: 10 }}
              />
            </ModalForm> */}
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button onClick={() => goto('/cp-manager/sub-contract-condition')}>返回列表</Button>
          </Space>
        </div>
      </ProForm>

      {/* 子契约节点 Drawer */}
      <Drawer
        title="子契约节点详情"
        width="50%"
        destroyOnClose
        onClose={onCloseDrawer}
        open={subContractVisible}
        afterOpenChange={(open) => {
          if (open) {
            subContractForm.setFieldsValue({
              name: currentNode.data.busiData.name,
              desc: currentNode.data.busiData.desc,
              contractName: currentNode.data.busiData.contractName,
            })
          }
        }}>
        {subContractVisible && (
          <Form form={subContractForm} layout="horizontal">
            {/* <div className="font-bold mb10">基本信息</div> */}
            {/* <Row gutter={16} className="borderBottom1" >
              <Col span={12}>
                <Form.Item name="name" label="节点名称">
                  <Input readOnly placeholder="节点名称自动生成" />
                </Form.Item>
              </Col>
           
            </Row> */}
            <div className="font-bold mb10">配置信息</div>
            <Form.Item
              name="contractName"
              label="关联子契约"
              rules={[{ required: true, message: '请选择子契约' }]}>
              {/* <Select placeholder="请选择子契约" showSearch optionFilterProp="children">
                {subContractOptions.map((item) => (
                  <Select.Option key={item.configNo} value={item.configNo}>
                    { item.configNo + "("+item.desc +")" }  
                  </Select.Option>
                ))}
              </Select> */}

              <ReadonlyFieldWithActions
                options={subContractOptions.map((item) => ({
                  value: item.configNo,
                  label: item.configNo + '(' + item.desc + ')',
                }))}
                getLinkUrl={(val) =>
                  val ? `/business-contract/scene/detailsView?ruleNo=${val}` : undefined
                }
              />
            </Form.Item>
            <div className="justify-end mt10 flex">
              <Button className="mr10" onClick={onCloseDrawer}>
                取消
              </Button>
              <Button type="primary" onClick={onSubContractOK}>
                确定
              </Button>
            </div>
          </Form>
        )}
      </Drawer>

      {/* 路由节点 Drawer — 使用 Expression 条件配置 */}
      <Drawer
        title="路由节点详情"
        width="60%"
        destroyOnClose
        onClose={onCloseDrawer}
        open={visible}
        afterOpenChange={(open) => {
          if (open) {
            const RouteConditionInitial = getRouteConditionInitial()
            if (RouteConditionInitial.conditions.length == 0) {
              RouteConditionInitial.conditions.push({
                // field_type: 'STRING',
                // field_value: '',
                // id: 'A',
                // predicate: 'EQUAL',
                // values_type: 'FIXED',
                // values_value: '',
              })
            }

            routeForm.setFieldsValue({
              name: currentNode.data.busiData.name,
              desc: currentNode.data.busiData.desc,
              region: currentNode.data.busiData.region,
              condition: RouteConditionInitial,
              condition_condition: RouteConditionInitial.conditions,
              condition_expr: RouteConditionInitial.expr,
            })
          }
        }}>
        {visible && (
          <Form form={routeForm} layout="horizontal">
            <div className="font-bold mb10">基本信息</div>
            <Row gutter={16} className="borderBottom1">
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
                  <Input placeholder="请输入节点描述" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="请求站点">
                  <Space align="center">
                    <Form.Item name="region" noStyle>
                      <Select
                        allowClear
                        placeholder="请选择"
                        options={ROUTE_REGION_OPTIONS}
                        style={{ width: 200 }}
                      />
                    </Form.Item>
                    <span style={{ color: '#999', fontSize: 12, whiteSpace: 'nowrap' }}>
                      不选即全部站点
                    </span>
                  </Space>
                </Form.Item>
              </Col>
            </Row>
            <div className="font-bold mb10">条件配置</div>
            <Form.Item name="condition">
              <Expression title="" name="condition" type="edit" />
            </Form.Item>
            <div className="justify-end mt10 flex">
              <Button className="mr10" onClick={onCloseDrawer}>
                取消
              </Button>
              <Button type="primary" onClick={onRouteOK}>
                确定
              </Button>
            </div>
          </Form>
        )}
      </Drawer>
    </div>
  )
}

function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect },
  } = state.common
  return { eventPointSelect }
}

export default connect(mapStateToProps)(Details)
