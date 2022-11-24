import { useEffect, useRef, useState } from 'react'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import {
  deciTreeQueryEnable,
  identifTreeQueryEnable,
  isOpenDomain,
  identiDetail,
} from '@/services/flow'
import { NODE_NAME_TYPE } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import { Button, Card, Col, Drawer, Form, Input, Modal, Row, Select, Space, Spin } from 'antd'
import FlowChart from '@/components/FlowChart'
import ProTable from '@ant-design/pro-table'
import GraphView from '@/components/Graph2'
import { layoutLong } from '@/views/config/dataType'
import './index.ctc.css'
import './index.scss'
export default function RecognFlowForMaster(props) {
  const { visible = false, type, id } = props.nodeClickData
  const [details, setDetails] = useState({})
  const [regModalVisible, setRegModalVisible] = useState(visible)
  const [indiModalVisible, setIndiModalVisible] = useState(false)
  const [isLoading, setLoading] = useState(false)
  const myGraphRef = useRef()
  const [routerVisible, setRouterVisible] = useState(false) //路由节点显示的状态标识
  const [ruleSetVisible, setRuleSetVisible] = useState(false) //规则集节点显示的状态标识
  const [metricVisible, setMetricSetVisible] = useState(false) //决策指标节点显示的状态标识
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '' } },
  })

  const regModelOK = () => {}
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
      render: (code, record) => {
        if (code != '-' && code.length > 0) {
          return <span className="wsbs">{code.join('\n\r')}</span>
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
  const indicatorColumns = [
    {
      title: '指标规则名称',
      dataIndex: 'indicatorRuleNo',
      ellipsis: true,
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
        return <span className="wsbs">{record.assignedIndicators.join('\n\r')}</span>
      },
    },
    {
      title: '操作',
      key: 'option',
      width: 80,
      render: (_, record, index) => {
        //const nodeCode = drawFormRef.current?.getFieldValue('name')
        const nodeCode = currentNode.data.busiData.name
        const indicatorRuleNo = record.indicatorRuleNo
        const ruleVersion = ''
        return [
          <>
            <a
              href={`/flow/indicator/detailsView?ruleNo=${details.treeNo}&ruleVersion=${ruleVersion}&nodeCode=${nodeCode}&indicatorRuleNo=${indicatorRuleNo}`}
              target="_blank"
              rel="noreferrer">
              查看
            </a>
          </>,
        ]
      },
    },
  ]
  // useEffect(() => {

  // }
  // )
  useEffect(() => {
    ; (async () => {
      if (visible == true && id) {
        const res = await identiDetail({
          treeNo: id,
          ruleVersion: '',
        })
        if (res.code == '0') {
          setDetails(res.body)
        }
      }
    })()
    },[props.nodeClickData])
  useEffect(() => {
    if (visible == true) {
      setRegModalVisible(true)
      const setInter = setInterval(() => {
        if (document.getElementById('regon-strategy')) {
          const regonFlow = new FlowChart({
            containerId: 'regon-strategy',
            type: FLOW_TYPE.RECOGNITION_TREE,
            graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
            //graphData: mock,
            //onNodeClick: this.handleNodeClick,
            mode: 'view',
            onNodeClick: (nodeId, data) => {
              const className = event.target.className
              //遇到特定处理的节点(classname为custom-event),执行自定义的事件，其它情况默认展开侧边栏
              if (className.indexOf('custom-event') > -1) {
                // regonclick(nodeId, data)
              } else {
                nodeDbClick(nodeId, data)
              }
            },
            onNodeEdit: (nodeId, data) => {
              //nodeDbClick(nodeId, data)
            },
            renderNodeContent: (nodeId, data) => {
              if (NODE_TYPE.ROUTE == data.nodeData.type) {
                return data.busiData.desc || '路由'
              } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
                return data.busiData.desc || 'default'
              } else if (NODE_TYPE.RULE_SET == data.nodeData.type) {
                return data.busiData.desc || '深度规则集'
              } else if (NODE_TYPE.DECISION_METRICS == data.nodeData.type) {
                //return data.busiData.desc || '决策指标'
                //const metrisList = details
                const indicatorNodes = details.decisionIndicatorNodes?.filter((item) => {
                  return item.name == data.busiData?.name
                })
                return (
                  <div>
                    <div className="mb20">{data.busiData.desc || '决策指标'}</div>
                    <span className="c006705 db fwb">指标明细</span>
                    {indicatorNodes[0]?.decisionIndicatorRules?.map((item) => {
                      return (
                        <a
                          className="custom-event db"
                          key={item.indicatorRuleNo}
                          onClick={() =>
                            indicatorHandle(indicatorNodes[0].name, item.indicatorRuleNo)
                          }>
                          {item.indicatorRuleDesc}
                        </a>
                      )
                    })}
                  </div>
                )
              }
            },
          })
          setLoading(false)
          clearInterval(setInter)
        }
      }, 500)
    }
 
  }, [props.nodeClickData])

  const indicatorHandle = async (name, indicatorRuleNo) => {
    const res = await identiDetail({
      treeNo: id,
      ruleVersion: '',
    })
    if (res.code != '0') {
      return
    }
    let graphData = {}
    const decisionIndicator = res.body.decisionIndicatorNodes.filter((item) => {
      return item.name == name
    })
    // const rule = decisionIndicator[0]?.decisionIndicatorRules[ruleIndex]
    const rule =
      decisionIndicator[0]?.decisionIndicatorRules.filter((item) => {
        return item.indicatorRuleNo == indicatorRuleNo
      })[0] || {}
    graphData = rule.flowGraphJson
    graphData = graphData && JSON.parse(graphData)
    // setIndicRule({
    //   indicatorRuleNo: rule.indicatorRuleNo,
    //   indicatorRuleDesc: rule.indicatorRuleDesc,
    //   treeNo: details.treeNo,
    // })
    setIndiModalVisible(true)
    const setInter = setInterval(() => {
      if (document.getElementById('indicator-strategy')) {
        const flow = new FlowChart({
          containerId: 'indicator-strategy',
          type: FLOW_TYPE.DECISION_METRICS,
          graphData: graphData,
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
            } else if (NODE_TYPE.ASSIGN == data.nodeData.type) {
              return data.busiData.desc || '赋值'
            }
          },
        })
        setLoading(false)
        clearInterval(setInter)
      }
    }, 500)
  }
  const nodeDbClick = (nodeId, data) => {
    let indicatorNodes = []
    switch (data.nodeData.type) {
      case NODE_TYPE.RULE_SET:
        setCurrentNode({ nodeId, data })
        setRuleSetVisible(true)
        break
      case NODE_TYPE.ROUTE:
      case NODE_TYPE.ROUTE_DEFAULT:
        setCurrentNode({ nodeId, data })
        setRouterVisible(true)
        break
      case NODE_TYPE.DECISION_METRICS:
        //重新取接口中的指标信息，塞到节点中
        console.log('details---',details)
        indicatorNodes = details.decisionIndicatorNodes?.filter((item) => {
          return item.name == data.busiData?.name
        })
        data.busiData.decisionIndicatorRules = indicatorNodes[0]?.decisionIndicatorRules || []
        setCurrentNode({ nodeId, data })
        setMetricSetVisible(true)
        break
    }
  }

  const onClose = () => {
    const { nodeId, data } = currentNode
    switch (data.nodeData.type) {
      case NODE_TYPE.RULE_SET:
        setRuleSetVisible(false)
        break
      case NODE_TYPE.ROUTE:
      case NODE_TYPE.ROUTE_DEFAULT:
        setRouterVisible(false)
        break
      case NODE_TYPE.DECISION_METRICS:
        setMetricSetVisible(false)
        break
    }
  }

  const getAssignList = (list) => {
    let assingList = []
    list.forEach((item) => {
      const { indicatorRuleNo, indicatorRuleDesc, assignedIndicators = [] } = item
      assingList.push({ indicatorRuleNo, indicatorRuleDesc, assignedIndicators })
    })
    return assingList
  }
  const onView = () => {
    const { data } = currentNode
    // await drawFormRef.current.validateFields(['ruleSetNo'])
    const ruleSetNo = data.busiData.ruleSetNo
    window.open(`/strategy-manage/rule-depths/detailsView?ruleNo=${ruleSetNo}`)
  }
  return (
    <div>
      <Modal
        title={'识别子流'}
        width={'80%'}
        visible={regModalVisible}
        // visible={true}
        destroyOnClose={true}
        onCancel={() => setRegModalVisible(false)}
        onOk={regModelOK}>
        <Spin size="large" spinning={isLoading}>
          <div
            style={{
              width: '100%',
              height: '500px',
              flex: 1,
              display: 'flex',
              border: '1px solid #eaeaea',
            }}>
            <div id="regon-strategy" style={{ flex: 1 }}></div>
          </div>
        </Spin>
      </Modal>
      <Drawer
        title="路由节点详情"
        width={'70%'}
        destroyOnClose={true}
        onClose={() => onClose()}
        visible={routerVisible}
        // bodyStyle={{ paddingBottom: 80 }}
        // extra={
        // }
      >
        <Form
          initialValues={{
            ...currentNode.data.busiData,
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
                rules={[{ required: true, message: '请输入节点描述' }]}>
                <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
              </Form.Item>
            </Col>
          </Row>
          <div className="fwb mb10">配置信息</div>
          <Col span={24}>
            <GraphView
              graphRef={myGraphRef}
              id="graph-strategy"
              masterFlowNo={details.masterDecisionFlowNo}
              graphData={currentNode.data.busiData.expressionJson}
              highlightID={[]}
              className="mih500 graphBorder w100b"
            />
          </Col>
          <div className="jcfe mt10 df">
            <Button className="mr10" onClick={() => onClose('router')}>
              取消
            </Button>
          </div>
        </Form>
      </Drawer>

      <Drawer
        title="深度规则集节点详情"
        width={'40%'}
        destroyOnClose={true}
        onClose={onClose}
        visible={ruleSetVisible}>
        <Form
          hideRequiredMark
          {...layoutLong}
          initialValues={{
            ...currentNode.data.busiData,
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
              rules={[{ required: true, message: '请输入节点描述' }]}>
              <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
            </Form.Item>
          </Col>
          {/* </Row> */}
          <div className="fwb mb10">配置信息</div>
          <Col span={24}>
            <Form.Item label="深度规则集">
              <div className="df aic">
                <Form.Item
                  name="ruleSetNo"
                  style={{ width: '90%' }}
                  rules={[{ required: true, message: '请选择深度规则集' }]}>
                  <Select placeholder="请选择深度规则集" showSearch />
                </Form.Item>
                <span className="ml10 mb24 w10b">
                  <a className="mr5" onClick={onView}>
                    查看
                  </a>
                </span>
              </div>
            </Form.Item>
          </Col>
          <div className="jcfe mt10 df pa b0 r10">
            <Button className="mr10" onClick={onClose}>
              取消
            </Button>
            {/* <Button type="primary" htmlType="submit">
              确定
            </Button> */}
          </div>
        </Form>
      </Drawer>
      <Drawer
        title="决策指标节点详情"
        width={'40%'}
        destroyOnClose={true}
        onClose={onClose}
        visible={metricVisible}>
        <Form
          hideRequiredMark
          initialValues={{
            ...currentNode.data.busiData,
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
              rules={[{ required: true, message: '请输入节点描述' }]}>
              <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
            </Form.Item>
          </Col>
          {/* </Row> */}
          <div className="fwb mb10">配置信息</div>
          <Col span={24}>
            {/* {currentNode.data.busiData?.indicator?.length > 0 && ( */}
            <>
              <div className="mb20">决策指标详情</div>
              <ProTable
                headerTitle=""
                rowKey="ruleNo"
                columns={indicatorColumns}
                manualRequest={false}
                toolBarRender={false}
                bordered
                pagination={{ pageSize: 10 }}
                dataSource={getAssignList(currentNode.data.busiData?.decisionIndicatorRules || [])}
                search={false}></ProTable>
            </>
            {/* )} */}
          </Col>
          <div className="jcfe mt10 df pa b0 r10">
            <Button className="mr10" onClick={onClose}>
              取消
            </Button>
            {/* <Button type="primary" htmlType="submit">
              确定
            </Button> */}
          </div>
        </Form>
      </Drawer>

      <Modal
        title={'决策指标节点'}
        width={'65%'}
        visible={indiModalVisible}
        // visible={true}
        destroyOnClose={true}
        onCancel={() => setIndiModalVisible(false)}>
        <Spin size="large" spinning={isLoading}>
          <div
            style={{
              width: '100%',
              height: '500px',
              flex: 1,
              display: 'flex',
              border: '1px solid #eaeaea',
            }}>
            <div id="indicator-strategy" style={{ flex: 1 }}></div>
          </div>
        </Spin>
      </Modal>
    </div>
  )
}
