import ProForm, { ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { Button, Card, Col, Drawer, Form, Input, Modal, Row, Select, Space } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'

const { warning } = Modal

import { getAllScenesForCPS } from '@/services/common'
import { edit, getEnableFlowList, masterFlowDetail } from '@/services/flow'
import { checkQualified } from '@/utils/common'

import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
//import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { compareNodeData, updateBusiData } from '@/utils/flow'
import { layout, NODE_NAME_TYPE } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import ChildFlowView from '@/views/flow/component/childFlow'
import './index.scss'
import { replaceAndOrSubmit } from '@/views/StrategyManage/RuleSpeed/Details'
import customClog from '@/utils/clogging'

//路由节点最多可经过的层级
const limitForPathConfig = {
  consumerLoanFraud: 6,
  consumerLoanCredit: 6,
}

function Detail(props) {
  const { details, goto, type, eventPoint, eventPointWrite, currentDomain, nodeDetail } = props

  const { ruleNo } = props.query
  const ruleVersion = props.query.ruleVersion || details.treeVersion //url上带了ruleversion则取之，没有的话用details中的，觪决从主流进来没有version
  const [form] = Form.useForm()
  const formRef = useRef()
  const drawFormRef = useRef()
  const myFlowRef = useRef()
  const andOrRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [flowVisible, setFlowVisible] = useState(false) //决策流节点显示的状态标识
  const [masterFlow, setMasterFlow] = useState([])
  const [childFlowData, setChildFlowData] = useState({ type: '', id: '', details: {} })
  const [scenes, setScenes] = useState({ list: [], map: {} })
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '' } },
  })
  console.log('eventPointWrite', eventPointWrite)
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

        const { list, map } = await getAllScenesForCPS({
          enabled: true,
          epNos: details.epNos,
          ruleNo: details.selectorNo || '',
          ruleType: 'FLOW_SELECTOR',
          executeType: details.executeType,
        })
        setScenes({ list, map })
      }
    })()

    const flow = new FlowChart({
      containerId: 'flow-strategy',
      type: FLOW_TYPE.SELECTOR,
      graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
      nodesRule: {
        [NODE_TYPE.ROUTE]: {
          maxLimitForPath: limitForPathConfig[currentDomain.code]
            ? limitForPathConfig[currentDomain.code]
            : 3,
        },
      },
      //graphData: mock,
      //onNodeClick: this.handleNodeClick,
      onNodeDbClick: (nodeId, data) => nodeDbClick(nodeId, data, flow),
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
    setCurrentNode({ nodeId, data })
    //去掉高亮
    let res = {}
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
        setVisible(true)
        break
    }
  }

  const masterFlowChange = async (value) => {
    const res = await masterFlowDetail({
      flowNo: value,
      ruleVersion: '',
    })
    if (res.code == '0') {
      setChildFlowData({ type: FLOW_TYPE.DECISION_FLOW, id: value, details: res.body })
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
    //重新取下画布中数据
    flowData = flowChart.getGraphData()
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
        })
        return
      }
    }
    let flowParam = {
      startNode: {},
      routeNodes: [],
      defaultNodes: [],
      masterDecisionFlowNodes: [],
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
        case NODE_TYPE.DECISION_FLOW:
          flowParam['masterDecisionFlowNodes'].push({ ...busiData })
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

    //接入点获取到的是字符串，传入接口时是数组，要处理下
    const epNos = typeof values.epNos == 'object' ? values.epNos : [values.epNos]
    const param = { ...values, epNos, ...flowParam, flowGraphJson: JSON.stringify(flowData) }
    if (type == 'edit') {
      param.id = details.id
    }
    try {
      //Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
      let result = await edit(param)
      warning({
        title: `选择器变更`,
        content: <>{result.code == '0' ? '操作成功' : result.message}</>,
        afterClose: () => {
          if (result.code == '0') {
            goto('/flow/selector')
          }
        },
      })
      // Loading.hide()
    } catch (e) {
      customClog({
        type: 'error',
        title: '选择器变更失败',
        message: e.message,
      })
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
  const onView = async () => {
    await drawFormRef.current.validateFields(['flowNo'])
    const param = drawFormRef.current.getFieldValue()
    window.open(`/flow/deciFlow/detailsView?ruleNo=${param.flowNo}`)
  }
  const onEdit = async () => {
    await drawFormRef.current.validateFields(['flowNo'])
    const param = drawFormRef.current.getFieldValue()
    window.open(`/flow/deciFlow/details?ruleNo=${param.flowNo}&type=edit`)
  }
  const onCloseForOK = async () => {
    //点了侧边栏确定按钮后的关闭，只关闭不再做验证了
    setVisible(false)
    setFlowVisible(false)
  }
  const onClose = async () => {
    let data = {}
    const param = drawFormRef.current.getFieldValue()
    if (NODE_TYPE.ROUTE == currentNode.data.nodeData.type) {
      const result = await andOrRef.current.getData()
      data = {
        desc: param.desc,
        expressionJson: result.graphJSON,
      }
      if (result.code == '-1') {
        Modal.confirm({
          title: '条件校验不通过',
          content: <span className="whitespace-break-spaces">{result.message.join('\r\n')}</span>,
          okText: '检查一遍',
          cancelText: '放弃修改',
          onCancel: () => {
            setVisible(false)
            setFlowVisible(false)
          },
        })
        return
      }
    } else if (NODE_TYPE.DECISION_FLOW == currentNode.data.nodeData.type) {
      data = {
        desc: param.desc,
        flowNo: param.flowNo,
      }
    }
    if (compareNodeData(data, currentNode)) {
      Modal.confirm({
        title: '缓存提醒',
        content: '检测到节点内容有变化，是否先缓存',
        okText: '确认',
        cancelText: '取消',
        onOk: async () => {
          await onOK()
          // setVisible(false)
          // setFlowVisible(false)
        },
        onCancel: () => {
          setVisible(false)
          setFlowVisible(false)
        },
        // centered: true,
      })
      return
    }
    setVisible(false)
    setFlowVisible(false)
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
      data: { busiData, nodeData },
    } = currentNode
    let result = {}
    debugger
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
      // return res
    } else if (NODE_TYPE.DECISION_FLOW == nodeData.type) {
      //决策流节点的处理
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.DECISION_FLOW}_${Date.now()}`,
        desc: param.desc,
        flowNo: param.flowNo,
      })
      onCloseForOK()
    }
  }
  return (
    <div className={'fmDetails'}>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{
          ...details,
          sceneCodes: details.sceneCodes || [],
          comment: '',
        }}>
        <Card title="基础信息(选择器)">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="epNos"
                showSearch
                valueEnum={eventPointWrite?.selectMap}
                label="接入点"
                disabled={type == 'edit' ? true : false}
                placeholder="请输入接入点"
                rules={[{ required: true, message: '请输入接入点' }]}
                onChange={async (value) => {
                  const executeType = formRef.current.getFieldValue('executeType')
                  console.log('executeType--', executeType)
                  const { list, map } = await getAllScenesForCPS({
                    enabled: true,
                    epNos: [value],
                    ruleNo: details?.selectorNo || '',
                    ruleType: 'FLOW_SELECTOR',
                    executeType: executeType,
                  })
                  setScenes({ list, map })
                  formRef?.current?.setFieldsValue({
                    sceneCodes: [],
                  })
                  const masterFlow = await getEnableFlowList({ epNo: value })
                  if (masterFlow.code == '0' && masterFlow.body) {
                    masterFlow?.body?.forEach((item) => {
                      item.label = `${item.key}(${item.desc})`
                    })
                    setMasterFlow(masterFlow.body)
                  }
                }}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="selectorNo"
                label="选择器名称"
                fieldProps={{
                  isreplace: 'true',
                }}
                disabled={type == 'edit' ? true : false}
                placeholder="请输入选择器名称"
                rules={[
                  { required: true, message: '请输入选择器名称' },
                  { validator: checkQualified },
                ]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="selectorDesc"
                label="选择器描述"
                placeholder="请输入选择器描述"
                rules={[{ required: true, message: '请输入选择器描述' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                label="执行方式"
                valueEnum={{ SYNC: '正式', ASYNC: '观察' }}
                name="executeType"
                disabled={type == 'edit' ? true : false}
                rules={[{ required: true, message: '不能为空' }]}
                onChange={async (value) => {
                  const eps = formRef.current.getFieldValue('epNos')
                  const epNos = typeof eps == 'object' ? eps : [eps]
                  const { list, map } = await getAllScenesForCPS({
                    enabled: true,
                    epNos,
                    ruleNo: details.selectorNo || '',
                    ruleType: 'FLOW_SELECTOR',
                    executeType: value,
                  })
                  setScenes({ list, map })
                  formRef?.current?.setFieldsValue({
                    sceneCodes: [],
                  })
                }}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                name="sceneCodes"
                showSearch
                label="场景"
                //disabled={type == 'edit' ? true : false}
                mode="multiple"
                placeholder="请输入场景"
                options={scenes.list}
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
        <Card title="配置信息" extra={<FlowDescView type={FLOW_TYPE.SELECTOR} />}>
          <Row>
            <Col span={24} style={{ paddingBottom: '30px' }}>
              {/* <Button onClick={this.handleSaveClick}>保存</Button>
              <Button onClick={this.updateNodeContent}>更新节点内容</Button>
              <Button onClick={this.updateNodeData}>更新节点数据</Button> */}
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
                goto('/flow/selector')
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
              configNo={ruleNo}
              nodeType={currentNode?.data?.nodeData?.type}
              configVersion={ruleVersion}
              configType="flowNode"
              highlightID={[]}
              andOrRef={andOrRef}
            />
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
            <Form.Item label="主决策流">
              <div className="flex items-center">
                <Form.Item
                  name="flowNo"
                  style={{ width: '80%' }}
                  rules={[{ required: true, message: '请选择主决策流' }]}>
                  <Select
                    placeholder="请选择主决策流"
                    showSearch
                    options={masterFlow}
                    onChange={(value) => masterFlowChange(value)}></Select>
                </Form.Item>
                <span className="ml10 mb24">
                  <a className="mr5" onClick={onView}>
                    查看
                  </a>
                  <a onClick={onEdit}>编辑</a>
                </span>
              </div>
            </Form.Item>
          </Col>
          <ChildFlowView childFlowData={childFlowData} isShow={flowVisible} />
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
