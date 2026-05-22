import React, { useState, useEffect, useRef } from 'react'
import { Form, Card, Row, Col, Space, Button, Modal, Drawer, Input, DatePicker, Select } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

const { Option } = Select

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
import { existRepeatingElement, checkQualified } from '@/utils/common'

import {
  masterFlowSave,
  getSelectorList,
  identifTreeQueryEnable,
  deciTreeQueryEnable,
  isOpenDomain,
  identiDetail,
  deciTreeDetail,
} from '@/services/flow'

import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
//import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { dataTypeMap, NODE_NAME_TYPE, layout2, customLayout } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import ChildFlowView from '@/views/flow/component/childFlow'
import { compareNodeData, updateBusiData } from '@/utils/flow'
import IndicatorImport from './IndicatorImport/importIndex'
import { getNewEnumMap } from '@/utils'
// import './index.ctc.css'
import './index.scss'

function Detail(props) {
  const { details, goto, eventPoint, nodeDetail } = props
  const { type } = props.query
  const [form] = Form.useForm()
  const formRef = useRef()
  const drawFormRef = useRef()
  const actionRef = useRef()
  const [editableForm] = Form.useForm()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //决策树节点显示的状态标识
  const [recogniVisible, setRecogniVisible] = useState(false) //识别树节点显示的状态标识
  const [deciTreeList, setDeciTreeList] = useState([]) //决策树列表
  const [recognTreelist, setRecognTreeList] = useState([]) //识别树列表
  const [selectorMap, setSelectMap] = useState({})
  const [editableKeys, setEditableKeys] = useState([])
  const [indiList, setIndilist] = useState([])
  const [isOpen, setIsOpen] = useState(false) //是否权限配置决策指标
  const [flowNo, setFlowNo] = useState('')
  const [importVisible, setImportVisible] = useState(false)
  const [childFlowData, setChildFlowData] = useState({ type: '', id: '', details: {} })
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', recogniList: [] } },
  })
  const eventPointMap = getNewEnumMap(eventPoint?.list)
  const getFlowNo = () => {
    return form.getFieldValue('flowNo')
  }
  const fieldsColumns = [
    {
      title: '指标名称',
      dataIndex: 'name',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }, { validator: checkQualified }],
        }
      },
    },
    {
      title: '指标描述',
      dataIndex: 'desc',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '指标类型',
      dataIndex: 'dataType',
      valueType: 'select',
      valueEnum: dataTypeMap,
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '指标默认值',
      dataIndex: 'defaultValue',
    },
    {
      title: '操作',
      valueType: 'option',
      width: 120,
      render: (text, record, _, action) => {
        return [
          <a
            key="editable"
            onClick={() => {
              action?.startEditable?.(record.id)
            }}>
            编辑
          </a>,
          <a
            key="delete"
            onClick={() => {
              setIndilist(indiList.filter((item) => item.id !== record.id))
            }}>
            删除
          </a>,
        ]
      },
    },
  ]
  useEffect(() => {
    ;(async () => {
      let select = {}
      const result = await getSelectorList()
      if (result.code == '0') {
        result.body.forEach((item) => {
          select[item.selectorNo] = `${item.selectorNo}(${item.selectorDesc})`
        })
        setSelectMap(select)
      }
      const resultDomain = await isOpenDomain()
      if (resultDomain.code == '0') {
        setIsOpen(resultDomain.body)
      }

      if (['edit', 'copy'].includes(type)) {
        //指标列表
        setIndilist(details.decisionIndicators)
        const dentiList = await identifTreeQueryEnable({ flowNo: details.flowNo })
        dentiList.body?.forEach((item) => {
          item.label = `${item.value}(${item.desc})`
        })
        const deciList = await deciTreeQueryEnable({ flowNo: details.flowNo })
        deciList.body?.forEach((item) => {
          item.label = `${item.value}(${item.desc})`
        })
        setRecognTreeList(dentiList.body)
        setDeciTreeList(deciList.body)
      }

      const flow = new FlowChart({
        containerId: 'flow-strategy',
        type: FLOW_TYPE.DECISION_FLOW,
        graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
        //graphData: mock,
        //onNodeClick: this.handleNodeClick,
        nodesRule: {
          [NODE_TYPE.RECOGNITION_SET]: {
            maxLimitForPath: resultDomain.body == false ? 1 : Infinity,
          },
        },
        onNodeDbClick: (nodeId, data) => {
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
          if (NODE_TYPE.RECOGNITION_SET == data.nodeData.type) {
            if (data.busiData.desc) {
              return (
                <div className="pt10 pb10">
                  <div className="mt10 mb10">{data.busiData.desc}</div>
                  {/* <div className="whitespace-break-spaces cB9B9B9">{treeNoDescList.join('\n\r')}</div> */}
                  {data.busiData?.recogniList.map((item, index) => {
                    return (
                      <a
                        className="flex custom-event"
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
    })()
  }, [])

  //添加识别树
  const recogniOpt = async (type, rowIndex, val) => {
    const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    let res = {}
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

        res = await identiDetail({
          treeNo: val.value,
          ruleVersion: '',
        })
        setChildFlowData({
          type: FLOW_TYPE.RECOGNITION_TREE,
          id: val.value,
          details: res.body || {},
        })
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
    await editableForm.validateFields()
    let checkIsEmpty = false
    indiList.forEach((item) => {
      const { name, desc, dataType } = item
      if (!name || !desc || !dataType) {
        checkIsEmpty = true
      }
    })
    if (checkIsEmpty) {
      warning({
        title: `决策指标不可为空`,
        content: '决策指标不可为空，无用指标可删除',
      })
      return
    }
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

    const flowData = flowChart.getGraphData()
    console.log(flowData)
    let flowParam = {
      startNode: {},
      identificationNodes: [],
      decisionIndicators: [],
      decisionTreeNode: {},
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
        case NODE_TYPE.RECOGNITION_SET:
          //识别集
          flowParam['identificationNodes'].push({ ...busiData })
          break
        case NODE_TYPE.DECISION_TREE:
          //决策树
          flowParam['decisionTreeNode'] = { ...busiData }
          break
      }
    })
    flowData.edges.forEach((item) => {
      const { id, data, source, target } = item
      const sourceData = flowChart.getNodeData(source.cell)
      const targetData = flowChart.getNodeData(target.cell)
      flowParam['flowEdges'].push({
        desc: id,
        instruct: '',
        name: id,
        source: source.cell == 'start' ? NODE_TYPE.START : sourceData.busiData.name, //source如果是开始节点的话，因为没有busiData,直接写死start
        target: targetData.busiData.name,
      })
    })
    const param = {
      ...values,
      epNos: values?.epNos ? [values?.epNos] : [],
      ...flowParam,
      flowGraphJson: JSON.stringify(flowData),
      decisionIndicators: indiList,
    }
    if (type == 'edit') {
      param.id = details.id
    }
    try {
      // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
      let result = await masterFlowSave(param)
      warning({
        title: `主决策流变更`,
        content: <>{result.code == '0' ? '操作成功' : result.message}</>,
        afterClose: () => {
          if (result.code == '0') {
            goto('/flow/deciFlow')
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
  const onView = async () => {
    await drawFormRef.current.validateFields(['treeNo'])
    const param = drawFormRef.current.getFieldValue()
    window.open(`/flow/deciTree/detailsView?ruleNo=${param.treeNo}`)
  }
  const onEdit = async () => {
    await drawFormRef.current.validateFields(['treeNo'])
    const param = drawFormRef.current.getFieldValue()
    window.open(`/flow/deciTree/details?ruleNo=${param.treeNo}&type=edit`)
  }
  const deciFlowChange = async (value) => {
    console.log('1111', value)
    const res = await deciTreeDetail({
      treeNo: value,
      ruleVersion: '',
    })

    if (res.code == '0') {
      setChildFlowData({
        type: FLOW_TYPE.DECISION_TREE,
        id: value,
        details: res.body,
      })
    }
  }
  const onCloseForOK = () => {
    setVisible(false)
    setRecogniVisible(false)
  }
  const onClose = () => {
    let data = {}
    const param = drawFormRef.current.getFieldValue()
    const nodeDataType = currentNode.data.nodeData.type
    let originalNodeData = {}
    if (NODE_TYPE.RECOGNITION_SET == nodeDataType) {
      let recogniList = []
      currentNode.data.busiData.recogniList.forEach((item) => {
        recogniList.push(item.treeNo)
      })
      data = {
        desc: param.desc,
        recogniList,
      }
      originalNodeData = {
        nodeId: currentNode.nodeId,
        data: flowChart.getNodeData(currentNode.nodeId),
      }
    } else if (NODE_TYPE.DECISION_TREE == nodeDataType) {
      data = {
        desc: param.desc,
        treeNo: param.treeNo,
      }
      originalNodeData = currentNode
    }
    if (compareNodeData(data, originalNodeData)) {
      Modal.confirm({
        title: '缓存提醒',
        content: '检测到节点内容有变化，是否先缓存',
        okText: '确认',
        cancelText: '取消',
        onOk: async () => {
          if (NODE_TYPE.DECISION_TREE == type) {
            onOK()
            setVisible(false)
            setRecogniVisible(false)
          } else {
            if (onOKBeforeCheck()) {
              onOK()
              setVisible(false)
              setRecogniVisible(false)
            }
          }
        },
        onCancel: () => {
          setVisible(false)
          setRecogniVisible(false)
        },
        // centered: true,
      })
      return
    }

    setVisible(false)
    setRecogniVisible(false)
  }
  const onOKBeforeCheck = () => {
    let isEmpty = false,
      treeNoList = []
    let errTitle = []
    currentNode.data.busiData?.recogniList?.forEach((item) => {
      if (!item.treeNo) {
        isEmpty = true
      }
      treeNoList.push(item.treeNo)
    })
    if (isEmpty) {
      errTitle.push('识别子流不可为空')
    }
    if (existRepeatingElement(treeNoList)) {
      errTitle.push('识别子流不可重复选择')
    }
    if (errTitle.length > 0) {
      warning({
        title: '参数错误',
        content: <div className="whitespace-break-spaces">{errTitle.join('\n\r')}</div>,
      })
      return false
    }
    return true
  }
  const onOK = async () => {
    //验证form表单中项
    const {
      nodeId,
      data: { busiData, nodeData },
    } = currentNode
    const param = drawFormRef.current.getFieldValue()
    if (NODE_TYPE.RECOGNITION_SET == nodeData.type) {
      //识别子流节点的处理
      let treeNoList = []
      if (!onOKBeforeCheck()) {
        //保存前先检查下表单项是否都正确
        return
      }
      currentNode.data.busiData?.recogniList?.forEach((item) => {
        treeNoList.push(item.treeNo)
      })
      //更新节点中数据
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
          epNos: details?.epNos ? details?.epNos?.join() : undefined,
          comment: '',
        }}>
        <Card title="基础信息(主决策流)">
          <Row>
            <Col span={24}>
              <ProFormText
                name="flowNo"
                fieldProps={{
                  isreplace: 'true',
                }}
                label="主决策流名称"
                disabled={type == 'edit' ? true : false}
                placeholder="请输入主决策流名称"
                rules={[
                  { required: true, message: '请输入主决策流名称' },
                  { validator: checkQualified },
                ]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="flowDesc"
                label="主决策流描述"
                placeholder="请输入主决策流描述"
                rules={[{ required: true, message: '请输入主决策流描述' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                label="CP点"
                showSearch
                valueEnum={eventPointMap}
                name="epNos"
                placeholder="请选择CP点"
                disabled={type == 'edit' ? true : false}
                rules={[{ required: true, message: 'CP点必选，不能为空' }]}
              />
            </Col>
            {/* <Col span={24}>
              <ProFormSelect
                label="选择器编号"
                showSearch
                valueEnum={selectorMap}
                name="selectorNo"
                placeholder="请输入选择器编号"
                disabled={type == 'edit' ? true : false}
                rules={[{ required: true, message: '选择器必选，不能为空' }]}
              />
            </Col> */}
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
        <Card title="配置信息" extra={<FlowDescView type={FLOW_TYPE.DECISION_FLOW} />}>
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
                <div id="flow-strategy" style={{ flex: 1 }}></div>
              </div>
            </Col>
          </Row>
        </Card>
        {isOpen == true && (
          <Card>
            <div className="font-bold mb10 font-size-16">决策指标</div>
            <div className="editpro-body">
              <EditableProTable
                headerTitle=""
                columns={fieldsColumns}
                rowKey="id"
                value={indiList}
                actionRef={actionRef}
                //editableFormRef={editableRef}
                onChange={setIndilist}
                recordCreatorProps={{
                  newRecordType: 'dataSource',
                  record: () => ({
                    id: Date.now(),
                  }),
                }}
                editable={{
                  type: 'multiple',
                  form: editableForm,
                  editableKeys: editableKeys,
                  actionRender: (row, config, defaultDoms) => {
                    return [defaultDoms.delete]
                  },
                  onValuesChange: (record, recordList) => {
                    setIndilist(recordList)
                  },
                  onChange: setEditableKeys,
                }}
                toolBarRender={() => [
                  <Button
                    key="importIndicator"
                    type="primary"
                    onClick={() => {
                      let flowNo = getFlowNo()
                      setFlowNo(flowNo)
                      setImportVisible(true)
                    }}>
                    导入
                  </Button>,
                ]}
              />
            </div>
          </Card>
        )}

        {/* 导入 */}
        <IndicatorImport
          importVisible={importVisible}
          flowNo={flowNo}
          setImportVisible={setImportVisible}
        />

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
                goto('/flow/deciFlow')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>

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
            <Form.Item label="决策子流">
              <div className="flex items-center">
                <Form.Item
                  name="treeNo"
                  style={{ width: '80%' }}
                  rules={[{ required: true, message: '请选择决策子流' }]}>
                  <Select
                    placeholder="请选择决策子流"
                    showSearch
                    options={deciTreeList}
                    onChange={deciFlowChange}></Select>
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
          <ChildFlowView childFlowData={childFlowData} className="mt20" isShow={visible} />
          <div className="justify-end mt10 flex absolute bottom-0 right-10px ">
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
          <div className="mb20">
            <a className="mr20" onClick={() => recogniOpt('add')}>
              添加一行
            </a>
          </div>
          <Col span={24}>
            {currentNode.data.busiData?.recogniList?.map((item, index) => {
              return (
                <div key={item.key} className="mb10">
                  <span className="w7% inline-block">识别子流：</span>
                  <span className="inline-block mr10 w63%">
                    <Select
                      labelInValue
                      className="w100%"
                      defaultValue={{ value: item.treeNo }}
                      placeholder="请选择识别子流"
                      options={recognTreelist}
                      onChange={(val) => recogniOpt('change', index, val)}></Select>
                  </span>
                  <span>
                    <a className="mr5" onClick={() => recogniOpt('view', index, '')}>
                      查看
                    </a>
                    <a className="mr5" onClick={() => recogniOpt('edit', index, '')}>
                      编辑
                    </a>
                    <a onClick={() => recogniOpt('del', index)}>删除</a>
                  </span>
                </div>
              )
            })}
          </Col>
          <ChildFlowView childFlowData={childFlowData} className="mt20" isShow={recogniVisible} />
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
