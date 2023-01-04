import React, { useState, useEffect, useRef } from 'react'
import {
  Form,
  Card,
  Row,
  Col,
  Space,
  Button,
  Modal,
  Drawer,
  Input,
  DatePicker,
  Select,
  Radio,
  Popover,
  TreeSelect,
  Tooltip,
  Typography,
} from 'antd'
import { PlusOutlined, ExclamationCircleOutlined, DeleteTwoTone } from '@ant-design/icons'

const { Option } = Select
const { TextArea } = Input
const { warning } = Modal
import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ProFormCheckbox,
} from '@ant-design/pro-form'
import ProTable, { EditableProTable } from '@ant-design/pro-table'
import { connect } from 'react-redux'

import { querystring } from '@ctrip/nfes-util'
import { existRepeatingElement } from '@/utils/common'
// import SceneLog from '../../Components/SceneLog'
import { getEnableFlowList, deciTreeSave } from '@/services/flow'
import { checkQualified } from '@/utils/common'

import FlowChart from '@/components/FlowChart'
import GraphView from '@/components/Graph2'
import { ActionContent } from '@/components/TipsDesc/flow'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
//import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import {
  resultCode,
  actions,
  ACTIONS_TYPE,
  NODE_NAME_TYPE,
  layout2,
  RESULTCODE_TYPE,
} from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import {compareNodeData} from '@/utils/flow'
import './index.ctc.css'
import './index.scss'
//
const customLayout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 20,
  },
}

const riskLevelContent = (
  <div>
    <p>通过:0-80,90-99</p>
    <p>拒绝:200及以上</p>
    <p>事中审核:100-199</p>
    <p>核身:81-89</p>
  </div>
)

function Detail(props) {
  const { details, goto, type, eventPoint, treeData } = props
  const [form] = Form.useForm()
  const myGraphRef = useRef()
  const formRef = useRef()
  const drawFormRef = useRef()
  const actionRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [deciVisible, setDeciVisible] = useState(false) //决策节点显示的状态标识
  const [enableFlowList, setEnableFlow] = useState([])
  const [defaultId, setDefaultId] = useState(0)
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', recogniList: [], actions: [] } },
  })
  useEffect(() => {
    ;(async () => {
      const masterFlow = await getEnableFlowList()
      if (masterFlow.code == '0' && masterFlow.body) {
        masterFlow.body.forEach((item) => {
          item.label = `${item.key}(${item.desc})`
        })
        setEnableFlow(masterFlow.body)
      }
    })()

    const flow = new FlowChart({
      containerId: 'flow-strategy',
      type: FLOW_TYPE.DECISION_TREE,
      graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
      //graphData: mock,
      //onNodeClick: this.handleNodeClick,
      onNodeDbClick: (nodeId, data) => nodeDbClick(nodeId, data, flow),
      onNodeEdit: (nodeId, data) => {
        nodeDbClick(nodeId, data, flow)
      },
      renderNodeContent: (nodeId, data) => {
        if (NODE_TYPE.DECISION == data.nodeData.type) {
          return data.busiData.desc || '决策'
        } else if (NODE_TYPE.ROUTE == data.nodeData.type) {
          return data.busiData.desc || '路由'
        } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
          return data.busiData.desc || 'default'
        }
      },
    })
    setFlow(flow)
  }, [])

  const nodeDbClick = (nodeId, data, flow) => {
    //去掉高亮
    let newdata = Object.assign({}, data)
    flow.unHighlight()
    switch (data.nodeData.type) {
      case NODE_TYPE.ROUTE:
        if (!formRef.current.getFieldValue('masterDecisionFlowNo')) {
          warning({
            title: '主决策流不可为空',
            content: '路由节点中的决策指标,需先指定主决策流才能获取',
          })
          return
        }
        setCurrentNode({ nodeId, data })
        setVisible(true)
        break
      case NODE_TYPE.DECISION:
        if (!data.busiData.actions) {
          //初始决策操作给一个空数组
          newdata.busiData.actions = []
        }
        setCurrentNode({ nodeId, data })
        setDeciVisible(true)
        break
    }
  }

  //暂存
  const tempSubmit = async () => {
    await formRef.current.validateFields()
    const values = formRef.current.getFieldsValue()
    submit({ ...values, temporaryTag: true })
  }
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    let newActions = []
    //先检查下画布中数据是否合法
    let flowData = flowChart.getGraphData()
    //default节点因不能点击，给它赋予一些默认值
    flowData.nodes.forEach((item, index) => {
      const name = item.data.busiData.name
      const type = item.data.nodeData.type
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
          content: <div className="wsbs">{errTitle.join('\n\r')}</div>,
        })
        return
      }
    }
    flowData = flowChart.getGraphData()
    let flowParam = {
      startNode: {},
      routeNodes: [],
      defaultNodes: [],
      decisionNodes: [],
      flowEdges: [],
    }
    flowData.nodes.forEach((item) => {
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
        case NODE_TYPE.DECISION:
          //决策节点
          //actions要重新处理下，序列化后给后端
          newActions = []
          busiData.actions?.forEach((item) => {
            newActions.push({ action: item.action, subjectJson: JSON.stringify(item.subjectJson) })
          })
          flowParam['decisionNodes'].push({ ...busiData, actions: newActions })
          break
      }
    })
    flowData.edges.forEach((item) => {
      const { id, data, source, target } = item
      const sourceData = flowChart.getNodeData(source.cell)
      const targetData = flowChart.getNodeData(target.cell)
      flowParam['flowEdges'].push({
        desc: id,
        instruct: data.level || '',
        name: id,
        source: source.cell == 'start' ? NODE_TYPE.START : sourceData.busiData.name, //source如果是开始节点的话，因为没有busiData,直接写死start
        target: targetData.busiData.name,
      })
    })
    const param = {
      ...values,
      ...flowParam,
      flowGraphJson: JSON.stringify(flowData),
    }
    if (type == 'edit') {
      param.id = details.id
    }
    try {
      //  Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
      let result = await deciTreeSave(param)
      warning({
        title: `决策子流变更`,
        content: <>{result.code == '0' ? '操作成功' : result.message}</>,
        afterClose: () => {
          if (result.code == '0') {
            goto('/flow/deciTree')
          }
        },
      })
      // Loading.hide()
    } catch (e) {
      // Loading.hide()
    }
  }
  const getFlowData = () => {
    // const flowdata = myFlowRef.current.getFlowData()
    // console.log(flowdata)
    console.log('getGraphData', flowChart.getGraphData())
    const verifyGraph = flowChart.verifyGraph()
    console.log('verifyGraph', verifyGraph)
  }
  const onCloseForOK = async () => {
    setVisible(false)
    setDeciVisible(false)
  }
  const onClose = async () => {
    let data = {}
    const param = drawFormRef.current.getFieldValue()
    const nodeDataType = currentNode.data.nodeData.type
    if (NODE_TYPE.ROUTE ==nodeDataType ) {
      const result = await myGraphRef.current.getGraphData()
      data = {
        desc:param.desc,
        expressionJson:result.graphJSON
      }
    } else if (NODE_TYPE.DECISION == nodeDataType) {
      data = {
        desc:param.desc,
        result: param.result,
        riskLevel: param.riskLevel,
        codes:param.codes
      }
     
    }
    if (compareNodeData(data,currentNode)) {
      Modal.confirm({
        title: '缓存提醒',
        content: '检测到节点内容有变化，是否先缓存',
        okText: '确认',
        cancelText: '取消',
        onOk: async () => {
          onOK('confirm')       
          setVisible(false)
          setDeciVisible(false)
        },
        onCancel: () => {
          setVisible(false)
          setDeciVisible(false)
        }
        // centered: true,
      })
      return 
    }

    setVisible(false)
    setDeciVisible(false)
  }
  const actionAdd = () => {
    let newdata = Object.assign({}, currentNode)
    let subjectJson = {}
    const action = drawFormRef.current.getFieldValue('action')
    if (!action) {
      warning({
        title: '缺少决策类型',
        content: '请先选择决策类型',
      })
      return
    }
    switch (action) {
      case ACTIONS_TYPE.SEND_QMQ:
        subjectJson = { topic: '', body: '' }
        break
      case ACTIONS_TYPE.SEND_EMAIL:
        subjectJson = { receivers: '', subject: '', content: '' }
        break
      case ACTIONS_TYPE.CREATE_WORKER_ORDER:
        subjectJson = { order_type: '' }
        break
      case ACTIONS_TYPE.PUSH_COUNTER_LIST:
        subjectJson = { no: '', prop: '', time: '' }
        break
    }
    newdata.data.busiData.actions.push({ action, subjectJson })
    setCurrentNode(newdata)
  }
  const actionOpt = (type, rowIndex, itemName, itemVal) => {
    let newdata = Object.assign({}, currentNode)
    if (type == 'del') {
      newdata.data.busiData.actions.splice(rowIndex, 1)
    } else if (type == 'change') {
      newdata.data.busiData.actions[rowIndex].subjectJson[itemName] = itemVal
      newdata.data.busiData.actions[rowIndex].isEqualBegin = /^=/.test(itemVal)
    }
    setCurrentNode(newdata)
  }
  const renderActions = (actions = []) => {
    const actionDom = actions.map((item, index) => {
      let dom = <></>
      switch (item.action) {
        case ACTIONS_TYPE.SEND_QMQ:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.SEND_QMQ}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'发送QMQ消息'} disabled />

                <div className="df mb5">
                  <span className="ant-input-group-addon w121 pt5">QMQ主题</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.topic}
                    onChange={(e) => actionOpt('change', index, 'topic', e.target.value)}
                  />
                </div>

                <div className="df mb5">
                  <span className="ant-input-group-addon w121 pt5">消息内容</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.body}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                    onChange={(e) => actionOpt('change', index, 'body', e.target.value)}
                  />
                </div>
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
        case ACTIONS_TYPE.SEND_EMAIL:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.SEND_EMAIL}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'发送邮件'} disabled />
                <Input
                  className="mb5"
                  addonBefore="收件人"
                  defaultValue={item.subjectJson.receivers}
                  onChange={(e) => actionOpt('change', index, 'receivers', e.target.value)}
                />

                <div className="df mb5">
                  <span className="ant-input-group-addon w121 pt5">邮件主题</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.subject}
                    onChange={(e) => actionOpt('change', index, 'subject', e.target.value)}
                  />
                </div>

                <div className="df mb5">
                  <span className="ant-input-group-addon w121 pt5">邮件内容</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.content}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                    onChange={(e) => actionOpt('change', index, 'content', e.target.value)}
                  />
                </div>
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
        case ACTIONS_TYPE.CREATE_WORKER_ORDER:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.CREATE_WORKER_ORDER}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'生成工单'} disabled />
                <Input
                  className="mb5"
                  addonBefore="工单类型"
                  defaultValue={item.subjectJson.order_type}
                  onChange={(e) => actionOpt('change', index, 'order_type', e.target.value)}
                />
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
        case ACTIONS_TYPE.PUSH_COUNTER_LIST:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.PUSH_COUNTER_LIST}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input
                  className="mb5"
                  addonBefore="类型"
                  defaultValue={'加入counter名单库'}
                  disabled
                />
                <Input
                  className="mb5"
                  addonBefore="名单库编号"
                  defaultValue={item.subjectJson.no}
                  onChange={(e) => actionOpt('change', index, 'no', e.target.value)}
                />
                <div className="df mb5">
                  <span className="ant-input-group-addon w121 pt5">属性</span>
                  <TextArea
                    rows={2}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                    defaultValue={item.subjectJson.prop}
                    onChange={(e) => actionOpt('change', index, 'prop', e.target.value)}
                  />
                </div>
                <Input
                  addonBefore="有效期(天)"
                  defaultValue={item.subjectJson.time}
                  onChange={(e) => actionOpt('change', index, 'time', e.target.value)}
                />
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
      }
      return dom
    })
    return actionDom
  }
  const onOK = async () => {
    //验证form表单中项
    const {
      nodeId,
      data: { busiData, nodeData },
    } = currentNode
    //路由节点的处理
    let result = {}
    const param = drawFormRef.current.getFieldValue()
    if ([NODE_TYPE.ROUTE_DEFAULT, NODE_TYPE.ROUTE].includes(nodeData.type)) {
      result = await myGraphRef.current.getGraphData()
      if (result.code == '-1') {
        warning({
          title: `条件表达式验证错误`,
          content: <div className="wsbs">{result.message.join('\n\r')}</div>,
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
    } else if (NODE_TYPE.DECISION == nodeData.type) {
      //决策节点的处理
      let isNotEmpty = true
      const { desc, result, riskLevel, codes, actions = [] } = param
      actions.forEach((item) => {
        for (let key in item.subjectJson) {
          if (!item.subjectJson[key]) {
            isNotEmpty = false
          }
        }
      })
      if (!isNotEmpty) {
        warning({
          title: `决策操作项不可为空`,
          content: `决策操作项不可为空，请检查决策配置`,
        })
        return
      }
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.DECISION}_${Date.now()}`,
        desc,
        result,
        riskLevel,
        codes,
        actions,
      })
    }
    onCloseForOK()
    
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
        <Card title="基础信息(决策子流)">
          <Row>
            <Col span={24}>
              <ProFormText
                name="treeNo"
                fieldProps={{
                  isreplace: 'true',
                }}
                label="决策子流名称"
                disabled={type == 'edit' ? true : false}
                placeholder="请输入决策子流名称"
                rules={[
                  { required: true, message: '请输入决策子流名称' },
                  { validator: checkQualified },
                ]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="treeDesc"
                label="决策子流描述"
                placeholder="请输入决策子流描述"
                rules={[{ required: true, message: '请输入决策子流描述' }]}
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
        <Card title="配置信息" extra={<FlowDescView type={FLOW_TYPE.DECISION_TREE} />}>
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
        {type == 'edit' && (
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

        <div className={'fmDetails_footer'}>
          <div className={'fmDetails_footer_left'}></div>
          <Space>
            <Button type="primary" onClick={tempSubmit}>
              暂存
            </Button>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/flow/deciTree')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>

      <Drawer
        title="路由节点详情"
        width={'70%'}
        destroyOnClose={true}
        onClose={onClose}
        visible={visible}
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
              masterFlowNo={formRef.current?.getFieldValue('masterDecisionFlowNo')}
              id="graph-strategy"
              graphData={currentNode.data.busiData.expressionJson}
              highlightID={[]}
              className={"mih500 graphBorder w100b"}
            />
          </Col>
          <div className="jcfe mt10 df">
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
        title={<b>决策节点详情</b>}
        width={'40%'}
        destroyOnClose={true}
        onClose={onClose}
        visible={deciVisible}>
        <Form
          ref={drawFormRef}
          onFinish={onOK}
          {...customLayout}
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
            <Form.Item
              name="result"
              label="决策结果"
              rules={[{ required: true, message: '请输入决策结果' }]}>
              <Radio.Group options={resultCode}></Radio.Group>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="riskLevel"
              label="决策分"
              rules={[
                { required: true, message: '请输入决策分' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    const result = getFieldValue('result')
                    const riskLevel = value
                    let checkRiskLevel = false
                    switch (result) {
                      case RESULTCODE_TYPE.PASS:
                        //通过
                        if (
                          (riskLevel >= 0 && riskLevel <= 80) ||
                          (riskLevel >= 90 && riskLevel <= 99)
                        ) {
                          checkRiskLevel = true
                        }
                        break
                      case RESULTCODE_TYPE.REFUSE:
                        //拒绝
                        if (riskLevel >= 200) {
                          checkRiskLevel = true
                        }
                        break
                      case RESULTCODE_TYPE.REVIEW:
                        //事中审核
                        if (riskLevel >= 100 && riskLevel <= 199) {
                          checkRiskLevel = true
                        }
                        break
                      case RESULTCODE_TYPE.AUTHENTIC:
                        //核身
                        if (riskLevel >= 81 && riskLevel <= 89) {
                          checkRiskLevel = true
                        }
                        break
                    }
                    if (!checkRiskLevel) {
                      return Promise.reject(new Error('决策分跟决策结果不匹配，请查看对应说明'))
                    } else {
                      return Promise.resolve()
                    }
                  },
                }),
              ]}>
              <Input
                placeholder="请输入决策分"
                addonAfter={
                  <Popover content={riskLevelContent} title="分值说明">
                    <ExclamationCircleOutlined className="ml10" />
                  </Popover>
                }
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="codes" label="决策码">
              <TreeSelect
                showSearch
                treeNodeFilterProp="title"
                allowClear
                dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                treeData={treeData}
                placeholder="请选择决策码"
                multiple
                treeDefaultExpandAll
              />
            </Form.Item>
          </Col>
          {/* <Col span={24}>
            <Form.Item
              label="决策操作">
              <Space>
                <Form.Item name="action" style={{ marginBottom: '0px', width: '250px' }}>
                  <Select
                    placeholder="请选择决策操作"
                    options={actions}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
                <Button type="primary" onClick={actionAdd}>
                  新增决策
                </Button>
                <Popover content={<ActionContent />} title="QMQ消息内容及邮件内容输入说明:">
                  <ExclamationCircleOutlined />
                </Popover>
              </Space>
            </Form.Item>
          </Col>
          <Col span={24}>{renderActions(currentNode.data.busiData.actions)}</Col> */}

          <div className="jcfe mt10 df pa b0 r10">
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
