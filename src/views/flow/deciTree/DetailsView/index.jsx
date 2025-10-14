import CommonHistoryList from '@/components/CommonHistoryList'
import { ExclamationCircleOutlined, InfoCircleOutlined } from '@ant-design/icons'
import ProDescriptions from '@ant-design/pro-descriptions'
import {
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Input,
  Modal,
  Popover,
  Radio,
  Row,
  Space,
  TreeSelect,
  Select,
  Tooltip,
  Checkbox,
} from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
const { Option } = Select
const { TextArea } = Input
const { warning } = Modal
import ProTable from '@ant-design/pro-table'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import { ActionContent } from '@/components/TipsDesc/flow'
import {
  getAllVariable,
  getMerchantAction,
  getAllOnlineWideTables,
  getSingerWideTable,
} from '@/services/strategy-manage/action'
import { getDetailByEpNo } from '@/services/strategy-manage/rule-speed'
import { getAttrFeature } from '@/services/graph'
import { isCanOption } from '@/utils/member'
import { ACTIONS_TYPE, resultCode } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import FlowChart from '@/components/FlowChart'
import { updateBusiData } from '@/utils/flow'
import './index.ctc.css'
import styles from './index.module.scss'
import './index.scss'
import { useAsyncEffect, useSetState } from 'ahooks'
import { WorksheetTypeEnum } from '@/config/strategyManager'
import { getExtDimensions, getFuzzyActions, getOfflineBlackTypes } from '@/services/common'
import { getAttrFeatureV2 } from '@/services/graph/andOrNew'
import { platformEnum, platform, debounce } from '@/utils'
import { cloneDeep } from 'lodash-es'
import { findDecisionCodeByScore } from '@/utils/riskLevel'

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
const unitList = ['MI', 'mi', 'HH', 'hh']
function DetailsView(props) {
  const { details, goto, roles, nodeDetail } = props

  let treeData = props.treeData
  if (treeData.length > 0) {
    treeData = cloneDeep(treeData)
    treeData.forEach((item) => {
      item.disabled = true
    })
  }
  const actionRef = useRef()

  const drawFormRef = useRef()
  const myGraphRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //决策树显示的状态标识
  const [deciVisible, setDeciVisible] = useState(false) //决策节点显示的状态标识
  const [defaultId, setDefaultId] = useState(0)
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '' } },
  })
  const [decisionTable, setDecisionTable] = useState([])
  const [selectNos, setSelectNos] = useState('')
  const [actionsList, setActionsList] = useState([])

  const [riskLevelConfigId, setRiskLevelConfigId] = useState('')
  const [state, setState] = useSetState({
    bwList: [],
    varList: [],
    wideTableList: [],
    merchantList: [],
    dimensionList: [], // 扩展维度的枚举
    blackTypeList: [], // 录黑类型枚举下拉
  })
  const [attrFeature, setAttrFeature] = useState({})
  const nestedColumns = [
    {
      title: '决策分',
      dataIndex: 'levelRange',
    },
    {
      title: '决策结果名称',
      dataIndex: 'code',
    },
    {
      title: '决策结果描述',
      dataIndex: 'name',
    },
    // {
    //   title: '备注',
    //   dataIndex: 'remark',
    // },
  ]
  const expandedRowRender = (record) => (
    <ProTable
      columns={nestedColumns}
      dataSource={record}
      search={false}
      options={false}
      pagination={false}
      headerTitle={false}
      rowKey={(record) => record?.levelRange}
    />
  )
  const riskLevelContent =
    decisionTable?.length > 0 ? (
      expandedRowRender(decisionTable)
    ) : (
      <div>
        <p>通过:0-80,90-99</p>
        <p>拒绝:200及以上</p>
        <p>人工审核:100-199</p>
        <p>核身:81-89</p>
      </div>
    )
  useAsyncEffect(async () => {
    const { body: allExtDimensions } = await getExtDimensions()
    const { body: blackTypeList } = await getOfflineBlackTypes()
    setState({
      dimensionList: allExtDimensions,
      blackTypeList,
    })
  }, [])
  useEffect(() => {
    ; (async () => {
      if (details && details?.epNos && details?.epNos?.length > 0) {
        const res = await getDetailByEpNo({ epNo: details?.epNos[0] })
        const { code, body } = res || { code: '', body: {} }
        console.log('res--', res)

        if (code == '0') {
          const { id, descriptions } = body || { id: '', descriptions: [] }
          setDecisionTable(descriptions)
          setRiskLevelConfigId(id)
        }
      }
    })()
  }, [details])
  useEffect(() => {
    ; (async () => {
      const attrFeature = await getAttrFeatureV2({
        masterDecisionFlowNo: details.masterDecisionFlowNo,
      })
      setAttrFeature(attrFeature)
    })()
  }, [])
  useEffect(() => {
    const flow = new FlowChart({
      containerId: 'flow-strategy',
      type: FLOW_TYPE.DECISION_TREE,
      graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
      //onNodeClick: this.handleNodeClick,
      mode: 'view',
      onNodeClick: (nodeId, data) => nodeDbClick(nodeId, data, flow),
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
    updateBusiData(flow, nodeDetail)
  }, [])

  const nodeDbClick = (nodeId, data, flow) => {
    //去掉高亮
    let newdata = Object.assign({}, data)
    flow.unHighlight()
    switch (data.nodeData.type) {
      case NODE_TYPE.ROUTE:
      case NODE_TYPE.ROUTE_DEFAULT:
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

  const handleRiskLevelAutoSelect = (val) => {
    const inputVal = val?.target ? val.target.value : val
    const code = findDecisionCodeByScore(decisionTable, inputVal)
    if (drawFormRef.current) {
      if (code) {
        drawFormRef.current.setFieldsValue({ result: code })
      } else {
        drawFormRef.current.setFieldsValue({ result: undefined })
      }
    }
  }

  const onClose = () => {
    setVisible(false)
    setDeciVisible(false)
  }
  const formatTime = (ttl) => {
    return isNaN(parseFloat(ttl)) ? '' : parseFloat(ttl)
  }
  const onOK = async () => {
    //验证form表单中项
    const {
      nodeId,
      data: { nodeData },
    } = currentNode
    //await drawFormRef.current.validateFields()
    if ([NODE_TYPE.ROUTE_DEFAULT, NODE_TYPE.ROUTE].includes(nodeData.type)) {
      //路由节点的处理
      let result = await myGraphRef.current.getGraphData()
      if (result.code == '-1') {
        warning({
          title: `条件表达式验证错误`,
          content: <div className="wsbs">{result.message.join('\n\r')}</div>,
        })
        return
      }
      const param = drawFormRef.current.getFieldValue()
      //更新节点中数据
      const id = defaultId + 1
      flowChart.updateNodeData(nodeId, {
        name: `${nodeData.type}_${id}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
      })
      setDefaultId(id)
    } else if (NODE_TYPE.DECISION == nodeData.type) {
      //决策节点的处理
      let isNotEmpty = true
      const param = drawFormRef.current.getFieldValue()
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
      //更新节点上文本
      //flowChart.updateNodeContent(nodeId, param.desc)
      const id = defaultId + 1
      flowChart.updateNodeData(nodeId, {
        name: `${nodeData.type}_${id}`,
        desc,
        result,
        riskLevel,
        codes,
        actions,
      })
      setDefaultId(id)
    }
    onClose()
  }

  const handleActionSearch = debounce(async (value) => {
    // if (!value) setActionsList([])
    const { code, body } = await getFuzzyActions()
    setActionsList(body.map(({ name, code }) => ({ label: code + ' - ' + name, value: code })))
  }, 500)

  useAsyncEffect(async () => {
    // 量少,不用模糊搜索了,直接全量
    await handleActionSearch('')
  }, [])
  return (
    <div className={styles.fmDetails}>
      <Card title="基本信息" bordered={false}>
        <ProDescriptions
          actionRef={actionRef}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '决策子流名称',
              dataIndex: 'treeNo',
            },
            {
              title: '决策子流描述',
              dataIndex: 'treeDesc',
            },
            {
              title: '接入点',
              dataIndex: 'epNos',
            },
            {
              title: '选择器名称',
              dataIndex: 'selectorNo',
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
      <Drawer
        title="路由节点详情"
        width={'70%'}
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
          <div className="fwb mb10">基本信息</div>
          <Row gutter={16} className={styles.borderBottom1}>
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
            <NewAndOr
              data={currentNode.data.busiData.expressionJson}
              masterFlowNo={details.masterDecisionFlowNo}
              nodeType={currentNode?.data?.nodeData?.type}

              highlightID={[]}
              mode="view"
              attrFeature={attrFeature}
            />
          </Col>
          <div className="jcfe mt10 df">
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
        title={<b>决策节点详情</b>}
        width={'50%'}
        destroyOnClose={true}
        onClose={onClose}
        open={deciVisible}>
        <Form
          ref={drawFormRef}
          onFinish={onOK}
          initialValues={{
            ...currentNode.data.busiData,
            pushActionCodes: currentNode.data.busiData?.pushActionCodes || undefined,
          }}>
          <div className="fwb mb10">基本信息</div>
          <Col span={24}>
            <Form.Item name="name" label="节点名称" {...customLayout}>
              <Input readOnly placeholder="节点名称自动生成" />
            </Form.Item>
          </Col>
          <Col span={24} className={styles.borderBottom1}>
            <Form.Item
              {...customLayout}
              name="desc"
              label="节点描述"
              rules={[{ required: true, message: '请输入节点描述' }]}>
              <Input style={{ width: '100%' }} placeholder="请输入节点描述" />
            </Form.Item>
          </Col>
          {/* </Row> */}
          <div className="fwb mb10">配置信息</div>
          <Col span={24}>
            {decisionTable && decisionTable?.length > 0 ? (
              <Form.Item
                {...customLayout}
                name="result"
                label="决策结果"
                rules={[{ required: true, message: '请选择决策结果' }]}>
                <Radio.Group>
                  {decisionTable?.map((v) => {
                    return (
                      <Radio value={v.code} key={v.code + v.name}>
                        {v.name}
                      </Radio>
                    )
                  })}
                </Radio.Group>
              </Form.Item>
            ) : (
              <Form.Item
                {...customLayout}
                name="result"
                label="决策结果"
                rules={[{ required: true, message: '请选择决策结果' }]}>
                <span style={{ color: 'red' }}>
                  {' '}
                  该接入点下未配置决策分，请先去决策分管理配置。
                </span>
              </Form.Item>
            )}
          </Col>
          <Col span={24}>
            <Form.Item
              {...customLayout}
              name="riskLevel"
              label="决策分"
              rules={[{ required: true, message: '请输入决策分' }]}>
              <Input
                placeholder="请输入决策分"
                onChange={handleRiskLevelAutoSelect}
                addonAfter={
                  <Popover content={riskLevelContent} title="分值说明">
                    <ExclamationCircleOutlined className="ml10" />
                  </Popover>
                }
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item {...customLayout} name="codes" label="决策码">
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
          {platform == platformEnum.NSE && isCanOption(roles, ['B00000252']) && (
            <>
              <Col span={24}>
                <Form.Item label="Action配置编号:" name="pushActionCodes">
                  <Select
                    placeholder="请输入关键字搜索"
                    showSearch
                    style={{ width: '100%' }}
                    // onSearch={handleActionSearch}
                    allowClear
                    options={actionsList}
                    // fieldNames={{ label: 'code', value: 'code' }}
                    mode="multiple"></Select>
                </Form.Item>
              </Col>
            </>
          )}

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

      <CommonHistoryList
        historyType="DECISION_TREE"
        ruleNo={details.treeNo}
        editAuth={isCanOption(roles, ['nse_decision_tree:edit', 'B00000051'])}
      />
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/flow/deciTree')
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
