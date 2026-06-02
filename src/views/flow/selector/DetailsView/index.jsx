import CommonHistoryList from '@/components/CommonHistoryList'
import { getEnableFlowList, masterFlowDetail } from '@/services/flow'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Card, Col, Drawer, Form, Input, Modal, Row, Select, Space } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
const { warning } = Modal

import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import { isCanOption } from '@/utils/member'
import { NODE_NAME_TYPE } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import FlowChart from '@/components/FlowChart'
import ChildFlowView from '@/views/flow/component/childFlow'
import { updateBusiData } from '@/utils/flow'

// import './index.ctc.css'
import './index.module.scss'
import styles from './index.module.scss'

function DetailsView(props) {
  const { details, goto, roles, nodeDetail } = props
  const actionRef = useRef()
  const { ruleNo } = props.query
  const ruleVersion = props.query.ruleVersion || details.treeVersion //url上带了ruleversion则取之，没有的话用details中的，觪决从主流进来没有version
  const drawFormRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [flowVisible, setFlowVisible] = useState(false) //决策流节点显示的状态标识
  const [masterFlow, setMasterFlow] = useState([])
  const [childFlowData, setChildFlowData] = useState({ type: '', id: '', details: {} })
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '' } },
  })
  useEffect(() => {
    ;(async () => {
      if (details?.epNos && details?.epNos.length > 0) {
        const masterFlow = await getEnableFlowList({ epNo: details?.epNos?.join() })
        if (masterFlow.code == '0' && masterFlow.body) {
          masterFlow.body.forEach((item) => {
            item.label = `${item.key}(${item.desc})`
          })
          setMasterFlow(masterFlow.body)
        }
      }
    })()

    const flow = new FlowChart({
      containerId: 'flow-strategy',
      type: FLOW_TYPE.SELECTOR,
      nodesRule: {
        [NODE_TYPE.ROUTE]: {
          maxLimitForPath: 3,
        },
      },
      graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
      //onNodeClick: this.handleNodeClick,
      mode: 'view',
      onNodeClick: (nodeId, data) => nodeDbClick(nodeId, data, flow),
      onNodeEdit: (nodeId, data) => {
        nodeDbClick(nodeId, data, flow)
      },
      renderNodeContent: (nodeId, data) => {
        if (NODE_TYPE.ROUTE == data.nodeData.type) {
          return data.busiData.desc || '路由'
        } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
          return data.busiData.desc || 'default'
        } else if (NODE_TYPE.DECISION_FLOW == data.nodeData.type) {
          return data.busiData.desc || '主决策流'
        }
      },
    })
    setFlow(flow)
    updateBusiData(flow, nodeDetail)
  }, [])

  const nodeDbClick = async (nodeId, data, flow) => {
    setCurrentNode({ nodeId, data: { ...data } })
    let res = {}
    //去掉高亮
    flow.unHighlight()
    switch (data.nodeData.type) {
      case NODE_TYPE.DECISION_FLOW:
        if (data.busiData.flowNo) {
          res = await masterFlowDetail({
            flowNo: data.busiData.flowNo,
            ruleVersion: '',
          })
          if (res.code == '0') {
            setChildFlowData({
              type: FLOW_TYPE.DECISION_FLOW,
              id: data.busiData.flowNo,
              details: res.body,
            })
          }
        } else {
          setChildFlowData({
            type: FLOW_TYPE.DECISION_FLOW,
            id: '',
            details: {},
          })
        }
        setFlowVisible(true)
        break
      case NODE_TYPE.ROUTE:
      case NODE_TYPE.ROUTE_DEFAULT:
        setVisible(true)
        break
    }
  }

  const onClose = () => {
    setVisible(false)
    setFlowVisible(false)
  }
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
      await myGraphRef.current.getGraphData()
      if (result.code == '-1') {
        warning({
          title: `条件表达式验证错误`,
          content: <div className="whitespace-break-spaces">{result.message.join('\n\r')}</div>,
        })
        return
      }
    }
    if (NODE_TYPE.ROUTE_DEFAULT == nodeData.type) {
      //default节点处理
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.ROUTE_DEFAULT}_${Date.now()}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
      })
    } else if (NODE_TYPE.ROUTE == nodeData.type) {
      //路由节点处理
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.ROUTE}_${Date.now()}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
      })
    } else if (NODE_TYPE.DECISION_FLOW == nodeData.type) {
      //决策流节点的处理
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.ROUTE_DEFAULT}_${Date.now()}`,
        desc: param.desc,
        flowNo: param.flowNo,
      })
    }
    onClose()
  }
  const onView = async () => {
    await drawFormRef.current.validateFields(['flowNo'])
    const param = drawFormRef.current.getFieldValue()
    window.open(`/flow/deciFlow/detailsView?ruleNo=${param.flowNo}`)
  }
  return (
    <div className={styles.fmDetails}>
      <Card title="基本信息(选择器)" variant="borderless">
        <ProDescriptions
          actionRef={actionRef}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '接入点',
              dataIndex: 'epNos',
            },
            {
              title: '选择器名称',
              dataIndex: 'selectorNo',
            },
            {
              title: '场景',
              dataIndex: 'sceneCodes',
              render: (value, { sceneCodes = [] }) => {
                return <span>{sceneCodes?.join(',')}</span>
              },
            },
            {
              title: '选择器描述',
              dataIndex: 'selectorDesc',
            },
            {
              title: '执行方式',
              dataIndex: 'executeType',
              render: (val) => {
                return <span>{val == 'SYNC' ? '正式' : '观察'}</span>
              },
            },
            {
              title: '备注信息',
              dataIndex: 'remark',
            },
          ]}></ProDescriptions>
      </Card>
      <Card title="配置信息" extra={<FlowDescView type={FLOW_TYPE.SELECTOR} />}>
        <Row>
          <Col span={24} style={{ paddingBottom: '30px' }}>
            {/* 画布自适应 */}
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

      <Drawer
        title="路由节点详情"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={onClose}
        open={visible}>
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
              configNo={ruleNo}
              configVersion={ruleVersion}
              configType="flowNode"
              highlightID={[]}
              mode="view"
            />
          </Col>
          <div className="justify-end mt10 flex pa b0 r10">
            <Button className="mr10" onClick={onClose}>
              取消
            </Button>
          </div>
        </Form>
      </Drawer>

      <Drawer
        title="主决策流节点详情"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={onClose}
        open={flowVisible}>
        <Form
          hideRequiredMark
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
          <Col span={24}>
            {/* <Form.Item
              name="flowNo"
              label="主决策流"
              {...customLayout}
              rules={[{ required: true, message: '请选择主决策流' }]}>
              <Select placeholder="请选择主决策流" showSearch options={masterFlow}></Select>
            </Form.Item> */}

            <Form.Item label="主决策流">
              <div className="flex items-center">
                <Form.Item
                  name="flowNo"
                  style={{ width: '85%' }}
                  rules={[{ required: true, message: '请选择主决策流' }]}>
                  <Select
                    placeholder="请选择主决策流"
                    showSearch
                    options={masterFlow}
                    disabled></Select>
                </Form.Item>
                <span className="ml10 mb24">
                  <a className="mr5" onClick={onView}>
                    查看
                  </a>
                </span>
              </div>
            </Form.Item>
          </Col>
          <ChildFlowView childFlowData={childFlowData} isShow={flowVisible} />
          <div className="justify-end mt10 flex absolute bottom-0 right-10px">
            <Button className="mr10" onClick={onClose}>
              取消
            </Button>
          </div>
        </Form>
      </Drawer>
      <CommonHistoryList
        historyType="FLOW_SELECTOR"
        ruleNo={details.selectorNo}
        editAuth={isCanOption(roles, ['nse_flow_selector:edit', 'B00000184'])}
      />
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/flow/selector')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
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
export default connect(mapStateToProps)(DetailsView)
