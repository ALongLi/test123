/* eslint-disable no-prototype-builtins */
/**
 * 决策子流详情--决策节点详情弹窗
 *
 *
 */
import { ExclamationCircleOutlined } from '@ant-design/icons'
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
  // DatePicker,
  Select,
  Space,
  TreeSelect,
} from 'antd'
import { useEffect, useRef, useState } from 'react'
const { Option } = Select
const { TextArea } = Input
const { warning } = Modal
// import ProTable, { EditableProTable } from '@ant-design/pro-table'
import { connect } from 'react-redux'

import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import { hideLoading, showLoading } from '@/components/SpinLoading'
import {
  getAllBwListNos,
  getDimensionsByNo,
  getExtDimensions,
  getFuzzyActions,
  getOfflineAutoWorksheetActionFields,
  getOfflineBlackTypes,
} from '@/services/common'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import { deciTreeSave, getEnableFlowList, getEpNoByFlowNo, getSelectorList } from '@/services/flow'
import { getAttrFeatureV2 } from '@/services/graph/andOrNew'
import { getDetailByEpNo } from '@/services/strategy-manage/rule-speed'
import { platform, platformEnum } from '@/utils'
import { checkQualified } from '@/utils/common'
import { compareNodeData, updateBusiData } from '@/utils/flow'
import { isCanOption } from '@/utils/member'
import * as metric from '@/utils/metric'
import { layout2, NODE_NAME_TYPE, RESULTCODE_TYPE } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import ProTable from '@ant-design/pro-table'
import { useAsyncEffect, useSetState } from 'ahooks'
import { cloneDeep, debounce } from 'lodash-es'
import './index.scss'
import { replaceAndOrSubmit } from '@/views/StrategyManage/RuleSpeed/Details'
import { findDecisionCodeByScore } from '@/utils/riskLevel'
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
  const andOrRef = useRef()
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
  const [attrFeature, setAttrFeature] = useState({})
  const decisionChange = async (value) => {
    console.log('value--', value)
    const { body = [] } = await getEpNoByFlowNo({ flowNo: value })
    console.log('bodyCP点--', body)

    setSelectNos(body[0])
    const attrFeature = await getAttrFeatureV2({ masterDecisionFlowNo: value })
    setAttrFeature(attrFeature)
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

      if (['edit', 'copy'].includes(type)) {
        const attrFeature = await getAttrFeatureV2({
          masterDecisionFlowNo: details.masterDecisionFlowNo,
        })
        setAttrFeature(attrFeature)
      }
    })()

    // setTimeout(()=>{
    //   initFlow()
    // },0)
  }, [])
  useEffect(() => {
    const initFlow = () => {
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
            return data.busiData.desc
              ? data.busiData.desc + '(' + data.busiData.riskLevel + ')'
              : '决策'
          } else if (NODE_TYPE.ROUTE == data.nodeData.type) {
            return data.busiData.desc || '路由'
          } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
            return data.busiData.desc || 'default'
          }
        },
      })
      setFlow(flow)
      updateBusiData(flow, nodeDetail)
    }
    requestAnimationFrame(() => {
      initFlow()
    })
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
    showLoading()
    const begin = new Date().getTime()
    let newActions = []
    //先检查下画布中数据是否合法
    let flowData = flowChart.getGraphData()
    let flowDataMap = {}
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
    //重新再取下节点数据
    flowData = flowChart.getGraphData()
    flowData.nodes.forEach((item) => {
      flowDataMap[item.id] = item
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
          content: <div className="whitespace-break-spaces">{errTitle.join('\n\r')}</div>,
        })
        hideLoading()

        return
      }
    }
    // 决策子流保存配置信息
    let flowParam = {
      startNode: {},
      routeNodes: [],
      defaultNodes: [],
      decisionNodes: [], // 弹窗中保存的信息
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
          //决策节点 决策操作处理
          //actions要重新处理下，序列化后给后端
          newActions = []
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
      // const sourceData = flowChart.getNodeData(source.cell)
      // const targetData = flowChart.getNodeData(target.cell)
      flowParam['flowEdges'].push({
        desc: id,
        instruct: data.level || '',
        name: id,
        // source: source.cell == 'start' ? NODE_TYPE.START : sourceData.busiData.name, //source如果是开始节点的话，因为没有busiData,直接写死start
        // target: targetData.busiData.name,
        source:
          source.cell == 'start' ? NODE_TYPE.START : flowDataMap[source.cell].data.busiData.name, //source如果是开始节点的话，因为没有busiData,直接写死start
        target: flowDataMap[target.cell].data.busiData.name,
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
      // 决策子流详情 决策信息编辑保存
      let result = await deciTreeSave(param)
      const end = new Date().getTime()
      //保存时增加耗时监控
      metric.add({ type: 'SAVE', pageName: location.pathname }, end - begin)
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
    setVisible(false)
    setDeciVisible(false)
  }
  const onClose = async () => {
    //data当前取到的值，originalData节点上次保存的值
    const begin = new Date().getTime()
    let data = {},
      originalData = cloneDeep(currentNode)
    const param = drawFormRef.current.getFieldValue()
    const nodeDataType = currentNode.data.nodeData.type
    if (NODE_TYPE.ROUTE == nodeDataType) {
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
    const end = new Date().getTime()
    //增加一个耗时监控
    metric.add({ type: 'INP', pageName: location.pathname }, end - begin)
    setVisible(false)
    setDeciVisible(false)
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
    //保存前先检查下参数
    if ([NODE_TYPE.ROUTE_DEFAULT, NODE_TYPE.ROUTE].includes(nodeData.type)) {
      result = await andOrRef.current.getData()
      if (result.code == '-1') {
        warning({
          title: `条件表达式验证错误`,
          content: <div className="whitespace-break-spaces">{result.message.join('\n\r')}</div>,
        })
        return
      }
    }
    // 决策操作处理
    else if (NODE_TYPE.DECISION == nodeData.type) {
      //决策节点的处理 决策操作处理
      // 改为了action配置编号, 所以不需要判断了
    }
    // "{\"listNo\":\"huatest123\",\"dataMap.customer_account\":\"$risk_message\",\"ttl\":\"2d\",\"listHitDetail\":\"4\"}"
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
    } else if (NODE_TYPE.DECISION == nodeData.type) {
      //决策节点的处理
      const { desc, result, riskLevel, codes, pushActionCodes } = param
      const actions = busiData.actions

      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.DECISION}_${Date.now()}`,
        // desc: desc + '(' + riskLevel + ')',
        desc,
        result,
        riskLevel,
        codes,
        actions,
        pushActionCodes,
      })
      onCloseForOK()
    }
  }

  const handleActionSearch = debounce(async (value) => {
    // if (!value) setActionsList([])
    const { code, body } = await getFuzzyActions(undefined, 'decision_tree')
    setActionsList(body.map(({ name, code }) => ({ label: code + ' - ' + name, value: code })))
  }, 500)

  useAsyncEffect(async () => {
    // 量少,不用模糊搜索了,直接全量
    await handleActionSearch('')
  }, [])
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
                // 策略反应改了，更新时间无效，后端不支持更改这个字段，前端禁用了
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
              masterFlowNo={formRef.current?.getFieldValue('masterDecisionFlowNo')}
              highlightID={[]}
              andOrRef={andOrRef}
              attrFeature={attrFeature}
            />
          </Col>
          <div className="justify-end mt10 flex">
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
        destroyOnHidden={true}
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
            {decisionTable && decisionTable?.length > 0 ? (
              <Form.Item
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
            {decisionTable && decisionTable?.length > 0 ? (
              <Form.Item
                label="决策结果:"
                name="result"
                rules={[{ required: true, message: '请选择决策结果' }]}>
                <Radio.Group disabled className={'decisionRadio'}>
                  {decisionTable?.map((v) => (
                    <Radio value={v.code} key={v.code + v.name}>
                      {v.name}
                    </Radio>
                  ))}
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
            <Form.Item name="codes" label="决策码">
              <TreeSelect
                showSearch
                treeNodeFilterProp="title"
                allowClear
                styles={{
                  popup: {
                    root: {
                      maxHeight: 400,
                      overflow: 'auto',
                    },
                  },
                }}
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
                    filterOption={(input, option) =>
                      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    mode="multiple"></Select>
                </Form.Item>
              </Col>
            </>
          )}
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
