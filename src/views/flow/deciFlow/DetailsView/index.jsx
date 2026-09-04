import { useEffect, useRef, useState } from 'react'
import CommonHistoryList from '@/components/CommonHistoryList'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import {
  deciTreeQueryEnable,
  identifTreeQueryEnable,
  isOpenDomain,
  identiDetail,
  deciTreeDetail,
} from '@/services/flow'
import { queryMasterFlowBloodLine } from '@/services/blood-line'
import { isCanOption } from '@/utils/member'
import { NODE_NAME_TYPE } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Card, Col, Drawer, Empty, Form, Input, Modal, Row, Select, Space, Spin, Tag, Tooltip, Tree } from 'antd'
import FlowChart from '@/components/FlowChart'
import ProTable from '@ant-design/pro-table'
import { connect } from 'react-redux'
import ChildFlowView from '@/views/flow/component/childFlow'
import { updateBusiData } from '@/utils/flow'
// import './index.module.scss'
import styles from './index.module.scss'
const { warning } = Modal

const BLOOD_LINE_CATEGORY_OPTIONS = [
  { label: '指标', value: 'decisionIndicator' },
  { label: '特征', value: 'feature' },
  { label: '属性', value: 'attribute' },
]

/** 树虚拟滚动高度 */
const BLOOD_LINE_TREE_HEIGHT = 480

const renderBloodLineTooltip = (data = {}) => {
  if (!data.desc) return null
  return data.desc
}

const getBloodLineNodeLink = (data = {}) => {
  const { type, name, version } = data
  if (!name) return ''
  const versionQuery =
    version !== undefined && version !== null && version !== '' ? `&ruleVersion=${version}` : ''
  switch (type) {
    case 'MASTER_FLOW':
      return `/flow/deciFlow/detailsView?ruleNo=${name}${versionQuery}`
    case 'IDENTIFICATION_TREE':
      return `/flow/recognition/detailsView?ruleNo=${name}${versionQuery}`
    case 'DECISION_TREE':
      return `/flow/deciTree/detailsView?ruleNo=${name}${versionQuery}`
    default:
      return ''
  }
}

const formatBloodLineTreeData = (nodes = [], path = '0') =>
  nodes.filter(Boolean).map((item, index) => {
    const name = item.title || item.data?.name || '-'
    const key = item.id || `${path}-${index}`
    const children = formatBloodLineTreeData(item.children || [], key)
    const containsLeaf = !!item.containsLeaf
    return {
      key,
      name,
      data: item.data,
      containsLeaf,
      isLeaf: item.isLeaf ?? children.length === 0,
      className: containsLeaf ? styles.bloodLineHighlightNode : undefined,
      children: children.length ? children : undefined,
    }
  })

const collectBloodLineExpandKeys = (nodes = []) => {
  const keys = []
  const walk = (list) => {
    list.forEach((node) => {
      if (node.children?.length) {
        keys.push(node.key)
        walk(node.children)
      }
    })
  }
  walk(nodes)
  return keys
}

const renderBloodLineTitle = (node) => {
  const tip = renderBloodLineTooltip(node.data)
  const link = node.data?.link || getBloodLineNodeLink(node.data)
  const nameNode = link ? (
    <a href={link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
      {node.name}
    </a>
  ) : (
    <span>{node.name}</span>
  )
  const titleContent = tip ? <Tooltip title={tip}>{nameNode}</Tooltip> : nameNode
  if (node.containsLeaf) {
    return <span className={styles.bloodLineHighlightTitle}>{titleContent}</span>
  }
  return titleContent
}

function DetailsView(props) {
  const { details, goto, roles, nodeDetail, eventPoint } = props
  const actionRef = useRef()
  console.log('this.props--', props)
  const drawFormRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //决策树显示的状态标识
  const [recogniVisible, setRecogniVisible] = useState(false) //识别树节点显示的状态标识
  const [deciTreeList, setDeciTreeList] = useState([]) //决策树列表
  const [recognTreelist, setRecognTreeList] = useState([]) //识别树列表
  const [isOpen, setIsOpen] = useState(false) //是否权限配置决策指标
  const [bloodLineVisible, setBloodLineVisible] = useState(false) //决策流血缘关系查询弹窗显示的状态标识
  const [bloodLineForm] = Form.useForm()
  const [bloodLineTreeData, setBloodLineTreeData] = useState([])
  const [bloodLineExpandedKeys, setBloodLineExpandedKeys] = useState([])
  const [bloodLineTreeKey, setBloodLineTreeKey] = useState(0)
  const [bloodLineLoading, setBloodLineLoading] = useState(false)
  const [childFlowData, setChildFlowData] = useState({ type: '', id: '', details: {} })
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '' } },
  })

  const fieldsColumns = [
    {
      title: '指标名称',
      dataIndex: 'name',
    },
    {
      title: '指标描述',
      dataIndex: 'desc',
    },
    {
      title: '指标类型',
      dataIndex: 'dataType',
    },
    {
      title: '指标默认值',
      dataIndex: 'defaultValue',
    },
    {
      title: '操作',
      key: 'option',
      width: 180,
      render: (_, record) => {
        return [
          <a
            key="edit"
            onClick={() => {
              openBloodLineModal({
                category: 'decisionIndicator',
                name: record.name,
              })
            }}>
            决策流血缘
          </a>,
        ]
      },
    },
  ]

  const regonColumns = [
    {
      title: '识别子流编号',
      dataIndex: 'treeNo',
      render: (val, record) => {
        const id = record.treeNo

        return (
          <a
            onClick={async () => {
              const res = await identiDetail({
                treeNo: id,
                ruleVersion: '',
              })
              setChildFlowData({ type: FLOW_TYPE.RECOGNITION_TREE, id, details: res.body })
            }}>
            {id}
          </a>
        )
      },
    },
    {
      title: '识别子流描述',
      dataIndex: 'desc',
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
              href={`/flow/recognition/detailsView?ruleNo=${record.treeNo}`}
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
    ; (async () => {
      const dentiList = await identifTreeQueryEnable({ flowNo: details.flowNo })
      dentiList.body?.forEach((item) => {
        item.label = `${item.value}(${item.desc})`
      })
      const deciList = await deciTreeQueryEnable({ flowNo: details.flowNo })
      deciList.body?.forEach((item) => {
        item.label = `${item.value}(${item.desc})`
      })

      const resultDomain = await isOpenDomain()
      if (resultDomain.code == '0') {
        setIsOpen(resultDomain.body)
      }
      setRecognTreeList(dentiList.body)
      setDeciTreeList(deciList.body)
    })()

    const flow = new FlowChart({
      containerId: 'flow-strategy',
      type: FLOW_TYPE.DECISION_FLOW,
      graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
      //graphData: mock,
      mode: 'view',
      //onNodeClick: this.handleNodeClick,
      onNodeClick: (nodeId, data, event) => {
        const className = event.target.className
        //遇到特定处理的节点(classname为custom-event),执行自定义的事件，其它情况默认展开侧边栏
        if (className.indexOf('custom-event') > -1) {
          // regonclick(nodeId, data)
        } else {
          nodeDbClick(nodeId, data, flow)
        }
      },
      // onNodeDbClick: (nodeId, data) => nodeDbClick(nodeId, data, flow),
      onNodeEdit: (nodeId, data) => {
        nodeDbClick(nodeId, data, flow)
      },
      renderNodeContent: (nodeId, data) => {
        if (NODE_TYPE.RECOGNITION_SET == data.nodeData.type) {
          if (data.busiData.desc) {
            let treeNoDescList = []
            data.busiData?.recogniList?.forEach((item) => {
              treeNoDescList.push(item.desc)
            })
            return (
              <div className="pt10 pb10">
                <div className="mt10 mb10">{data.busiData.desc}</div>
                {/* <div className="whitespace-break-spaces cB9B9B9">{treeNoDescList.join('\n\r')}</div> */}
                {data.busiData?.recogniList.map((item, index) => {
                  return (
                    <a
                      className="block custom-event"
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
        }
      },
    })
    setFlow(flow)
    updateBusiData(flow, nodeDetail)
  }, [])

  const onView = async () => {
    await drawFormRef.current.validateFields(['treeNo'])
    const param = drawFormRef.current.getFieldValue()
    window.open(`/flow/deciTree/detailsView?ruleNo=${param.treeNo}`)
  }
  //添加识别树
  const recogniOpt = (type, rowIndex, val) => {
    const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    const {
      data: {
        busiData: { recogniList },
      },
    } = tmpCurrent
    switch (type) {
      case 'view':
        if (!recogniList[rowIndex].treeNo) {
          warning({
            title: `缺少必填项`,
            content: (
              <div className="whitespace-break-spaces">{`没有选中识别子流，识别子流ID不能为空`}</div>
            ),
          })
          return
        }
        window.open(`/flow/recognition/detailsView?ruleNo=${recogniList[rowIndex].treeNo}`)
        break
      case 'add':
        recogniList.push({ key: new Date().getTime(), treeNo: '', desc: '' })
        break
      case 'edit':
        if (!recogniList[rowIndex].treeNo) {
          warning({
            title: `缺少必填项`,
            content: (
              <div className="whitespace-break-spaces">{`没有选中识别子流，识别子流ID不能为空`}</div>
            ),
          })
          return
        }
        window.open(`/flow/recognition/details?ruleNo=${recogniList[rowIndex].treeNo}&type=edit`)
        break
      case 'del':
        if (recogniList.length == 1) {
          warning({
            title: `不可删除`,
            content: <div className="whitespace-break-spaces">{`识别子流至少有一项`}</div>,
          })
          return
        }
        recogniList.splice(rowIndex, 1)
        break
      case 'change':
        recogniList[rowIndex].treeNo = val.value
        recogniList[rowIndex].desc = val.label
        break
    }
    setCurrentNode(tmpCurrent)
  }
  const nodeDbClick = async (nodeId, data, flow, nodeItemId) => {
    //去掉高亮
    flow.unHighlight()
    let paramdata = {},
      res = {}
    switch (data.nodeData.type) {
      case NODE_TYPE.RECOGNITION_SET:
        //识别子流
        paramdata = Object.assign({}, data)
        if (!data.busiData.recogniList) {
          //如果是一个空的识别子流节点时，默认给一个空数组
          paramdata.busiData.recogniList = [{ key: new Date().getTime(), treeNo: '', desc: '' }]
        }
        if (nodeItemId) {
          res = await identiDetail({
            treeNo: nodeItemId,
            ruleVersion: '',
          })
          setChildFlowData({
            type: FLOW_TYPE.RECOGNITION_TREE,
            id: nodeItemId,
            details: res.body || {},
          })
        } else {
          setChildFlowData({ type: FLOW_TYPE.RECOGNITION_TREE, id: '', details: {} })
        }

        setCurrentNode({ nodeId, data: { ...paramdata } })
        setRecogniVisible(true)

        break
      case NODE_TYPE.DECISION_TREE:
        //决策树
        setCurrentNode({ nodeId, data })
        if (data.busiData.treeNo) {
          res = await deciTreeDetail({
            treeNo: data.busiData.treeNo,
            ruleVersion: '',
          })

          if (res.code == '0') {
            setChildFlowData({
              type: FLOW_TYPE.DECISION_TREE,
              id: data.busiData.treeNo,
              details: res.body,
            })
          }
        } else {
          setChildFlowData({
            type: FLOW_TYPE.DECISION_TREE,
            id: '',
            details: {},
          })
        }

        setVisible(true)
        break
    }
  }

  const onClose = () => {
    setVisible(false)
    setRecogniVisible(false)
  }

  const openBloodLineModal = (initialValues) => {
    bloodLineForm.resetFields()
    setBloodLineTreeData([])
    setBloodLineExpandedKeys([])
    setBloodLineTreeKey((key) => key + 1)
    if (initialValues) {
      bloodLineForm.setFieldsValue(initialValues)
    }
    setBloodLineVisible(true)
    if (initialValues?.category && initialValues?.name) {
      onBloodLineSearch(initialValues)
    }
  }

  const closeBloodLineModal = () => {
    setBloodLineVisible(false)
    bloodLineForm.resetFields()
    setBloodLineTreeData([])
    setBloodLineExpandedKeys([])
  }

  const onBloodLineSearch = async (values) => {
    setBloodLineLoading(true)
    try {
      const res = await queryMasterFlowBloodLine({
        flowNo: details.flowNo,
        targets: [
          {
            name: values.name,
            type: values.category,
          },
        ],
      })
      if (res?.code === '0' || res?.success) {
        const body = res.body
        const rawNodes = Array.isArray(body) ? body : body ? [body] : []
        const nextTreeData = formatBloodLineTreeData(rawNodes)
        setBloodLineTreeData(nextTreeData)
        setBloodLineExpandedKeys(collectBloodLineExpandKeys(nextTreeData))
        setBloodLineTreeKey((key) => key + 1)
      } else {
        setBloodLineTreeData([])
        setBloodLineExpandedKeys([])
      }
    } finally {
      setBloodLineLoading(false)
    }
  }

  const onOK = async () => {
    //验证form表单中项
    const {
      nodeId,
      data: { nodeData },
    } = currentNode
    const param = drawFormRef.current.getFieldValue()
    if (NODE_TYPE.RECOGNITION_SET == nodeData.type) {
      //更新节点中数据
      let treeNoList = []
      currentNode.data.busiData?.recogniList?.forEach((item) => {
        treeNoList.push(item.treeNo)
      })
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.RECOGNITION_SET}_${Date.now()}`,
        desc: param.desc,
        identificationTreeNos: treeNoList,
        recogniList: currentNode.data.busiData.recogniList,
      })
    } else if (NODE_TYPE.DECISION_TREE == nodeData.type) {
      //决策流节点的处理
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.DECISION_TREE}_${Date.now()}`,
        desc: param.desc,
        treeNo: param.treeNo,
      })
    }
    onClose()
  }
  return (
    <div className={styles.fmDetails}>
      <Card title="基本信息(主决策流)" variant="borderless">
        <ProDescriptions
          actionRef={actionRef}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '主决策流名称',
              dataIndex: 'flowNo',
            },
            {
              title: '主决策流描述',
              dataIndex: 'flowDesc',
            },
            {
              title: 'CP点',
              dataIndex: 'epNos',
              render: (text, { epNos }) => {
                return epNos?.map((item) => (
                  <>
                    <Tag key={item}>{eventPoint?.selectMap?.[item]}</Tag>
                  </>
                ))
              },
            },
            {
              title: '选择器名称',
              dataIndex: 'selectorNos',
              render: (text, { selectorNos = [] }) => {
                return selectorNos?.map((item) => (
                  <>
                    <Tag key={item}>{item}</Tag>
                  </>
                ))
              },
            },
            {
              title: '备注信息',
              dataIndex: 'remark',
            },
          ]}></ProDescriptions>
      </Card>
      <Card title="配置信息" extra={<FlowDescView type={FLOW_TYPE.DECISION_FLOW} />}>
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
      {isOpen == true && (
        <ProTable
          headerTitle={
            <div>
              <a onClick={() => openBloodLineModal()}>
                决策流血缘关系查询
              </a>
              <div style={{ marginTop: '16px' }}>决策指标</div>
            </div>
          }
          rowKey="name"
          dataSource={details.decisionIndicators}
          columns={fieldsColumns}
          search={false}
          manualRequest={false}
        />
      )}

      <Modal
        width={1000}
        title="决策流血缘关系查询"
        open={bloodLineVisible}
        footer={null}
        destroyOnHidden
        onCancel={closeBloodLineModal}>
        <Form
          form={bloodLineForm}
          layout="inline"
          className={styles.bloodLineSearchForm}
          onFinish={onBloodLineSearch}>
          <Form.Item
            label="类别"
            name="category"
            rules={[{ required: true, message: '请选择类别' }]}>
            <Select
              className={styles.bloodLineCategory}
              options={BLOOD_LINE_CATEGORY_OPTIONS}
              allowClear
            />
          </Form.Item>
          <Form.Item
            label="名称"
            name="name"
            rules={[{ required: true, message: '请输入名称' }]}>
            <Input className={styles.bloodLineName} placeholder="请输入名称" allowClear />
          </Form.Item>
          <Form.Item className={styles.bloodLineSearchButton}>
            <Button type="primary" htmlType="submit" loading={bloodLineLoading}>
              搜索
            </Button>
          </Form.Item>
        </Form>
        <Spin spinning={bloodLineLoading}>
          <div className={styles.bloodLineTree}>
            {bloodLineTreeData.length > 0 ? (
              <Tree
                key={bloodLineTreeKey}
                height={BLOOD_LINE_TREE_HEIGHT}
                virtual
                treeData={bloodLineTreeData}
                expandedKeys={bloodLineExpandedKeys}
                onExpand={setBloodLineExpandedKeys}
                titleRender={renderBloodLineTitle}
              />
            ) : (
              <Empty description="暂无血缘数据" />
            )}
          </div>
        </Spin>
      </Modal>

      <Drawer
        title="决策子流节点详情"
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={onClose}
        open={visible}>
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
          <Col span={24} className={styles.borderBottom1}>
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
              name="treeNo"
              label="决策子流"
              {...customLayout}
              rules={[{ required: true, message: '请选择决策子流' }]}>
              <Select
                placeholder="Please select an owner"
                showSearch
                options={deciTreeList}></Select>

              <span className="ml10 mb24">
                  <a className="mr5" onClick={onView}>
                    查看
                  </a>
                </span>
            </Form.Item> */}

            <Form.Item label="决策子流">
              <div className="flex items-center">
                <Form.Item
                  name="treeNo"
                  style={{ width: '80%' }}
                  rules={[{ required: true, message: '请选择决策子流' }]}>
                  <Select
                    placeholder="请选择决策子流"
                    disabled
                    showSearch
                    options={deciTreeList}></Select>
                </Form.Item>
                <span className="ml10 mb24">
                  <a className="mr5" onClick={onView}>
                    查看
                  </a>
                </span>
              </div>
            </Form.Item>
          </Col>
          <ChildFlowView childFlowData={childFlowData} className="mt20" isShow={visible} />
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
        title={<b>识别集节点详情</b>}
        width={'70%'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={onClose}
        open={recogniVisible}>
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
            {/* {currentNode.data.busiData?.recogniList?.map((item, index) => {
              return (
                <div key={item.key} className="mb10">

                  <span className="w15b inline-block">识别子流：</span>
                  <span className="inline-block mr10 w75b" style={{border:item.treeNo==childFlowData.id?"1px solid #2B8400":null}}>
                    <Select
                      labelInValue
                      className="w100b"
                      defaultValue={{ value: item.treeNo }}
                      placeholder="请选择识别节点"
                      disabled
                      options={recognTreelist}></Select>
                  </span>
                  <span>
                    <a className="mr5" onClick={() => recogniOpt('view', index, '')}>
                      查看
                    </a>
                  </span>
                </div>
              )
            })} */}
            <ProTable
              headerTitle=""
              rowKey="key"
              columns={regonColumns}
              manualRequest={false}
              toolBarRender={false}
              bordered
              rowClassName={(record, index) => {
                if (record.treeNo == childFlowData.id) {
                  return styles.rowClass1
                }
                return styles.rowClass2
              }}
              dataSource={currentNode.data.busiData?.recogniList}
              search={false}></ProTable>
          </Col>
          <ChildFlowView childFlowData={childFlowData} className="mt20" isShow={recogniVisible} />
        </Form>
      </Drawer>

      <CommonHistoryList
        historyType="MASTER_DECISION_FLOW"
        ruleNo={details.flowNo}
        editAuth={isCanOption(roles, ['nse_master_flow:edit', 'B00000115'])}
      />
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/flow/deciFlow')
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
