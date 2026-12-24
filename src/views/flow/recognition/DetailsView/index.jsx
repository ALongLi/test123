import CommonHistoryList from '@/components/CommonHistoryList'
import { Button, Card, Col, Drawer, Form, Input, Modal, Row, Select, Space } from 'antd'
import { useEffect, useRef, useState } from 'react'
const { warning } = Modal

import ProDescriptions from '@ant-design/pro-descriptions'
import ProTable from '@ant-design/pro-table'
import { connect } from 'react-redux'

import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import {
  flowNodeDetail,
  getEnableFlowList,
  getRuleSetDetail,
  getRuleSetList,
  isOpenDomain,
  NodeDetail,
} from '@/services/flow'
import { isCanOption } from '@/utils/member'
import { layoutLong, NODE_NAME_TYPE } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import FlowChart from '@/components/FlowChart'
import ChildFlowView from '@/views/flow/component/childFlow'
import { updateBusiData } from '@/utils/flow'
import styles from './index.module.scss'
import ProForm from '@ant-design/pro-form'
import RuleConfig from '../../indicator/Detail/RuleConfig'
import { formatBackDomData } from '../../indicator/Detail/transform'
import { useAsyncEffect } from 'ahooks'
import { getAttrFeature, getOperators } from '@/services/graph'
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

function DetailsView(props) {
  const { details, goto, roles, nodeDetail } = props
  const { ruleNo, type } = props.query
  const ruleVersion = props.query.ruleVersion || details.treeVersion //url上带了ruleversion则取之，没有的话用details中的，觪决从主流进来没有version
  const actionRef = useRef()
  const ruleFormRef = useRef()

  const formRef = useRef()
  const drawFormRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [enableFlowList, setEnableFlow] = useState([])
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [ruleSetVisible, setRuleSetVisible] = useState(false) //规则集节点显示的状态标识
  const [metricVisible, setMetricSetVisible] = useState(false) //决策指标节点显示的状态标识
  const [graphVersion, seGraphVersion] = useState(() => 3) //路由节点显示的状态标识,默认是3，都不显示

  const [ruleSetList, setRuleSetList] = useState({}) //规则集
  const [childFlowData, setChildFlowData] = useState({ type: '', id: '', details: {} })
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '' } },
  })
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
                //决策指标节点，点击了某个具体指标，则把对应数据筛出来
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
      width: 80,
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
      const flow = new FlowChart({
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
        mode: 'view',
        onNodeClick: (nodeId, data) => {
          if (data.nodeData.type == 'SELECT_GROUP') {
            //框选组件不处理点击
            return
          }
          const className = event.target.className
          //遇到特定处理的节点(classname为custom-event),执行自定义的事件，其它情况默认展开侧边栏
          if (className.indexOf('custom-event') > -1) {
            // regonclick(nodeId, data)
          } else {
            nodeDbClick(nodeId, data, flow)
          }
        },
        onNodeEdit: (nodeId, data) => {
          nodeDbClick(nodeId, data, flow)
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
                  <div className="c-#006705 font-bold">指标明细</div>
                  {decisionIndicatorRules?.map((item, index) => {
                    return (
                      <a
                        className="block custom-event"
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
          }
        },
      })

      const nodes = JSON.parse(details.flowGraphJson).nodes
      nodes.forEach((item) => {
        const {
          data: {
            busiData: { name, desc },
            nodeData,
          },
          id,
        } = item
        if (nodeData.type != NODE_TYPE.DECISION_METRICS) return
        //识别树和决策指标规则是多个页面操作，需要把服务端数据回填到识别树中的决策节点
        const decisionIndicator = details.decisionIndicatorNodes.filter((item, index) => {
          return item.name == name
        })
        flow.updateNodeData(id, {
          name,
          desc,
          decisionIndicatorRules: decisionIndicator[0]?.decisionIndicatorRules || [],
        })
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
  const nodeDbClick = async (nodeId, data, flow, nodeItemId) => {
    let rulesSetDetail = {}
    //去掉高亮
    flow.unHighlight()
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
      case NODE_TYPE.ROUTE_DEFAULT:
        setCurrentNode({ nodeId, data })
        setVisible(true)
        break
      case NODE_TYPE.DECISION_METRICS: {
        //重新取接口中的指标信息，塞到节点中
        const res = await NodeDetail({
          nodeId: data.busiData.name,
          ruleNo,
          ruleVersion,
          type: 'indicatorRule',
        })
        data.busiData.entities = res.entities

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

  const onClose = () => {
    setVisible(false)
    setRuleSetVisible(false)
    setMetricSetVisible(false)
    seGraphVersion(3)
  }
  const onOK = async () => {
    //验证form表单中项
    const {
      nodeId,
      data: { busiData, nodeData },
    } = currentNode
    let result = {}
    const param = drawFormRef.current.getFieldValue()
    if ([NODE_TYPE.ROUTE_DEFAULT, NODE_TYPE.ROUTE].includes(nodeData.type)) {
      //路由节点的处理
      result = await myGraphRef.current.getGraphData()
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
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.ROUTE_DEFAULT}_${Date.now()}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
      })
    } else if (NODE_TYPE.ROUTE == nodeData.type) {
      //更新节点中数据
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.ROUTE}_${Date.now()}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
      })
    } else if (NODE_TYPE.RULE_SET == nodeData.type) {
      //规则集节点的处理
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.RULE_SET}_${Date.now()}`,
        desc: param.desc,
        ruleSetNo: param.ruleSetNo,
      })
    } else if (NODE_TYPE.DECISION_METRICS == nodeData.type) {
      //决策指标节点处理
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.DECISION_METRICS}_${Date.now()}`,
        desc: param.desc,
        decisionIndicatorRules: currentNode.data.busiData?.decisionIndicatorRules || [],
      })
    }

    onClose()
  }
  const onView = async () => {
    await drawFormRef.current.validateFields(['ruleSetNo'])
    const param = drawFormRef.current.getFieldValue()
    window.open(`/strategy-manage/rule-depths/detailsView?ruleNo=${param.ruleSetNo}`)
  }
  const getAssignList = (list) => {
    let assingList = []
    list.forEach((item) => {
      const { indicatorRuleNo, indicatorRuleDesc, assignedIndicators = [] } = item
      assingList.push({
        indicatorRuleNo,
        indicatorRuleDesc,
        assignedIndicators: assignedIndicators || [],
      })
    })
    return assingList
  }
  return (
    <div className={styles.fmDetails}>
      <Card title="基本信息(识别子流)" variant="borderless">
        <ProDescriptions
          actionRef={actionRef}
          dataSource={details}
          // request={async () => {
          //   return Promise.resolve({
          //     success: true,
          //     data: {
          //     },
          //   })
          // }}
          column={1}
          columns={[
            {
              title: '识别子流名称',
              dataIndex: 'treeNo',
            },
            {
              title: '识别子流描述',
              dataIndex: 'treeDesc',
            },
            {
              title: '所属主决策流',
              dataIndex: 'masterDecisionFlowNo',
            },
            {
              title: '备注信息',
              dataIndex: 'remark',
            },
          ]}></ProDescriptions>
      </Card>
      <Card title="配置信息" extra={<FlowDescView type={FLOW_TYPE.RECOGNITION_TREE} />}>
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
              masterFlowNo={details.masterDecisionFlowNo}
              configNo={ruleNo}
              configVersion={ruleVersion}
              configType="flowNode"
              highlightID={[]}
              mode="view"
            />
          </Col>
          <div className="justify-end mt10 flex">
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
          <Col span={24}>
            <Form.Item label="深度规则集">
              <div className="flex items-center">
                <Form.Item
                  name="ruleSetNo"
                  style={{ width: '90%' }}
                  rules={[{ required: true, message: '请选择深度规则集' }]}>
                  <Select
                    placeholder="请选择深度规则集"
                    showSearch
                    options={ruleSetList}
                    disabled
                    onChange={ruleSetListChange}
                  />
                </Form.Item>
                <span className="ml10 mb24 w10%">
                  <a className="mr5" onClick={onView}>
                    查看
                  </a>
                </span>
              </div>
            </Form.Item>
            {currentNode?.data?.busiData?.dataSource?.deepRules?.length > 0 && (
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
            {/* <Button type="primary" htmlType="submit">
              确定
            </Button> */}
          </div>
        </Form>
      </Drawer>

      <Drawer
        title="决策指标节点详情"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={onClose}
        open={metricVisible}>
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
                rowClassName={(record, index) => {
                  if (record.indicatorRuleNo == childFlowData.id) {
                    return styles.indicatorRow1
                  }
                  return styles.indicatorRow2
                }}
                dataSource={currentNode.data.busiData?.entities}
                search={false}></ProTable>
            </>
            {/* )} */}
          </Col>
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
        </Form>
      </Drawer>
      <CommonHistoryList
        historyType="IDENTIFICATION_TREE"
        ruleNo={details.treeNo}
        editAuth={isCanOption(roles, ['nse_identification_tree:edit', 'B00000041'])}
      />
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/flow/recognition')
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
