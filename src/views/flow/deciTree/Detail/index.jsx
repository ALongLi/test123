/* eslint-disable no-prototype-builtins */
/**
 * 决策子流详情--决策节点详情弹窗
 *
 *
 */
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
  // DatePicker,
  Select,
  Radio,
  Popover,
  TreeSelect,
  Tooltip,
  Checkbox,
  // Tooltip,
  // Typography
} from 'antd'
import {
  PlusOutlined,
  ExclamationCircleOutlined,
  DeleteTwoTone,
  PlusCircleTwoTone,
  InfoCircleOutlined,
} from '@ant-design/icons'
const { Option } = Select
const { TextArea } = Input
const { warning } = Modal
import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  // ProFormCheckbox,
} from '@ant-design/pro-form'
// import ProTable, { EditableProTable } from '@ant-design/pro-table'
import { connect } from 'react-redux'

import { getEnableFlowList, deciTreeSave, getSelectorList, getEpNoByFlowNo } from '@/services/flow'
import { getDetailByEpNo } from '@/services/strategy-manage/rule-speed'
import {
  getAllVariable,
  getMerchantAction,
  getAllOnlineWideTables,
  getSingerWideTable,
} from '@/services/strategy-manage/action'
import { getAttrFeature } from '@/services/graph'
import { checkQualified } from '@/utils/common'
import ProTable from '@ant-design/pro-table'
import FlowChart from '@/components/FlowChart'
import GraphView from '@/components/Graph2'
import { ActionContent } from '@/components/TipsDesc/flow'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import { showLoading, hideLoading } from '@/components/SpinLoading'
import {
  resultCode,
  actions as actionsList,
  ACTIONS_TYPE,
  NODE_NAME_TYPE,
  layout2,
  RESULTCODE_TYPE,
} from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import { compareNodeData, updateBusiData } from '@/utils/flow'
import { cloneDeep, debounce } from 'lodash-es'
import './index.ctc.css'
import './index.scss'
import { useAsyncEffect, useSetState } from 'ahooks'
import {
  getAllBwListNos,
  getDimensionsByNo,
  getExtDimensions,
  getFuzzyActions,
  getOfflineAutoWorksheetActionFields,
  getOfflineBlackTypes,
} from '@/services/common'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import LeftInput from '@/components/LeftInput'
import { WorksheetTypeEnum, WorksheetTypeList } from '@/config/strategyManager'
import { platformEnum, platform } from '@/utils'
import { isCanOption } from '@/utils/member'
import { async } from '@antv/x6/lib/registry/marker/async'

//
const customLayout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 20,
  },
}

function Detail(props) {
  const { details, goto, type, eventPoint, eventPointWrite, nodeDetail, roles } = props

  let treeData = props.treeData
  if (treeData.length > 0) {
    treeData = cloneDeep(treeData)
    treeData.forEach((item) => {
      item.disabled = true
    })
  }
  const { epNos = [] } = details || {}
  console.log('details--', details)
  const [form] = Form.useForm()
  const myGraphRef = useRef()
  const formRef = useRef()
  const drawFormRef = useRef()
  // const actionRef = useRef()

  const [actionsList, setActionsList] = useState([])

  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [deciVisible, setDeciVisible] = useState(false) //决策节点显示的状态标识
  const [enableFlowList, setEnableFlow] = useState([])
  const [selectorMap, setSelectMap] = useState({}) // 选择器
  const [optionsList, setOptionsList] = useState([])
  const [decisionTable, setDecisionTable] = useState([])
  const [selectNos, setSelectNos] = useState('')
  const [riskLevelConfigId, setRiskLevelConfigId] = useState('')

  // const [defaultId, setDefaultId] = useState(0)
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', recogniList: [], actions: [] } },
  })
  const [noDecisionTips, setNoDecisionTips] = useState('')
  const [state, setState] = useSetState({
    bwList: [],
    varList: [],
    wideTableList: [],
    merchantList: [],
    attrFeature: {},
    dimensionList: [], // 扩展维度的枚举
    judgeTypeList: [
      {
        key: 'judgeA',
        value: 'judgeA',
        label: '自动定性',
      },
      {
        key: 'judgeB',
        value: 'judgeB',
        label: '生成工单',
      },
    ],
    autoRequiredList: [], // 自动定性必填枚举值
    autoNotRequiredList: [], // 自动定性可选枚举值
    generateRequiredList: [], // 生成工单必填枚举值
    generateNotRequiredList: [], //生成工单可选枚举值
    dataSourceAutoMaticModified: [], //  自动定性且录黑 新数组
    blackColumnsList: [], // 录黑内容 columns
    blackTypeList: [], // 录黑类型下拉框
  })
  const decisionChange = async (value) => {
    console.log('value--', value)
    const { body = [] } = await getEpNoByFlowNo({ flowNo: value })
    console.log('bodyCP点--', body)

    setSelectNos(body[0])
  }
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
  // 有效期的单位列表（多字符的单位）
  const unitList = ['MI', 'mi', 'HH', 'hh']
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

      //所有变量
      const { body: allVar } = await getAllVariable()
      const varList = allVar.map((item) => ({
        label: item.name,
        value: item.name,
        columns: item.columns.map((colItem) => {
          return {
            ...colItem,
            label:
              colItem.name == 'data_key'
                ? `${colItem.name || colItem.comment}(主键)`
                : colItem.name || colItem.comment,
            value: colItem.name,
          }
        }),
      }))
      // 获取所有宽表表名
      const { body: allWideList } = await getAllOnlineWideTables()
      const wideTableList = allWideList.map((item) => ({
        label: item.tableName,
        value: item.tableName,
        inputs: item.inputs.map((colItem) => {
          return {
            ...colItem,
            label: colItem.columnName,
            value: colItem.columnName,
          }
        }),
        outputs: item.outputs.map((colItem) => {
          return {
            ...colItem,
            label: colItem.columnName,
            value: colItem.columnName,
          }
        }),
      }))

      //所有商户类型
      const { body: merchant } = await getMerchantAction()
      const merchantList = merchant.map((item) => ({
        label: `${item.value}(${item.label})`,
        value: item.value,
      }))

      //变量表用到的指标特征数据
      const attrFeature = await getAttrFeature({ masterDecisionFlowNo: '' })
      setState({
        varList,
        wideTableList,
        merchantList,
        attrFeature,
      })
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
    updateBusiData(flow, nodeDetail)
  }, [])
  useEffect(() => {
    ;(async () => {
      if ((details && details?.epNos && details?.epNos?.length > 0) || selectNos) {
        const res = await getDetailByEpNo({ epNo: details?.epNos?.[0] || selectNos })
        const { code, body, message: msg } = res || { code: '', body: {} }
        console.log('res--', res)

        if (code == '0') {
          const { id, descriptions } = body || { id: '', desriptions: [] }
          setDecisionTable(descriptions)
          setRiskLevelConfigId(id)
          setNoDecisionTips(msg)
        }
      }
    })()
  }, [details, selectNos])
  const nodeDbClick = async (nodeId, data, flow) => {
    //去掉高亮
    let newdata = Object.assign({}, data)
    console.log('nodeId--', nodeId, data)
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
        await newdata.busiData.actions?.myForEach(async ({ action, subjectJson }) => {
          if (action == 'PUSH_ENGINE_LIST') {
            // 推送引擎名单库
            const { listNo } = subjectJson
            const { body, code } = await getDimensionsByNo(subjectJson.listNo)
            if (code == '-1') {
              setState({
                [listNo]: [],
              })
            } else {
              setState({
                [listNo]: body?.fields || [],
                [listNo + '_multi']: body?.multi,
              })
              //data.busiData.subjectJson[multi] = body?.multi
            }
          }
        })
        debugger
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
   * 保存 提交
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
    // 决策子流保存配置信息
    let flowParam = {
      startNode: {},
      routeNodes: [],
      defaultNodes: [],
      decisionNodes: [], // 弹窗中保存的信息
      flowEdges: [],
    }
    flowData.nodes.forEach((item) => {
      console.log('item保存的配置信息--', item)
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
          //决策节点 决策操作处理
          //actions要重新处理下，序列化后给后端
          newActions = []
          console.log('busiData--决策操作', busiData)
          busiData.actions?.forEach((item) => {
            // TODO 引擎名单库还要单独处理下
            // 提交的格式为
            // "{\"ttl\":\"10d\",\"listHitDetail\":\"录入2\",\"relationId\":\"关联id9\",
            //  \"listNo\":\"BLC108_4\",\"dataMap.uid\":\"$user_id\"}"
            const { action, subjectJson, dataMap } = item
            if (action == 'PUSH_ENGINE_LIST') {
              // 引擎名单库单独处理
              const { ttl, listHitDetail, relationId, listNo, extDataMap } = subjectJson
              const formatDataMap = dataMap.reduce((previous, current) => {
                previous[current.key] = current.value
                return previous
              }, {})
              const formatExtData = {}
              for (const key in extDataMap) {
                if (extDataMap.hasOwnProperty(key)) {
                  formatExtData[`extDataMap.${key}`] = extDataMap[key]
                }
              }
              newActions.push({
                action: item.action,
                subjectJson: JSON.stringify({
                  ttl,
                  listHitDetail,
                  relationId,
                  listNo,
                  ...formatDataMap,
                  ...formatExtData,
                }),
              })
            }
            // 录黑接口保存提交
            else if (action == 'OFFLINE_AUTO_WORKSHEET') {
              console.log('item?--', item)
              const subjectJson = {
                columns: item.subjectJson.columns.concat(item.subjectJson.blackColumns),
              }
              const judgeType = item?.subjectJson?.judgeType
              console.log('subjectJson自动录黑', subjectJson, judgeType)
              // 往数组中添加对象
              const addObject = (obj) => {
                // 检查是否已存在相同对象
                const existingIndex = subjectJson?.columns.findIndex((item) => {
                  // 对象的唯一属性相同
                  return item.columnValue === obj.columnValue
                })

                // 如果找不到相同对象，则将新对象添加到数组中
                if (existingIndex === -1) {
                  subjectJson?.columns.push(obj)
                  console.log('对象已成功添加到数组中')
                } else {
                  console.log('对象已存在，无需重复添加')
                }
              }

              if (judgeType === 'judgeB') {
                addObject({
                  columnName: 'judgeType',
                  columnValue: 'M',
                  columnValueType: 'RAW',
                })
              } else if (judgeType === 'judgeA') {
                addObject({
                  columnName: 'judgeType',
                  columnValue: 'A',
                  columnValueType: 'RAW',
                })
              }
              console.log('subjectJson决策子流提交', subjectJson)
              subjectJson.columns = subjectJson.columns?.filter(
                (column) =>
                  column && column.columnName !== undefined && column.columnValue !== undefined
              )
              console.log('subjectJson修改后', subjectJson)
              newActions.push({
                action: item.action,
                subjectJson: JSON.stringify(subjectJson),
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
    //决策信息保存入参 配置信息是decisionNodes
    const param = {
      ...values,
      ...flowParam,
      flowGraphJson: JSON.stringify(flowData),
    }
    if (type == 'edit') {
      param.id = details.id
    }
    if (riskLevelConfigId) {
      param.riskLevelConfigId = riskLevelConfigId
    }
    try {
      showLoading()
      // 决策子流详情 决策信息编辑保存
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
      hideLoading()
    } catch (e) {
      hideLoading()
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
    // 暂时注释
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
      if (result.code == '-1') {
        Modal.confirm({
          title: '条件校验不通过',
          content: <span className="wsbs">{result.message.join('\r\n')}</span>,
          okText: '检查一遍',
          cancelText: '放弃修改',
          onCancel: () => {
            setVisible(false)
            setDeciVisible(false)
          },
        })
        return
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
          //onOK('confirm')
          //直接执行submit，相比调onOK, submit多了些form表单的校验
          drawFormRef.current.submit()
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
    let columns = []
    console.log('actionAdd', action)
    // 新增决策操作
    switch (action) {
      case ACTIONS_TYPE.SEND_TRIPPAL:
        subjectJson = { receivers: '', content: '' }
        break
      case ACTIONS_TYPE.SEND_QMQ:
        subjectJson = { topic: '', body: '', payloadKey: '' }
        break
      case ACTIONS_TYPE.SEND_EMAIL:
        subjectJson = { receivers: '', subject: '', content: '' }
        break
      case ACTIONS_TYPE.CREATE_WORKSHEET:
        subjectJson = { worksheetType: '' }
        break
      //推送引擎名单库action入参
      case ACTIONS_TYPE.PUSH_ENGINE_LIST:
        subjectJson = {
          listNo: '',
          listHitDetail: '',
          relationId: '',
          ttl: '',
          dataMap: '',
          extDataMap: {
            order_id: '',
            event_id: '',
            risk_label: '',
            biz_line: '',
            risk_level: '',
          },
        }
        break
      case ACTIONS_TYPE.MERCHANT_DISPOSAL:
        columns = state.merchantList.map((item) => {
          return { columnName: item.value, columnValue: '', columnValueType: '' }
        })
        subjectJson = { columns: columns }
        break
      // 推送实时宽表
      case ACTIONS_TYPE.WIDE_TABLE:
        subjectJson = { tableName: '', inputs: [], outputs: [] }
        break
      // 推送实时变量action入参
      case ACTIONS_TYPE.PUSH_VARIABLE:
        subjectJson = { tableName: '', columns: [] }
        break
      // 自动定性且录黑
      case ACTIONS_TYPE.OFFLINE_AUTO_WORKSHEET:
        subjectJson = { judgeType: '', columns: [], blackColumns: [] }
        break
    }

    newdata.data.busiData.actions.push({ action, subjectJson })
    drawFormRef.current.setFieldsValue({ actions: newdata.data.busiData.actions })
    setCurrentNode(newdata)
  }
  const formatTime = (ttl) => {
    return isNaN(parseFloat(ttl)) ? '' : parseFloat(ttl)
  }
  // 输入框change事件
  const actionOpt = async (type, rowIndex, itemName, itemVal) => {
    let newdata = Object.assign({}, currentNode)
    if (type == 'del') {
      newdata.data.busiData.actions.splice(rowIndex, 1)
    } else if (type == 'change') {
      newdata.data.busiData.actions[rowIndex].subjectJson[itemName] = itemVal
      if (itemName == 'listNo') {
        // 引擎名单库更改名单库选择
        const { body, code } = await getDimensionsByNo(itemVal)
        const { multi = false, fields = [] } = body || {}
        const fieldsList = []

        for (let i = 0; i < fields?.length; i++) {
          const obj = {}
          obj.key = 'dataMap.' + fields[i]
          obj.value = ''
          fieldsList.push(obj)
        }
        if (code == '-1') {
          setState({
            [itemVal]: [],
          })
        } else {
          setState({
            [itemVal]: body?.fields || [],
          })
        }
        if (body?.multi) {
          // 维度处理 更改名单库 维度初始值为空
          newdata.data.busiData.actions[rowIndex].dataMap = fieldsList
          newdata.data.busiData.actions[rowIndex].multi = true
        } else {
          // 维度处理 更改名单库 维度初始值为空
          newdata.data.busiData.actions[rowIndex].dataMap = [{ key: '', value: '' }]
          newdata.data.busiData.actions[rowIndex].multi = false
        }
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
      newdata.data.busiData.actions[rowIndex].isEqualBegin = /^=/.test(itemVal)
    }
    drawFormRef.current.setFieldsValue({ actions: newdata.data.busiData.actions })
    setCurrentNode(newdata)
  }
  // 推送实时变量 下拉框与change框处理
  const actionOptColumns = (type, rowIndex, columnsIndex, key, itemVal) => {
    //商户处理action中subjectJson数据结构为:{columns:[{columnName:'',columnValue:'',columnValueType:''}]}
    //推送实时变量action中subjectJson数据结构为:{tableName:'',columns:[{columnName:'',columnValue:'',columnValueType:''}]}
    let newdata = Object.assign({}, currentNode)
    if (type == 'change') {
      if (key == 'tableName') {
        const child = state.varList.filter((item) => {
          return item.value == itemVal
        })[0]
        const columns = child.columns.map((item) => {
          return { columnName: item.name, columnValue: '', columnValueType: '' }
        })
        newdata.data.busiData.actions[rowIndex].subjectJson[key] = itemVal
        newdata.data.busiData.actions[rowIndex].subjectJson['columns'] = columns
      } else if (key == 'columnValue') {
        newdata.data.busiData.actions[rowIndex].subjectJson.columns[columnsIndex]['columnValue'] =
          itemVal.value
        newdata.data.busiData.actions[rowIndex].subjectJson.columns[columnsIndex][
          'columnValueType'
        ] = itemVal.ruleType
      } else if (key == 'splitKey') {
        newdata.data.busiData.actions[rowIndex].subjectJson.columns[columnsIndex]['splitKey'] =
          itemVal?.target?.checked
      }
    }
    if (type == 'del') {
      newdata.data.busiData.actions.splice(rowIndex, 1)
    }
    setCurrentNode(newdata)
  }
  // 推送实时宽表tablename
  const actionOptWideTable = (type, rowIndex, columnsIndex, key, itemVal) => {
    //商户处理action中subjectJson数据结构为:{columns:[{columnName:'',columnValue:'',columnValueType:''}]}
    //推送实时变量action中subjectJson数据结构为:{tableName:'',columns:[{columnName:'',columnValue:'',columnValueType:''}]}
    let newdata = Object.assign({}, currentNode)
    if (type == 'change') {
      if (key == 'tableName') {
        const child = state.wideTableList.filter((item) => {
          return item.value == itemVal
        })[0]
        const inputs = child.inputs.map((item) => {
          return { columnName: item.columnName, columnValue: '', columnValueType: '' }
        })
        const outputs = child.outputs.map((item) => {
          return { columnName: item.columnName, columnValue: '', columnValueType: '' }
        })
        newdata.data.busiData.actions[rowIndex].subjectJson[key] = itemVal
        newdata.data.busiData.actions[rowIndex].subjectJson['inputs'] = inputs
        newdata.data.busiData.actions[rowIndex].subjectJson['outputs'] = outputs
      } else if (key == 'inputColumnValue') {
        newdata.data.busiData.actions[rowIndex].subjectJson.inputs[columnsIndex]['columnValue'] =
          itemVal.value
        newdata.data.busiData.actions[rowIndex].subjectJson.inputs[columnsIndex][
          'columnValueType'
        ] = itemVal.ruleType
      } else if (key == 'outputColumnValue') {
        newdata.data.busiData.actions[rowIndex].subjectJson.outputs[columnsIndex]['columnValue'] =
          itemVal.value
        newdata.data.busiData.actions[rowIndex].subjectJson.outputs[columnsIndex][
          'columnValueType'
        ] = itemVal.ruleType
      }
    }
    if (type == 'del') {
      newdata.data.busiData.actions.splice(rowIndex, 1)
    }
    setCurrentNode(newdata)
  }
  // 自动定性且录黑 下拉框与change事件处理
  const actionAutoMactic = (type, rowIndex, columnsIndex, key, itemVal) => {
    console.log('itemVal--', itemVal, key)
    let newdata = Object.assign({}, currentNode)
    if (type == 'change') {
      // 第一行服务名称
      if (key == 'judgeType') {
        console.log('itemVal--', itemVal)
        let tmpCol = []
        let blackCol = []
        if (itemVal === 'judgeB') {
          state.generateRequiredList?.forEach((item, index) => {
            tmpCol.push({ columnName: item.value, columnValue: '', columnValueType: '' })
          })
          newdata.data.busiData.actions[rowIndex].subjectJson['blackColumns'] = []
        } else {
          state.autoRequiredList?.forEach((item, index) => {
            tmpCol.push({ columnName: item.value, columnValue: '', columnValueType: '' })
          })
          newdata.data.busiData.actions[rowIndex].subjectJson['blackColumns'] = [
            { columnName: '', columnValue: '' },
          ]
        }

        setState({
          blackColumnsList: blackCol,
        })

        newdata.data.busiData.actions[rowIndex].subjectJson[key] = itemVal
        newdata.data.busiData.actions[rowIndex].subjectJson['columns'] = tmpCol
      } else if (key == 'columnValue') {
        newdata.data.busiData.actions[rowIndex].subjectJson.columns[columnsIndex]['columnValue'] =
          itemVal.value
        newdata.data.busiData.actions[rowIndex].subjectJson.columns[columnsIndex][
          'columnValueType'
        ] = itemVal.ruleType
      } else if (key == 'blackRemark') {
        newdata.data.busiData.actions[rowIndex].subjectJson.columns[columnsIndex]['columnValue'] =
          itemVal?.target?.value
        newdata.data.busiData.actions[rowIndex].subjectJson.columns[columnsIndex][
          'columnValueType'
        ] = 'SCRIPT'
      } else if (key == 'blackType') {
        newdata.data.busiData.actions[rowIndex].subjectJson.columns[columnsIndex]['columnValue'] =
          itemVal
        newdata.data.busiData.actions[rowIndex].subjectJson.columns[columnsIndex][
          'columnValueType'
        ] = 'RAW'
      } else if (key == 'blackColumnName') {
        console.log('itemVal--', itemVal)
        newdata.data.busiData.actions[rowIndex].subjectJson.blackColumns[columnsIndex][
          'columnName'
        ] = itemVal
      } else if (key == 'blackColumnValue') {
        newdata.data.busiData.actions[rowIndex].subjectJson.blackColumns[columnsIndex][
          'columnValue'
        ] = itemVal.value
        newdata.data.busiData.actions[rowIndex].subjectJson.blackColumns[columnsIndex][
          'columnValueType'
        ] = itemVal.ruleType
      }
    }
    if (type == 'del') {
      newdata.data.busiData.actions.splice(rowIndex, 1)
    }
    setCurrentNode(newdata)
  }

  // 录黑第三列加减项处理
  const actionBlackList = (type, rowIndex, dataMapIndex, key, itemVal) => {
    let newdata = Object.assign({}, currentNode)
    console.log('newdata.data.busiData.actions', newdata.data, rowIndex)

    if (type == 'addBlackColum') {
      // 增加一个录黑
      newdata.data.busiData.actions[rowIndex].subjectJson?.blackColumns?.insert(dataMapIndex + 1, {
        columnName: '',
        columnValue: '',
      })
    }
    if (type == 'delBlackColum') {
      // 删除一个录黑
      newdata.data.busiData.actions[rowIndex].subjectJson?.blackColumns?.splice(dataMapIndex, 1)
    }
    console.log('newData---', newdata)
    setCurrentNode(newdata)
  }
  // 维度处理
  const actionDataMapOpt = (type, rowIndex, dataMapIndex, key, itemVal) => {
    let newdata = Object.assign({}, currentNode)
    console.log('val--', itemVal)
    const isMulti = newdata.data.busiData.actions[rowIndex]?.multi
    // const oldKeyVal = newdata.data.busiData.actions[rowIndex].dataMap[dataMapIndex]['key'];
    console.log(
      'newdata.data.busiData.actions[rowIndex].dataMap[dataMapIndex][key]',
      newdata.data.busiData.actions[rowIndex]
    )
    if (type == 'change') {
      // if(isMulti && key === 'value' && !oldKeyVal.startsWith('dataMap.')){
      //   newdata.data.busiData.actions[rowIndex].dataMap[dataMapIndex]['key'] = 'dataMap.' + oldKeyVal
      // }
      newdata.data.busiData.actions[rowIndex].dataMap[dataMapIndex][key] = itemVal
      newdata.data.busiData.actions[rowIndex].isEqualBegin = /^=/.test(itemVal)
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
    console.log('newData', newdata)
    setCurrentNode(newdata)
  }
  // 扩展维度change处理
  const actionExtDataMapOpt = (type, rowIndex, dataMapIndex, key, itemVal) => {
    let newdata = Object.assign({}, currentNode)
    if (type == 'change') {
      // newdata.data.busiData.actions[rowIndex].subjectJson[`extDataMap.${key}`] = itemVal

      newdata.data.busiData.actions[rowIndex].subjectJson.extDataMap = {
        ...newdata.data.busiData.actions[rowIndex].subjectJson.extDataMap,
        ...{ [key]: itemVal },
      }
      // newdata.data.busiData.actions[rowIndex].isEqualBegin = /^=/.test(itemVal)
    }
    setCurrentNode(newdata)
  }
  const renderActions = (actions = []) => {
    console.log('actions---回显', actions)
    const actionDom = actions.map((item, index) => {
      console.log('item---', item)
      let dom = <></>
      switch (item.action) {
        case ACTIONS_TYPE.SEND_TRIPPAL:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.SEND_TRIPPAL}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'发送TP通知'} disabled />
                <Input
                  className="mb5"
                  addonBefore="TP账号"
                  placeholder="请输入群ID或者工号，多个账号英文逗号隔开"
                  defaultValue={item.subjectJson.receivers}
                  onChange={(e) => actionOpt('change', index, 'receivers', e.target.value)}
                />
                <div className="df mb5">
                  <span className="leftTitle">通知内容</span>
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
                className="ml20 fs18 h30"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
        case ACTIONS_TYPE.SEND_QMQ:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.SEND_QMQ}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'发送QMQ消息'} disabled />

                <div className="df mb5">
                  <span className="leftTitle">QMQ主题</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.topic}
                    onChange={(e) => actionOpt('change', index, 'topic', e.target.value)}
                  />
                </div>

                <div className="df mb5">
                  <span className="leftTitle">消息内容</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.body}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                    onChange={(e) => actionOpt('change', index, 'body', e.target.value)}
                  />
                </div>
                <div className="df mb5">
                  <span className="leftTitle">payloadKey</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.payloadKey}
                    onChange={(e) => actionOpt('change', index, 'payloadKey', e.target.value)}
                  />
                </div>
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18 h30"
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
                  placeholder="如：chenql域账号"
                  suffix={
                    <Tooltip title="请输入域账号，如：chenql,xinlin">
                      <InfoCircleOutlined style={{ color: 'rgba(0,0,0,.45)' }} />
                    </Tooltip>
                  }
                  defaultValue={item.subjectJson.receivers}
                  onChange={(e) => actionOpt('change', index, 'receivers', e.target.value)}
                />

                <div className="df mb5">
                  <span className="leftTitle">邮件主题</span>
                  <TextArea
                    rows={2}
                    defaultValue={item.subjectJson.subject}
                    onChange={(e) => actionOpt('change', index, 'subject', e.target.value)}
                  />
                </div>

                <div className="df mb5">
                  <span className="leftTitle">邮件内容</span>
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
                className="ml20 fs18 h30"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
        case ACTIONS_TYPE.CREATE_WORKSHEET:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.CREATE_WORKSHEET}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'生成工单'} disabled />
                <div className="df mb5">
                  <span className="leftTitle">工单类型</span>
                  <Select
                    placeholder="请选择"
                    showSearch
                    defaultValue={WorksheetTypeEnum[item.subjectJson.worksheetType]}
                    style={{ width: '100%' }}
                    onChange={(e) => actionOpt('change', index, 'worksheetType', e)}
                    options={WorksheetTypeList}
                  />
                </div>
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18 h30"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break

        // 推送引擎名单dom处理
        case ACTIONS_TYPE.PUSH_ENGINE_LIST: {
          console.log('item引擎名单数据回显', item)
          const { subjectJson, dataMap = [], extDataMap = [], multi } = item
          const { listNo = '' } = subjectJson || {}
          const multiFlag = state[listNo + '_multi']
          console.log('state--', state, multiFlag)
          // 引擎名单库更改名单库选择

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
                  <span className="leftTitle">名单库编号</span>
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
                {/* 维度展示 */}
                <div className="df mb5">
                  <div className="leftTitle">维度</div>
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
                            defaultValue={dataMapItem.value?.replace('$', '')}
                            onChange={(val) =>
                              actionDataMapOpt('change', index, dataMapIndex, 'value', val)
                            }>
                            {optionsList.map((item) => (
                              <Option
                                key={item.code}
                                value={'$' + item.code}>{`${item.code} | ${item?.name}`}</Option>
                            ))}
                          </Select>
                          {!multi && !multiFlag && (
                            <>
                              <PlusCircleTwoTone
                                className="ml20 fs18"
                                onClick={() =>
                                  actionDataMapOpt('changeDataMap', index, dataMapIndex)
                                }
                              />
                              <DeleteTwoTone
                                twoToneColor="#F90000"
                                className="ml20 fs18 h30"
                                onClick={() => actionDataMapOpt('delDataMap', index, dataMapIndex)}
                              />
                            </>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="df mb5">
                  <span className="leftTitle">录入描述</span>
                  <TextArea
                    rows={2}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                    defaultValue={item.subjectJson.listHitDetail}
                    onChange={(e) => actionOpt('change', index, 'listHitDetail', e.target.value)}
                  />
                </div>
                {/* {item.subjectJson.ttl} */}
                <Input
                  className="youxianqi"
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
                            : unitList?.some((listItem) =>
                                item?.subjectJson.ttl?.includes(listItem)
                              )
                            ? item.subjectJson.ttl?.slice(-2)
                            : item.subjectJson.ttl?.slice(-1) || 'd'
                        }
                        onChange={(val) => actionOpt('change', index, 'ttlUnit', val)}>
                        <Option value="mi">分</Option>
                        <Option value="hh">时</Option>
                        <Option value="d">天</Option>
                        <Option value="m">月</Option>
                        <Option value="y">年</Option>
                        <Option value="-1d">永久</Option>
                      </Select>
                    </Tooltip>
                  }
                  onChange={(e) => actionOpt('change', index, 'ttl', e.target.value)}
                />
                <div className="df mb5" style={{ margin: '10px 0' }}>
                  <span className="leftTitle">关联名单id</span>
                  <TextArea
                    rows={2}
                    style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                    defaultValue={item.subjectJson.relationId}
                    // 关联名单id change事件
                    onChange={(e) => actionOpt('change', index, 'relationId', e.target.value)}
                  />
                </div>
                {/* 扩展维度dom */}
                <div className="df mb5">
                  <div className="leftTitle">扩展维度</div>
                  <div
                    style={{
                      width: '100%',
                    }}>
                    {state?.dimensionList?.map((dataMapItem, dataMapIndex) => {
                      return (
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: 5,
                            padding: 5,
                          }}
                          key={dataMapIndex}>
                          <div style={{ width: 100 }}>{dataMapItem?.label}</div>
                          <Input
                            placeholder={`请输入${dataMapItem?.desc}`}
                            defaultValue={
                              item?.subjectJson?.extDataMap
                                ? item?.subjectJson?.extDataMap[dataMapItem?.key]
                                : ''
                            }
                            onChange={(e) =>
                              actionExtDataMapOpt(
                                'change',
                                index,
                                dataMapIndex,
                                dataMapItem.key,
                                e.target.value
                              )
                            }
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* 删除表格按钮 */}
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18 h30"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
        }
        // 推送实时宽表
        case ACTIONS_TYPE.WIDE_TABLE:
          console.log('item--', item)
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.WIDE_TABLE}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'推送实时宽表'} disabled />
                <div className="df mb5">
                  <span className="leftTitle">表名</span>
                  <Select
                    placeholder="请选择"
                    showSearch
                    defaultValue={item.subjectJson.tableName}
                    style={{ width: '100%' }}
                    onChange={(e) => actionOptWideTable('change', index, 0, 'tableName', e)}
                    options={state.wideTableList}
                  />
                </div>
                <div className="df mb5">
                  <span className="leftTitle">入参</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['inputs']?.map((columnsItem, columnIndex) => {
                      const childData = state.wideTableList.filter((varItem) => {
                        return varItem.value == item.subjectJson.tableName
                      })
                      return (
                        <div
                          key={`${item.subjectJson.tableName}-${columnsItem.columnName}-${index}`}
                          className="df">
                          <Select
                            placeholder="请选择"
                            showSearch
                            // disabled
                            style={{ width: '250px' }}
                            defaultValue={columnsItem.columnName}
                            options={childData[0]?.inputs}
                          />
                          <div className="w250 ml3">
                            <LeftInput
                              style={{ width: '100%' }}
                              value={columnsItem.columnValue}
                              attrFeature={state.attrFeature}
                              onChange={(val) =>
                                actionOptWideTable(
                                  'change',
                                  index,
                                  columnIndex,
                                  'inputColumnValue',
                                  val
                                )
                              }
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="df mb5">
                  <span className="leftTitle">出参</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['outputs']?.map((columnsItem, columnIndex) => {
                      const childData = state.wideTableList.filter((varItem) => {
                        return varItem.value == item.subjectJson.tableName
                      })
                      return (
                        <div
                          key={`${item.subjectJson.tableName}-${columnsItem.columnName}-${index}`}
                          className="df">
                          <Select
                            placeholder="请选择"
                            showSearch
                            // disabled
                            style={{ width: '250px' }}
                            defaultValue={columnsItem.columnName}
                            options={childData[0]?.outputs}
                          />
                          <div className="w250 ml3">
                            <LeftInput
                              style={{ width: '100%' }}
                              value={columnsItem.columnValue}
                              attrFeature={state.attrFeature}
                              onChange={(val) =>
                                actionOptWideTable(
                                  'change',
                                  index,
                                  columnIndex,
                                  'outputColumnValue',
                                  val
                                )
                              }
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18 h30"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
        // 推送实时变量
        case ACTIONS_TYPE.PUSH_VARIABLE:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.PUSH_VARIABLE}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input className="mb5" addonBefore="类型" defaultValue={'推送实时变量'} disabled />
                <div className="df mb5">
                  <span className="leftTitle">表名</span>
                  <Select
                    placeholder="请选择"
                    showSearch
                    defaultValue={item.subjectJson.tableName}
                    style={{ width: '100%' }}
                    onChange={(e) => actionOptColumns('change', index, 0, 'tableName', e)}
                    options={state.varList}
                  />
                </div>

                <div className="df mb5">
                  <span className="leftTitle">列数据</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['columns']?.map((columnsItem, columnIndex) => {
                      const childData = state.varList.filter((varItem) => {
                        return varItem.value == item.subjectJson.tableName
                      })
                      return (
                        <div
                          key={`${item.subjectJson.tableName}-${columnsItem.columnName}-${index}`}
                          className="df">
                          <Select
                            placeholder="请选择"
                            showSearch
                            // disabled
                            style={{ width: '250px' }}
                            defaultValue={columnsItem.columnName}
                            options={childData[0]?.columns}
                          />
                          <div className="w250 ml3">
                            <LeftInput
                              style={{ width: '100%' }}
                              value={columnsItem.columnValue}
                              attrFeature={state.attrFeature}
                              onChange={(val) =>
                                actionOptColumns('change', index, columnIndex, 'columnValue', val)
                              }
                            />
                          </div>
                          {columnsItem?.columnName === 'data_key' && (
                            <Checkbox
                              defaultChecked={columnsItem.splitKey}
                              style={{
                                marginLeft: '10px',
                                marginTop: '2px',
                                verticalAlign: 'middle',
                              }}
                              onChange={(val) =>
                                actionOptColumns('change', index, columnIndex, 'splitKey', val)
                              }>
                              拆
                            </Checkbox>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18 h30"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
        // 自动定性且录黑决策子流详情
        case ACTIONS_TYPE.OFFLINE_AUTO_WORKSHEET: {
          const { subjectJson } = item
          console.log('subjectJson编辑回显，', subjectJson)
          const enumData = state?.blackTypeList
          const enumObject = enumData.reduce((result, item) => {
            result[item.key] = item.label
            return result
          }, {})
          const filteredColumnsA = item?.subjectJson?.columns.filter(
            (column) => column.columnName === 'judgeType' && column.columnValue === 'A'
          )
          const filteredColumnsM = item?.subjectJson?.columns.filter(
            (column) => column.columnName === 'judgeType' && column.columnValue === 'M'
          )
          console.log('filteredColumnsA--', filteredColumnsA, filteredColumnsM)
          if (filteredColumnsA.length > 0) {
            const newColumns = item?.subjectJson?.columns.filter(
              (column) =>
                !(column.columnName === 'judgeType' && column.columnValue === 'A') &&
                !column.columnName.includes('blackListData')
            )
            const newBlackColums = item?.subjectJson?.columns.filter(
              (column) =>
                !(column.columnName === 'judgeType' && column.columnValue === 'A') &&
                column.columnName.includes('blackListData')
            )
            item.subjectJson = {
              columns: newColumns,
              blackColumns:
                newBlackColums?.length > 0 ? newBlackColums : [{ columnName: '', columnValue: '' }],
              judgeType: 'judgeA',
            }
          } else if (filteredColumnsM.length > 0) {
            const newColumns = item?.subjectJson?.columns?.filter(
              (column) =>
                !(column.columnName === 'judgeType' && column.columnValue === 'M') &&
                !column.columnName.includes('blackListData')
            )
            const newBlackColums = item?.subjectJson?.columns?.filter(
              (column) =>
                !(column.columnName === 'judgeType' && column.columnValue === 'M') &&
                column.columnName.includes('blackListData')
            )
            item.subjectJson = { columns: newColumns, blackColumns: [], judgeType: 'judgeB' }
          }
          console.log('item---', item)

          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.OFFLINE_AUTO_WORKSHEET}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input
                  className="mb5"
                  addonBefore="类型"
                  defaultValue={'自动定性且录黑服务'}
                  disabled
                />
                <div className="df mb5">
                  <span className="leftTitle">服务名称</span>
                  <Select
                    placeholder="请选择"
                    showSearch
                    defaultValue={item.subjectJson.judgeType}
                    style={{ width: '100%' }}
                    onChange={(e) => actionAutoMactic('change', index, 0, 'judgeType', e)}
                    options={state.judgeTypeList}
                  />
                </div>
                {/* 第一列数据 */}
                <div className="df mb5">
                  <span className="leftTitle">列数据(必填项)</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['columns']?.map((columnsItem, columnIndex) => {
                      return (
                        <div
                          key={`${item.subjectJson.judgeType}-${columnsItem?.columnName}-${columnIndex}`}
                          className="df">
                          <Select
                            placeholder="请选择"
                            disabled
                            style={{ width: '250px' }}
                            defaultValue={columnsItem?.columnName}
                          />
                          <div className="w250 ml3">
                            {columnsItem?.columnName === 'blackRemark' ||
                            columnsItem?.columnName === 'riskLevel' ? (
                              <Input
                                placeholder={`${
                                  columnsItem?.columnName === 'blackRemark'
                                    ? '黑名单备注'
                                    : '黑名单分值如195、196'
                                }`}
                                onChange={(val) =>
                                  actionAutoMactic('change', index, columnIndex, 'blackRemark', val)
                                }
                                defaultValue={columnsItem.columnValue}
                              />
                            ) : columnsItem?.columnName === 'blackType' ? (
                              <Select
                                style={{ width: '100%' }}
                                placeholder="请选择录黑类型"
                                onChange={(code, val) =>
                                  actionAutoMactic('change', index, columnIndex, 'blackType', code)
                                }
                                defaultValue={enumObject[columnsItem?.columnValue]}>
                                {state?.blackTypeList?.map((colItem) => (
                                  <Option key={colItem.key} value={colItem.value}>
                                    {colItem.label}
                                  </Option>
                                ))}
                              </Select>
                            ) : (
                              <LeftInput
                                style={{ width: '100%' }}
                                value={columnsItem?.columnValue}
                                attrFeature={state.attrFeature}
                                onChange={(val) =>
                                  actionAutoMactic('change', index, columnIndex, 'columnValue', val)
                                }
                              />
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* 列数据2  blackColumns*/}
                {item.subjectJson['blackColumns']?.length > 0 && (
                  <div className="df mb5">
                    <div className="leftTitle" style={{ width: '200px' }}>
                      录黑内容
                    </div>
                    <div className="w100b infoBorderColor p5">
                      {item.subjectJson['blackColumns']?.map((columnsItem, columnIndex) => {
                        return (
                          <div
                            key={`${item.subjectJson.judgeType}-${columnsItem.columnName}-${columnIndex}`}
                            className="df">
                            <Select
                              placeholder="请选择"
                              showSearch
                              defaultValue={columnsItem.columnName}
                              style={{ width: '180px' }}
                              onChange={(val) =>
                                actionAutoMactic(
                                  'change',
                                  index,
                                  columnIndex,
                                  'blackColumnName',
                                  val
                                )
                              }>
                              {state.autoNotRequiredList?.map((colItem) => (
                                <Option key={colItem.key} value={colItem.value}>
                                  {colItem.label}
                                </Option>
                              ))}
                            </Select>

                            <div className="w250 ml3">
                              <LeftInput
                                style={{ width: '100%' }}
                                value={columnsItem.columnValue}
                                attrFeature={state.attrFeature}
                                onChange={(val) =>
                                  actionAutoMactic(
                                    'change',
                                    index,
                                    columnIndex,
                                    'blackColumnValue',
                                    val
                                  )
                                }
                              />
                            </div>
                            {columnIndex === item.subjectJson['blackColumns']?.length - 1 && (
                              <PlusCircleTwoTone
                                className="ml20 fs18"
                                onClick={() => actionBlackList('addBlackColum', index, columnIndex)}
                              />
                            )}
                            {columnIndex > 0 && (
                              <DeleteTwoTone
                                twoToneColor="#F90000"
                                className="ml20 fs18 h30"
                                onClick={() => actionBlackList('delBlackColum', index, columnIndex)}
                              />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18 h30"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break
        }
        // 商户综合处理服务
        case ACTIONS_TYPE.MERCHANT_DISPOSAL:
          dom = (
            <div className="df mb20" key={`${ACTIONS_TYPE.MERCHANT_DISPOSAL}_${index}`}>
              <div className="w17b pr10 tar">操作{index + 1}:</div>
              <div className="customerInput w70b">
                <Input
                  className="mb5"
                  addonBefore="类型"
                  defaultValue={'商户综合处置服务'}
                  disabled
                />
                <div className="df mb5">
                  <span className="leftTitle">列数据</span>
                  <div className="w100b infoBorderColor p5">
                    {item.subjectJson['columns']?.map((columnsItem, columnIndex) => {
                      return (
                        <div key={`${columnsItem.columnName}-${index}`} className="df">
                          <Select
                            placeholder="请选择"
                            showSearch
                            disabled
                            style={{ width: '250px' }}
                            defaultValue={columnsItem.columnName}
                            options={state.merchantList}></Select>
                          <div className="w250 ml3">
                            <LeftInput
                              style={{ width: '100%' }}
                              value={columnsItem.columnValue}
                              attrFeature={state.attrFeature}
                              onChange={(val) =>
                                actionOptColumns('change', index, columnIndex, 'columnValue', val)
                              }
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
              <DeleteTwoTone
                twoToneColor="#F90000"
                className="ml20 fs18 h30"
                onClick={() => actionOpt('del', index)}
              />
            </div>
          )
          break

        default:
          dom = ''
          break
      }
      return dom
    })
    return actionDom
  }
  // 点击抽屉弹窗的保存按钮
  const onOK = async () => {
    //验证form表单中项
    const {
      nodeId,
      data: { busiData, nodeData },
    } = currentNode
    //路由节点的处理
    let result = {}

    const param = drawFormRef.current.getFieldValue()
    debugger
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
    }
    // 决策操作处理
    else if (NODE_TYPE.DECISION == nodeData.type) {
      //决策节点的处理 决策操作处理
      // 改为了action配置编号, 所以不需要判断了
      // let isNotEmpty = true
      // let isDataKeyEmpty = true
      // let errTitle = []
      // const actions = busiData.actions // 决策操作的action入参
      // console.log('actions决策操作---', actions)
      // actions.forEach((item, index) => {
      //   if (item.action == 'PUSH_ENGINE_LIST') {
      //     item.subjectJson.dataMap = item.dataMap // 维度的入参处理
      //     delete item.multi
      //   }
      //   // 除了关联id 和扩展维度 可以值为空  其他的必须值不为空
      //   for (let key in item.subjectJson) {
      //     if (!item.subjectJson[key] && key !== 'relationId' && !key.startsWith('extDataMap')) {
      //       isNotEmpty = false
      //     }
      //   }
      //   if (item.action == 'PUSH_VARIABLE') {
      //     const dataKeyCol = item.subjectJson.columns.filter((item) => {
      //       return item.columnName == 'data_key'
      //     })
      //     if (dataKeyCol[0] && !dataKeyCol[0].columnValue) {
      //       isDataKeyEmpty = false
      //       isNotEmpty = false
      //     }
      //     if (item.subjectJson.columns.length > 1) {
      //       //如果一个表下面列有多个，则至少要配置两列有值， 如果只有一列只需选个主键即可
      //       const tmpcolumn = item.subjectJson.columns.filter((colItem) => {
      //         return !!colItem.columnValue
      //       })
      //       if (tmpcolumn.length < 2) {
      //         errTitle.push(`表名:${item.subjectJson.tableName}，至少2列需有值`)
      //       }
      //     }
      //   }
      //   // 自动定性且录黑 提交参数处理
      //   if (item.action == 'OFFLINE_AUTO_WORKSHEET') {
      //     const subjectJson = {
      //       columns: item.subjectJson.columns.concat(
      //         item.subjectJson.blackColumns.filter(
      //           (column) => column.columnName != '' && column.columnValue
      //         )
      //       ),
      //     }
      //     const judgeType = item?.subjectJson?.judgeType
      //     console.log('subjectJson自动录黑', subjectJson, judgeType)
      //     // 往数组中添加对象
      //     const addObject = (obj) => {
      //       // 检查是否已存在相同对象
      //       const existingIndex = subjectJson?.columns.findIndex((item) => {
      //         // 对象的唯一属性相同
      //         return item.columnValue === obj.columnValue
      //       })
      //       // 如果找不到相同对象，则将新对象添加到数组中
      //       if (existingIndex === -1) {
      //         subjectJson?.columns.push(obj)
      //         console.log('对象已成功添加到数组中')
      //       } else {
      //         console.log('对象已存在，无需重复添加')
      //       }
      //     }
      //     if (judgeType === 'judgeB') {
      //       addObject({
      //         columnName: 'judgeType',
      //         columnValue: 'M',
      //         columnValueType: 'RAW',
      //       })
      //     } else if (judgeType === 'judgeA') {
      //       addObject({
      //         columnName: 'judgeType',
      //         columnValue: 'A',
      //         columnValueType: 'RAW',
      //       })
      //     }
      //     console.log('subjectJson决策子流提交', subjectJson)
      //     subjectJson.columns = subjectJson.columns.filter(
      //       (column) =>
      //         column && column.columnName !== undefined && column.columnValue !== undefined
      //     )
      //     console.log('subjectJson修改后', subjectJson)
      //     item.subjectJson = subjectJson
      //   } // 自动录黑结束
      //   if (item.action == 'MERCHANT_DISPOSAL') {
      //     item.subjectJson.columns.forEach((item) => {
      //       if (!item.columnValue) {
      //         isNotEmpty = false
      //       }
      //     })
      //   }
      // })
      // if (!isNotEmpty) {
      //   warning({
      //     title: `决策操作项参数错误`,
      //     content: (
      //       <>
      //         <div>决策操作项不可为空</div>
      //         {isDataKeyEmpty == false && <div>推送实时变量data_key不可为空</div>}
      //         {errTitle.legnth > 0 && <div className="wsbs">{errTitle.join('\n\r')}</div>}
      //         <div>请检查决策配置</div>
      //       </>
      //     ),
      //   })
      //   return
      // }
      // if (errTitle.length > 0) {
      //   //推送实时变量时至少需要2列有值
      //   Modal.warning({
      //     title: '缺少列数据',
      //     width: '500px',
      //     content: <span className="wsbs">{errTitle.join('\n\r')}</span>,
      //   })
      //   return
      // }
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
      const { desc, result, riskLevel, codes, pushActionCodes } = param
      const actions = busiData.actions

      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.DECISION}_${Date.now()}`,
        desc,
        result,
        riskLevel,
        codes,
        actions,
        pushActionCodes,
      })
    }
    onCloseForOK()
  }

  const handleActionSearch = debounce(async (value) => {
    if (!value) setActionsList([])
    const { code, body } = await getFuzzyActions(value)
    setActionsList(body.map(({ name, code }) => ({ label: code + ' - ' + name, value: code })))
  }, 500)
  // 进入页面获取枚举值
  useAsyncEffect(async () => {
    const { body } = await getAllBwListNos()
    const { body: allExtDimensions } = await getExtDimensions()
    const { body: allAutoWork } = await getOfflineAutoWorksheetActionFields()
    const { body: blackTypeList } = await getOfflineBlackTypes()
    setState({
      bwList: body.map((value) => ({
        label: value,
        value,
      })),
      dimensionList: allExtDimensions,
      autoRequiredList: allAutoWork?.autoRequired, // 自动定性必填枚举值
      autoNotRequiredList: allAutoWork?.autoNotRequired, // 自动定性可选枚举值
      generateRequiredList: allAutoWork?.generateRequired, // 生成工单必填枚举值
      generateNotRequiredList: allAutoWork?.generateNotRequired, //生成工单可选枚举值
      blackTypeList, // 录黑类型下拉框
    })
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
          pushActionCodes: details?.pushActionCodes || undefined,
        }}>
        <Card title="基础信息">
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
            {/* 增加CP点和选择器信息 2022-12-12*/}
            {type == 'edit' && (
              <>
                <Col span={24}>
                  <ProFormSelect
                    name="epNos"
                    showSearch
                    valueEnum={eventPointWrite?.selectMap}
                    label="接入点"
                    disabled={type == 'edit' ? true : false}
                    placeholder="请输入接入点"
                    rules={[{ required: true, message: '请输入接入点' }]}
                  />
                </Col>
                <Col span={24}>
                  <ProFormText
                    label="选择器编号"
                    // showSearch
                    // valueEnum={selectorMap}
                    name="selectorNo"
                    disabled={true}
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
                onChange={decisionChange}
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
              className="mih500 graphBorder w100b"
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
      {/* 决策节点详情编辑弹窗 */}
      <Drawer
        title={<b>决策节点详情</b>}
        width={'50%'}
        destroyOnClose={true}
        onClose={onClose}
        open={deciVisible}>
        <Form
          ref={drawFormRef}
          onFinish={onOK}
          {...customLayout}
          initialValues={{
            ...currentNode.data.busiData,
            pushActionCodes: currentNode.data.busiData?.pushActionCodes || undefined,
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
            {decisionTable && decisionTable?.length > 0 ? (
              <Form.Item
                label="决策结果:"
                name="result"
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
                label="决策结果:"
                name="result"
                rules={[{ required: true, message: '请选择决策结果' }]}>
                <span style={{ color: 'red' }}>
                  {' '}
                  {noDecisionTips || '该接入点下未配置决策分，请先去决策分管理配置。'}
                </span>
              </Form.Item>
            )}
            {/* <Form.Item
              name="result"
              label="决策结果"
              rules={[{ required: true, message: '请输入决策结果' }]}>

              <Radio.Group options={ resultCode}></Radio.Group>
            </Form.Item> */}
          </Col>
          <Col span={24}>
            {decisionTable && decisionTable?.length > 0 ? (
              <Form.Item
                name="riskLevel"
                label="决策分"
                rules={[{ required: true, message: '请输入决策分' }]}>
                <Input
                  placeholder="请输入决策分"
                  addonAfter={
                    <Popover content={riskLevelContent} title="分值说明">
                      <ExclamationCircleOutlined className="ml10" />
                    </Popover>
                  }
                />
              </Form.Item>
            ) : (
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
            )}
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
          {platform == platformEnum.NSE && isCanOption(roles, ['B00000252']) && (
            <>
              {/* <Col span={24}>
                <Form.Item
                  label="决策操作"
                  // labelCol={{ span: 4 }} wrapperCol={{ span: 15 }}
                >
                  <Space>
                    <Form.Item name="action" style={{ marginBottom: '0px', width: '250px' }}>
                      <Select
                        placeholder="请选择决策操作"
                        options={actionsList}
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

              <Col span={24}>
                <Form.Item
                  label="Action配置编号:"
                  name="pushActionCodes"
                  rules={[{ required: true, message: '请选择' }]}>
                  <Select
                    placeholder="请输入关键字搜索"
                    showSearch
                    style={{ width: '100%' }}
                    onSearch={handleActionSearch}
                    allowClear
                    options={actionsList}
                    filterOption={(input, option) =>
                      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    mode="multiple"></Select>
                </Form.Item>
              </Col>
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
