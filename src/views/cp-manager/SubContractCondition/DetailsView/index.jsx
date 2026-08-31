/**
 * @Description: 子契约路由-查看页（只读，与编辑页相同结构）
 */
import React, { useEffect, useState } from 'react'
import { Button, Card, Col, Drawer, Form, Input, Row, Select, Space } from 'antd'
import ProForm, { ProFormSelect } from '@ant-design/pro-form'
import { connect } from 'react-redux'
import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import { Expression } from '@/components/index'
import FlowDescView from '@/views/flow/component'
import { updateBusiData } from '@/utils/flow'
import { convertStrToExpression } from '@/utils/expression'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import { queryList } from '@/services/business-contract/bizScene'
import ReadonlyFieldWithActions from '@/components/ReadonlyFieldWithActions'

const ROUTE_REGION_OPTIONS = [
  { label: 'Ctrip', value: 'Ctrip' },
  { label: 'Trip', value: 'Trip' },
]

const DetailsView = (props) => {
  const { details, goto, eventPointWrite, nodeDetail, roles } = props

  const [form] = Form.useForm()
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
    const res = await queryList({ epNo, pageSize: 1000, status: 'NON_DISABLED' })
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
      containerId: 'flow-sub-contract-condition-view',
      type: FLOW_TYPE.SUB_CONTRACT_CONDITION,
      graphData: (details?.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
      readonly: true,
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
   * 节点双击 — 打开对应 Drawer（只读查看）
   */
  const nodeDbClick = (nodeId, data, flow) => {
    setCurrentNode({ nodeId, data })
    flow.unHighlight()
    switch (data.nodeData.type) {
      case NODE_TYPE.ROUTE:
        setVisible(true)
        break
      case NODE_TYPE.SUB_CONTRACT:
        setSubContractVisible(true)
        break
    }
  }

  const onCloseDrawer = () => {
    setVisible(false)
    setSubContractVisible(false)
  }

  /**
   * 获取当前路由节点的 condition 初始值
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
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        initialValues={{
          ...details,
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={12}>
              <ProFormSelect
                name="epNo"
                showSearch
                valueEnum={eventPointWrite?.selectMap}
                label="CP点"
                disabled
                placeholder="请选择"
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
                <div id="flow-sub-contract-condition-view" style={{ flex: 1 }}></div>
              </div>
            </Col>
          </Row>
        </Card>
      </ProForm>

      <CommonHistoryList
        historyType="CONTRACT_FLOW_SELECTOR"
        ruleNo={details?.selectorNo || details?.conditionNo}
        editAuth={isCanOption(roles, ['B00000371'])}
      />

      <div className="details_footer">
        <Space size="large">
          <Button type="primary" onClick={() => goto('/cp-manager/sub-contract-condition')}>
            返回列表页
          </Button>
        </Space>
      </div>

      {/* 子契约节点 Drawer — 只读 */}
      <Drawer
        title="子契约节点详情"
        width="50%"
        destroyOnClose
        onClose={onCloseDrawer}
        open={subContractVisible}>
        {subContractVisible && (
          <Form
            layout="horizontal"
            initialValues={{
              name: currentNode.data.busiData.name,
              desc: currentNode.data.busiData.desc,
              contractName: currentNode.data.busiData.contractName,
            }}>
            {/* <div className="font-bold mb10">基本信息</div>
            <Row gutter={16} className="borderBottom1">
              <Col span={12}>
                <Form.Item name="name" label="节点名称">
                  <Input readOnly />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="desc" label="节点描述">
                  <Input readOnly />
                </Form.Item>
              </Col>
            </Row> */}
            <div className="font-bold mb10">配置信息</div>
            <Form.Item name="contractName" label="关联子契约">
              <ReadonlyFieldWithActions
                disabled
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
              <Button onClick={onCloseDrawer}>关闭</Button>
            </div>
          </Form>
        )}
      </Drawer>

      {/* 路由节点 Drawer — 只读 */}
      <Drawer
        title="路由节点详情"
        width="60%"
        destroyOnClose
        onClose={onCloseDrawer}
        open={visible}>
        {visible && (
          <Form
            layout="horizontal"
            initialValues={{
              name: currentNode.data.busiData.name,
              desc: currentNode.data.busiData.desc,
              region: currentNode.data.busiData.region,
              condition: getRouteConditionInitial(),
              condition_condition: getRouteConditionInitial().conditions,
              condition_expr: getRouteConditionInitial().expr,
            }}>
            <div className="font-bold mb10">基本信息</div>
            <Row gutter={16} className="borderBottom1">
              <Col span={12}>
                <Form.Item name="name" label="节点名称">
                  <Input readOnly />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="desc" label="节点描述">
                  <Input readOnly />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="请求站点">
                  <Space align="center">
                    <Form.Item name="region" noStyle>
                      <Select
                        allowClear
                        disabled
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
              <Expression title="" name="condition" type="view" />
            </Form.Item>
            <div className="justify-end mt10 flex">
              <Button onClick={onCloseDrawer}>关闭</Button>
            </div>
          </Form>
        )}
      </Drawer>
    </div>
  )
}

export default DetailsView
