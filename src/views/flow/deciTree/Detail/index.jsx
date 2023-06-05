import { DeleteTwoTone, ExclamationCircleOutlined, PlusCircleTwoTone } from '@ant-design/icons'
import ProForm, { ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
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
  Select,
  Space,
  Tooltip,
  TreeSelect,
} from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'

const { Option } = Select
const { TextArea } = Input
const { warning } = Modal

// import SceneLog from '../../Components/SceneLog'
import { deciTreeSave, getEnableFlowList, getSelectorList } from '@/services/flow'
import { checkQualified } from '@/utils/common'

import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import GraphView from '@/components/Graph2'
import { ActionContent } from '@/components/TipsDesc/flow'
//import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import { compareNodeData } from '@/utils/flow'
import {
  ACTIONS_TYPE,
  NODE_NAME_TYPE,
  RESULTCODE_TYPE,
  actions,
  layout2,
  resultCode,
} from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import { cloneDeep } from 'lodash-es'

import { getAllBwListNos, getDimensionsByNo } from '@/services/common'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import { platform, platformEnum } from '@/utils'
import { useAsyncEffect, useSetState } from 'ahooks'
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
  const { details, goto, nodeDetail, eventPoint, treeData } = props
  const { type } = props.query
  const [form] = Form.useForm()
  const myGraphRef = useRef()
  const formRef = useRef()
  const drawFormRef = useRef()
  // const actionRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [deciVisible, setDeciVisible] = useState(false) //决策节点显示的状态标识
  const [enableFlowList, setEnableFlow] = useState([])
  const [selectorMap, setSelectMap] = useState({}) // 选择器
  const [optionsList, setOptionsList] = useState([])

  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', recogniList: [], actions: [] } },
  })
  const [state, setState] = useSetState({
    bwList: [],
  })
  useEffect(() => {
    ;(async () => {
      // 选择器
      let select = {}
      const result = await getSelectorList()
      if (result.code == '0') {
        result.body.forEach((item) => {
          select[item.selectorNo] = `${item.selectorNo}(${item.selectorDesc})`
        })
        setSelectMap(select)
      }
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

    //初始下busiData中的值，把接口返回的塞入节点中
    let flowData = flow.getGraphData()
    flowData.nodes.forEach((item) => {
      const {
        data: { busiData, nodeData },
      } = item
      const newBusiData = nodeDetail.map[busiData.name] || {}
      flow.updateNodeData(item.id, newBusiData)
    })
  }, [])

  const nodeDbClick = async (nodeId, data, flow) => {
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
        await newdata.busiData.actions.myForEach(async ({ action, subjectJson }) => {
          if (action == 'PUSH_ENGINE_LIST') {
            // 推送引擎名单库
            const { listNo } = subjectJson
            const { body, code } = await getDimensionsByNo(subjectJson.listNo)
            if (code == '-1') {
              setState({
                [listNo]: [],
              })
            } else {
              console.log('ahdadasdad', body)
              setState({
                [listNo]: body || [],
              })
            }
          }
        })
        setCurrentNode({ nodeId, data })
        setDeciVisible(true)
        break
    }
  }
  const handleSearch = async (val) => {
    if (val) {
      const res = await fuzzyQueryAttribute({
        queryText: val,
        queryCategory: false,
      })
      if (res.code === '0') {
        setOptionsList(res.body)
      } else {
        setOptionsList([])
      }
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
            // TODO 引擎名单库还要单独处理下
            const { action, subjectJson, dataMap } = item
            if (action == 'PUSH_ENGINE_LIST') {
              const { ttl, listHitDetail, listNo } = subjectJson
              const formatDataMap = dataMap.reduce((previous, current) => {
                previous[current.key] = current.value
                return previous
              }, {})
              newActions.push({
                action: item.action,
                subjectJson: JSON.stringify({
                  ttl,
                  listHitDetail,
                  listNo,
                  ...formatDataMap,
                }),
              })
            } else {
              newActions.push({
                action: item.action,
                subjectJson: JSON.stringify(item.subjectJson),
              })
            }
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
    //data当前取到的值，originalData节点上次保存的值
    let data = {},
      originalData = cloneDeep(currentNode)
    const param = drawFormRef.current.getFieldValue()
    const nodeDataType = currentNode.data.nodeData.type
    if (NODE_TYPE.ROUTE == nodeDataType) {
      const result = await myGraphRef.current.getGraphData()
      data = {
        desc: param.desc,
        expressionJson: result.graphJSON,
      }
    } else if (NODE_TYPE.DECISION == nodeDataType) {
      //决策节点比较特殊，修改配置信息时数据临时放在了currentNode中，此时的currentNode不是真实的上次保存节点数据
      //需要重新再取下
      data = param
      const tmpdata = flowChart.getNodeData(currentNode.nodeId)
      originalData = {
        nodeId: currentNode.nodeId,
        data: tmpdata,
      }
    }
    if (compareNodeData(data, originalData)) {
      Modal.confirm({
        title: '缓存提醒',
        content: '检测到节点内容有变化，是否先缓存',
        okText: '确认',
        cancelText: '取消',
        onOk: async () => {
          onOK('confirm')
        },
        onCancel: () => {
          setVisible(false)
          setDeciVisible(false)
        },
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
      case ACTIONS_TYPE.PUSH_ENGINE_LIST:
        subjectJson = { listNo: '', listHitDetail: '', ttl: '', dataMap: '' }
        break
    }
    newdata.data.busiData.actions.push({ action, subjectJson })
    setCurrentNode(newdata)
  }
  const formatTime = (ttl) => {
    return isNaN(parseFloat(ttl)) ? '' : parseFloat(ttl)
  }
  const actionOpt = async (type, rowIndex, itemName, itemVal) => {
    let newdata = Object.assign({}, currentNode)
    if (type == 'del') {
      newdata.data.busiData.actions.splice(rowIndex, 1)
    } else if (type == 'change') {
      newdata.data.busiData.actions[rowIndex].subjectJson[itemName] = itemVal
      if (itemName == 'listNo') {
        // 引擎名单库更改名单库选择
        const { body, code } = await getDimensionsByNo(itemVal)
        if (code == '-1') {
          setState({
            [itemVal]: [],
          })
        } else {
          console.log('ahdadasdad', body)
          setState({
            [itemVal]: body || [],
          })
        }
        newdata.data.busiData.actions[rowIndex].dataMap = [{ key: '', value: '' }]
      }
      let ttlVal = newdata.data.busiData.actions[rowIndex].subjectJson['ttl']
      let ttlUnitVal = newdata.data.busiData.actions[rowIndex].subjectJson['ttlUnit'] || 'd'
      if (itemName == 'ttl') {
        newdata.data.busiData.actions[rowIndex].subjectJson['ttl'] = ttlVal + ttlUnitVal
      }
      if (itemName == 'ttlUnit') {
        if (itemVal == '-1d') {
          newdata.data.busiData.actions[rowIndex].subjectJson['ttl'] = '-1d'
        } else {
          if (ttlVal == '-1d') ttlVal = ''
          newdata.data.busiData.actions[rowIndex].subjectJson['ttl'] = formatTime(ttlVal) + itemVal
        }
      }
    }

    setCurrentNode(newdata)
  }

  const actionDataMapOpt = (type, rowIndex, dataMapIndex, key, itemVal) => {
    let newdata = Object.assign({}, currentNode)
    if (type == 'change') {
      newdata.data.busiData.actions[rowIndex].dataMap[dataMapIndex][key] = itemVal
    }
    if (type == 'changeDataMap') {
      // 维度添加一条
      newdata.data.busiData.actions[rowIndex].dataMap.insert(dataMapIndex + 1, {
        key: '',
        value: '',
      })
    }
    if (type == 'delDataMap') {
      // 维度删除
      newdata.data.busiData.actions[rowIndex].dataMap.splice(dataMapIndex, 1)
    }
    debugger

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
                    style={{ border:/^=/.test(item.subjectJson.body)? '3px solid #003dbb' : null }}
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
                    style={{ border: /^=/.test(item.subjectJson.content) ? '3px solid #003dbb' : null }}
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
        case ACTIONS_TYPE.PUSH_ENGINE_LIST: {
          const { subjectJson, dataMap = [] } = item
          if (dataMap?.length) {
            // 存在
          } else {
            for (const key in subjectJson) {
              if (Object.hasOwnProperty.call(subjectJson, key)) {
                const element = subjectJson[key]
                if (key.startsWith('dataMap.') && !key.endsWith('[script]')) {
                  dataMap.push({
                    key: key,
                    value: element,
                  })
                }
              }
            }
          }
          item.dataMap = dataMap
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.PUSH_ENGINE_LIST}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input
                  className="mb5"
                  addonBefore="类型"
                  defaultValue={'推送引擎名单库'}
                  disabled
                />

                <div className="df mb5">
                  <span className="ant-input-group-addon w121 pt5">名单库编号</span>
                  <Select
                    style={{
                      width: '100%',
                    }}
                    showSearch
                    options={state.bwList}
                    defaultValue={item.subjectJson.listNo}
                    onChange={(val) => actionOpt('change', index, 'listNo', val)}
                  />
                </div>
                <div className="df mb5">
                  <div className="ant-input-group-addon w121 pt5">维度</div>
                  <div
                    style={{
                      width: '100%',
                    }}>
                    {dataMap?.map((dataMapItem, dataMapIndex) => {
                      return (
                        <div key={dataMapItem.key}>
                          <Select
                            style={{
                              width: '40%',
                            }}
                            // options={state.bwList}
                            defaultValue={dataMapItem.key}
                            onChange={(val) =>
                              actionDataMapOpt('change', index, dataMapIndex, 'key', val)
                            }>
                            {state[item.subjectJson.listNo]?.map((item) => (
                              <Option key={item} value={'dataMap.' + item}>
                                {item}
                              </Option>
                            ))}
                          </Select>
                          <Select
                            style={{
                              width: '40%',
                            }}
                            showSearch
                            onSearch={handleSearch}
                            defaultValue={dataMapItem.value}
                            onChange={(val) =>
                              actionDataMapOpt('change', index, dataMapIndex, 'value', val)
                            }>
                            {optionsList.map((item) => (
                              <Option
                                key={item.code}
                                value={'$' + item.code}>{`${item.code} | ${item?.name}`}</Option>
                            ))}
                          </Select>
                          <PlusCircleTwoTone
                            className="ml20 fs18"
                            onClick={() => actionDataMapOpt('changeDataMap', index, dataMapIndex)}
                          />
                          <DeleteTwoTone
                            twoToneColor="#F90000"
                            className="ml20 fs18"
                            onClick={() => actionDataMapOpt('delDataMap', index, dataMapIndex)}
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="df mb5">
                  <span className="ant-input-group-addon w121 pt5">录入描述</span>
                  <TextArea
                    rows={2}
                    style={{ border: /^=/.test(item.subjectJson.listHitDetail) ? '3px solid #003dbb' : null }}
                    defaultValue={item.subjectJson.listHitDetail}
                    onChange={(e) => actionOpt('change', index, 'listHitDetail', e.target.value)}
                  />
                </div>
                {/* {item.subjectJson.ttl} */}
                <Input
                  addonBefore="有效期"
                  value={
                    item.subjectJson.ttl
                      ? item.subjectJson.ttl == '-1d'
                        ? ''
                        : formatTime(item.subjectJson.ttl)
                      : ''
                  }
                  disabled={item.subjectJson.ttl == '-1d'}
                  addonAfter={
                    <Tooltip
                      placement="topLeft"
                      title={
                        <>
                          <div>
                            决策操作设置名单永久有效期(代表截止时间为2099-12-31 23:59:59)，
                            <br />{' '}
                            若对应为counter名单库，在counter名单库下线之前，同步到counter名单库时永久对应有效期为50年(适配现counter名单库支持的最大时间)
                          </div>
                        </>
                      }>
                      <Select
                        value={
                          item.subjectJson.ttl == '-1d'
                            ? item.subjectJson.ttl
                            : item.subjectJson.ttl?.slice(-1) || 'd'
                        }
                        onChange={(val) => actionOpt('change', index, 'ttlUnit', val)}>
                        <Option value="d">天</Option>
                        <Option value="m">月</Option>
                        <Option value="y">年</Option>
                        <Option value="-1d">永久</Option>
                      </Select>
                    </Tooltip>
                  }
                  onChange={(e) => actionOpt('change', index, 'ttl', e.target.value)}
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
        default:
          dom = ''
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
    //保存前先检查下参数
    if ([NODE_TYPE.ROUTE_DEFAULT, NODE_TYPE.ROUTE].includes(nodeData.type)) {
      result = await myGraphRef.current.getGraphData()
      if (result.code == '-1') {
        warning({
          title: `条件表达式验证错误`,
          content: <div className="wsbs">{result.message.join('\n\r')}</div>,
        })
        return
      }
    } else if (NODE_TYPE.DECISION == nodeData.type) {
      //决策节点的处理
      let isNotEmpty = true
      const { actions = [] } = param
      actions.forEach((item) => {
        if (item.action == 'PUSH_ENGINE_LIST') {
          item.subjectJson.dataMap = item.dataMap
        }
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
    }
    // "{\"listNo\":\"huatest123\",\"dataMap.customer_account\":\"$risk_message\",\"ttl\":\"2d\",\"listHitDetail\":\"4\"}"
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

  useAsyncEffect(async () => {
    const { body } = await getAllBwListNos()
    setState({
      bwList: body.map((value) => ({
        label: value,
        value,
      })),
    })
    // await dataSourceEngine.myForEach(async ({listNo}) => {
    //   const { body,code } = await getDimensionsByNo( listNo)
    //   if (code == '-1') {
    //     setState({
    //       [listNo]:[]
    //     })
    //   } else {
    //     setState({
    //       [listNo]:body ||[]
    //     })
    //   }
    // })
    // const res = await queryAttributeDictPageList({
    //   pageNo:1,
    //   pageSize:1000
    // })
  }, [])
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
            {/* TODO nse独有 */}
            {/* 增加CP点和选择器信息 2022-12-12*/}
            {platform == platformEnum.NSE && type == 'edit' && (
              <>
                <Col span={24}>
                  <ProFormSelect
                    name="epNos"
                    showSearch
                    valueEnum={eventPoint.selectMap}
                    label="接入点"
                    disabled={type == 'edit' ? true : false}
                    placeholder="请输入接入点"
                    rules={[{ required: true, message: '请输入接入点' }]}
                  />
                </Col>
                <Col span={24}>
                  <ProFormSelect
                    label="选择器编号"
                    showSearch
                    valueEnum={selectorMap}
                    name="selectorNo"
                    disabled={type == 'edit' ? true : false}
                    rules={[{ required: true, message: '不能为空' }]}
                  />
                </Col>
              </>
            )}
            {/* 增加CP点和选择器信息 2022-12-12*/}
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
              className={'mih500 graphBorder w100b'}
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
          {platform == platformEnum.NSE && (
            <>
              <Col span={24}>
                <Form.Item label="决策操作">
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
              <Col span={24}>{renderActions(currentNode.data.busiData.actions)}</Col>
            </>
          )}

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
