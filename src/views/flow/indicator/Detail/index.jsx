import ProForm, { ProFormSelect, ProFormText } from '@ant-design/pro-form'
import ProTable from '@ant-design/pro-table'
import {
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Input,
  message,
  Modal,
  Popover,
  Row,
  Select,
  Space,
  TreeSelect,
} from 'antd'
import { useRef, useState } from 'react'

const { Option } = Select

const { warning } = Modal

import { connect } from 'react-redux'

import { identiRuleV2Save, identiSave, masterFlowIndicator, parseRuleTree, testRuleTree } from '@/services/flow'
import { checkQualified } from '@/utils/common'

import { findItem, renderTreeNode } from '@/components/AndOrBus/components/Cascade'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import { AssignmentContent } from '@/components/TipsDesc/flow'
import { detail, getList } from '@/services/decision-table'
import { batchCheck, getAttrFeature, getOperators } from '@/services/graph'
import { layout, NODE_NAME_TYPE } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
//import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import FlowChart from '@/components/FlowChart'
import { treePrefixEnum } from '@/config/common'
import * as clogging from '@/utils/clogging'
import { compareNodeData, updateBusiData } from '@/utils/flow'
import { useAsyncEffect } from 'ahooks'
import { trim, cloneDeep } from 'lodash-es'
import './index.scss'
import RuleConfig from './RuleConfig'
import { IndicatorRuleTest } from '@/components/ScriptTest'
import graphData2domData, { formatBackDomData, formatDomData } from './transform'
import { replaceAndOrSubmit } from '@/views/StrategyManage/RuleSpeed/Details'

Array.prototype.myForEach = async function (callback, thisArg) {
  for (let i = 0; i < this.length; i++) {
    await callback.call(thisArg, this[i], i, this)
  }
}

const maxDepth = function (root) {
  if (!root) {
    return 0
  }
  let maxChildDepth = 0
  const children = root.ruleNode
  for (const child of children) {
    const childDepth = maxDepth(child)
    maxChildDepth = Math.max(maxChildDepth, childDepth)
  }
  return maxChildDepth + 1
}

function Detail(props) {
  const { details, goto, nodeDetail, query } = props

  const { type, nodeCode, indicatorRuleNo, ruleNo } = props.query
  const ruleVersion = props.query.ruleVersion || details.treeVersion //url上带了ruleversion则取之，没有的话用details中的，觪决从主流进来没有version
  const [form] = Form.useForm()
  const formRef = useRef()
  const drawFormRef = useRef()
  const andOrRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [graphVersion, seGraphVersion] = useState(() => nodeDetail?.graphVersion || 2) //路由节点显示的状态标识
  const [assignVisible, setAssignVisible] = useState(false) //指标节点显示的状态标识
  const [indicator, setIndicator] = useState([]) //每个流下面的决策指标
  const [decisionTableList, setDecisionTableList] = useState([]) //每个流下面的决策表
  const [attrList, setAttrList] = useState([]) //每个流下面的决策指标
  const [attrResult, setAttrResult] = useState({}) //每个流下面的决策指标
  const [decisionName, setDecisionName] = useState([])
  const [indicatorTestVisible, setIndicatorTestVisible] = useState(false)
  const getIndicatorRuleConfig = () => formRef.current?.getFieldsValue?.() || form.getFieldsValue()

  /** 旧版画布转 ruleNode，逻辑与配置信息里「转换新版」一致 */
  const buildRuleNodeFromFlowChart = () => {
    const flowData = flowChart?.getGraphData?.()
    if (!flowData?.nodes?.length) {
      throw new Error('请先配置指标规则')
    }
    const { nodes, edges } = flowData
    const ruleNodes = []
    const utils = {
      assignList: [],
      level: 0,
    }
    const targetEdges = edges
      .filter((edge) => edge.source.cell === 'start')
      .sort((a, b) => a.data.level - (b.data.level || 999))
    graphData2domData(targetEdges, ruleNodes, nodes, edges, utils)
    const level = maxDepth({
      value: 'root',
      ruleNode: ruleNodes,
    })
    if (level > 4) {
      throw new Error('3层以上不支持测试，需手动改成3层及以下')
    }
    return ruleNodes
  }

  const buildRuleTreeRequestBase = () => {
    const ruleConfig = getIndicatorRuleConfig()
    let sourceRuleNode = ruleConfig.ruleNode
    if (graphVersion === 1) {
      // 旧版保存走 flowGraphJson，测试接口需要 ruleNode，测试时从画布实时转换
      sourceRuleNode = buildRuleNodeFromFlowChart()
    } else if (!sourceRuleNode?.length) {
      throw new Error('请先配置指标规则')
    }
    const clonedRuleNode = cloneDeep(sourceRuleNode)
    const { rootNode } = formatDomData(clonedRuleNode)
    return {
      masterDecisionFlowNo: details.masterDecisionFlowNo,
      ruleNode: rootNode,
      displayRuleNode: sourceRuleNode,
    }
  }

  const buildTraceLogFromFlowResult = (flowResult) => {
    if (!flowResult) {
      return null
    }
    const nodeResults = flowResult.nodeResults || {}
    const hilightNodes = new Set()
    Object.entries(nodeResults).forEach(([key, item]) => {
      if (key) {
        hilightNodes.add(key)
      }
      if (item?.nodeId) {
        hilightNodes.add(item.nodeId)
      }
      const conditionResults = item?.conditionResult?.conditionResults
      if (conditionResults) {
        Object.keys(conditionResults).forEach((id) => hilightNodes.add(id))
      }
    })
    return {
      ...flowResult,
      hilightNodes: Array.from(hilightNodes),
    }
  }

  const handleParseIndicatorRuleParams = async () => {
    try {
      const { body, code, message: msg } = await parseRuleTree(buildRuleTreeRequestBase())
      if (code !== '0') {
        message.warning(msg || '解析规则参数失败')
        return []
      }
      return body?.paramDtoList || []
    } catch (error) {
      message.warning(error?.message || '解析规则参数失败')
      return []
    }
  }

  const buildIndicatorRuleTestParam = (dataSource) => {
    const { masterDecisionFlowNo, ruleNode } = buildRuleTreeRequestBase()
    return {
      masterDecisionFlowNo,
      ruleNode,
      paramGroupList: dataSource.map(({ testPlatform, inputParams }) => ({
        testPlatform,
        paramDtoList: inputParams.map(({ paramName, value, dataType }) => ({
          paramName,
          ...(dataType ? { dataType } : {}),
          value,
        })),
      })),
    }
  }

  const handleIndicatorRuleTest = async (dataSource) => {
    const ruleConfig = getIndicatorRuleConfig()
    try {
      const { displayRuleNode } = buildRuleTreeRequestBase()
      const { body, code, message: msg } = await testRuleTree(buildIndicatorRuleTestParam(dataSource))
      if (code !== '0') {
        Modal.error({
          width: '50%',
          title: '测试失败',
          content: <pre className="code">{msg}</pre>,
          zIndex: 1100,
        })
        return dataSource
      }
      return dataSource.map((item, index) => ({
        ...item,
        result: body[index]?.resultVal ?? '',
        traceLog: buildTraceLogFromFlowResult(body[index]?.flowResult),
        ruleConfig: {
          ...ruleConfig,
          ruleNode: displayRuleNode,
        },
      }))
    } catch (error) {
      Modal.error({
        width: '50%',
        title: '测试失败',
        content: <pre className="code">{error?.message || '测试失败'}</pre>,
        zIndex: 1100,
      })
      return dataSource
    }
  }
  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '', assignList: [] } },
  })
  const [operResult, setOperResult] = useState([])

  useAsyncEffect(async () => {
    const operResult = await getOperators()

    setOperResult(operResult)
  }, [])
  useAsyncEffect(async () => {
    let indicatorList = []
    const result = await masterFlowIndicator({ flowNo: details.masterDecisionFlowNo })
    if (result.code == '0') {
      result.body.forEach((item) => {
        indicatorList.push({
          label: `${item.name}(${item.desc}) - ${item.dataType}`,
          value: item.name,
        })
      })
      setIndicator(indicatorList)
    }
    const attrResult = await getAttrFeature({
      masterDecisionFlowNo: details.masterDecisionFlowNo,
    })
    // const decisionTableRes = await getList({ pageNo: 1, pageSize: 50 })
    // if (decisionTableRes.code == '0') {
    //   const list = decisionTableRes.body?.data?.map((item) => ({
    //     label: `${item.decisionName}(${item.desc})`,
    //     value: item.decisionName,
    //   }))
    //   setDecisionTableList(list)
    // }
    setAttrList(attrResult.list)
    setAttrResult(attrResult)
    let graphData = {},
      deciList = [],
      decisionIndicator = {}
    details.decisionIndicatorNodes?.forEach((item) => {
      const { name, desc } = item
      deciList.push({ key: name, label: `${desc}(${name})`, value: name })
      if (name == nodeCode) {
        decisionIndicator = item
      }
    })
    setDecisionName(deciList)
    if (['edit', 'copy'].includes(type)) {
      if (graphVersion == 1) {
        // 旧版本图数据不动
        const rule =
          decisionIndicator?.decisionIndicatorRules.filter((item) => {
            return item.indicatorRuleNo == indicatorRuleNo
          })[0] || {}
        graphData = rule.flowGraphJson
        graphData = graphData && JSON.parse(graphData)
        // const { nodes, edges } = graphData

        // 初始节点为开始节点
        // const ruleNodes = [],
        //   assignList = []
        // let targetEdges = edges
        //   .filter((edge) => edge.source.cell === 'start')
        //   .sort((a, b) => a.data.level - b.data.level)

        // graphData2domData(targetEdges, ruleNodes, nodes, edges, assignList)

        // const list = []
        // // 获取所有的赋值节点，请求决策表数据详情回显
        // await assignList.flat().myForEach(async (item) => {
        //   const { rightType, rightValue } = item
        //   if (rightType == 'decision_table') {
        //     const valObj = JSON.parse(rightValue)
        //     const { tableNo, tableDesc } = valObj
        //     const { body } = await detail({
        //       // decisionName: val,
        //       decisionName: tableNo,
        //       version: '',
        //     })
        //     const { fields } = body
        //     valObj.fields = fields.map((item) => ({
        //       ...item,
        //       value: item.name,
        //       label: item.desc ? `${item.name}(${item.desc}) - ${item.dataType}` : item.name,
        //     }))
        //     item.rightValue = valObj
        //     list.filter((item) => item.value == tableNo).length == 0
        //       ? list.push({ value: tableNo, label: `${tableNo}(${tableDesc || ''})` })
        //       : null
        //   }
        // })
        // setDecisionTableList(list)
        formRef.current.setFieldsValue({
          indicatorRuleNo: type == 'copy' ? rule.indicatorRuleNo + '_copy' : rule.indicatorRuleNo,
          indicatorRuleDesc: rule.indicatorRuleDesc,
          decisionName: type == 'edit' ? nodeCode : '',
          // ruleNode: ruleNodes,
        })
      } else {
        // 新版本dom结构数据
        const { flowName, ruleNode, treeNo } = nodeDetail

        const formatRuleNode = formatBackDomData(ruleNode || [])
        formRef.current.setFieldsValue({
          indicatorRuleNo: type == 'copy' ? treeNo + '_copy' : treeNo,
          indicatorRuleDesc: flowName,
          decisionName: type == 'edit' ? nodeCode : '',
          ruleNode: formatRuleNode,
          // ruleNode: JSON.parse(str).ruleNode,
        })
      }
    }
    const flow = new FlowChart({
      containerId: 'flow-strategy',
      type: FLOW_TYPE.DECISION_METRICS,
      graphData: graphData,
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
        } else if (NODE_TYPE.ASSIGN == data.nodeData.type) {
          return data.busiData.desc || '赋值'
        }
      },
    })
    setFlow(flow)
    updateBusiData(flow, nodeDetail)
  }, [])

  //添加识别树
  const assignOpt = (type, rowIndex, leftVal, rightVal, changeType) => {
    const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    let isEqualBegin = false
    const {
      data: {
        busiData: { assignList },
      },
    } = tmpCurrent
    switch (type) {
      case 'add':
        assignList.push({
          id: new Date().getTime(),
          leftValue: '',
          rightValue: '',
          rightType: 'script',
          isEqualBegin: false,
        })
        break
      case 'del':
        if (assignList.length == 1) {
          warning({
            title: `不可删除`,
            content: <div className="whitespace-break-spaces">{`赋值条件至少有一项`}</div>,
          })
          return
        }
        assignList.splice(rowIndex, 1)
        break
      case 'rightType':
        assignList[rowIndex].rightType = leftVal
        if (leftVal == 'script') {
          assignList[rowIndex].rightValue = ''
        } else {
          assignList[rowIndex].rightValue = {}
        }
        break
      case 'change':
        //判断右值是否等于开头，更新标识
        if (/^=/.test(rightVal)) {
          isEqualBegin = true
        } else {
          isEqualBegin = false
        }
        if (changeType == 'left') assignList[rowIndex].leftValue = leftVal.value
        if (changeType == 'right') {
          assignList[rowIndex].rightValue = rightVal
          assignList[rowIndex].isEqualBegin = isEqualBegin
        }
        break
    }
    setCurrentNode(tmpCurrent)
  }
  //决策表选择更改
  const changeTable = async (val, rowIndex) => {
    // val.value
    // val.label
    const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    const {
      data: {
        busiData: { assignList },
      },
    } = tmpCurrent
    const { body } = await detail({
      // decisionName: val,
      decisionName: val.value,
      version: '',
    })
    const { params, fields } = body
    assignList[rowIndex].rightValue = {
      ...assignList[rowIndex].rightValue,
      tableNo: val.value,
      tableDesc: val.label,
      // tableNo:val,
      // tableDesc:val,
      inputs: params.map((item) => ({
        ...item,
        keyCode: item.name,
        keyCodeDesc: item.desc ? `${item.name}(${item.desc})` : item.name,
        valueCode: '',
        valueType: '',
        valueDataType: '',
      })),
      fields: fields.map((item) => ({
        ...item,
        value: item.name,
        label: item.desc ? `${item.name}(${item.desc}) - ${item.dataType}` : item.name,
      })),
      output: '',
    }
    setCurrentNode(tmpCurrent)
  }
  const changeTableOutput = (val, rowIndex) => {
    const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    const {
      data: {
        busiData: { assignList },
      },
    } = tmpCurrent
    assignList[rowIndex].rightValue = {
      ...assignList[rowIndex].rightValue,
      output: val,
    }
    console.log({ tmpCurrent })
    setCurrentNode(tmpCurrent)
  }
  const handleSearch = async (value) => {
    if (value) {
      const decisionTableRes = await getList({ pageNo: 1, pageSize: 50, decisionName: value })
      if (decisionTableRes.code == '0') {
        const list = decisionTableRes.body?.data?.map((item) => ({
          label: `${item.decisionName}(${item.desc})`,
          value: item.decisionName,
        }))
        setDecisionTableList(list)
      }
    } else {
      setDecisionTableList([])
    }
  }
  const nodeDbClick = async (nodeId, data, flow) => {
    //去掉高亮
    flow.unHighlight()
    let paramdata = {}
    switch (data.nodeData.type) {
      case NODE_TYPE.ASSIGN:
        paramdata = Object.assign({}, data)
        if (data.busiData.expression) {
          //expression是传给服务端用的数据格式，assignList是页面中UI层用的数据格式
          const assignList = JSON.parse(data.busiData.expression).assignmentStatements
          const list = []
          await assignList.myForEach(async (item) => {
            const { rightType, rightValue } = item
            if (rightType == 'decision_table') {
              const valObj = JSON.parse(rightValue)
              const { tableNo, tableDesc } = valObj
              const { body } = await detail({
                // decisionName: val,
                decisionName: tableNo,
                version: '',
              })
              const { fields } = body
              valObj.fields = fields.map((item) => ({
                ...item,
                value: item.name,
                label: item.desc ? `${item.name}(${item.desc}) - ${item.dataType}` : item.name,
              }))
              item.rightValue = valObj
              list.filter((item) => item.value == tableNo).length == 0
                ? list.push({ value: tableNo, label: `${tableNo}(${tableDesc || ''})` })
                : null
            }
          })
          paramdata.busiData.assignList = assignList
          setDecisionTableList(list)

          // TODO 决策表赋值 rightValue转为对象
        } else if (!data.busiData.assignList) {
          //如果是一个空的识别树节点时，默认给一个空数组
          paramdata.busiData.assignList = []
          // paramdata.busiData.assignList = [
          //   { id: new Date().getTime(), leftValue: '', rightValue: '', rightType: 'script' },
          // ]
        }
        setCurrentNode({ nodeId, data: { ...paramdata } })
        setAssignVisible(true)
        break
      case NODE_TYPE.ROUTE:
        setCurrentNode({ nodeId, data })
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
    let newDetail = JSON.parse(JSON.stringify(details))

    //temporaryTag如果是暂存则传true，默认是false
    newDetail.temporaryTag = values.temporaryTag == undefined ? false : values.temporaryTag
    // details.graphVersion = 1
    if (graphVersion == 1) {
      newDetail.graphVersion = 1
      // 老版本的规则。图数据
      let flowData = flowChart.getGraphData()
      flowData.nodes.forEach((item, index) => {
        const name = item.data.busiData.name
        const type = item.data.nodeData.type
        if (NODE_TYPE.ROUTE_DEFAULT == type) {
          //default节点因不能点击，给它赋予一些默认值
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
            content: <div className="whitespace-break-spaces">{errTitle.join('\n\r')}</div>,
          })
          return
        }
      }
      flowData = flowChart.getGraphData()

      console.log('flowData', flowData)
      let flowParam = {
        startNode: {},
        routeNodes: [],
        defaultNodes: [],
        assignmentNodes: [],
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
          case NODE_TYPE.ASSIGN:
            flowParam['assignmentNodes'].push({ ...busiData })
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
        indicatorRuleNo: values.indicatorRuleNo,
        indicatorRuleDesc: values.indicatorRuleDesc,
        ...flowParam,
        flowGraphJson: JSON.stringify(flowData),
      }
      let nodeIndex
      for (let i = 0; i < newDetail.decisionIndicatorNodes.length; i++) {
        if (newDetail.decisionIndicatorNodes[i].name == values.decisionName) {
          nodeIndex = i
          break
        }
      }
      if (nodeIndex == undefined) {
        warning({
          title: `验证失败`,
          content: <>找不到指标规则所属识别节点，请检查识别树是否正确</>,
        })
        return
      }
      if (type == 'edit') {
        let ruleIndex = undefined
        newDetail.decisionIndicatorNodes[nodeIndex].decisionIndicatorRules.forEach(
          (item, index) => {
            if (item.indicatorRuleNo == indicatorRuleNo) {
              ruleIndex = index
            }
          }
        )
        newDetail.decisionIndicatorNodes[nodeIndex].decisionIndicatorRules[ruleIndex] = param
      } else {
        newDetail.decisionIndicatorNodes[nodeIndex].decisionIndicatorRules.push(param)
      }
      try {
        // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
        let result = await identiSave(newDetail)
        warning({
          title: `保存指标规则`,
          width: result.code == '0' ? 600 : 1000,
          content: (
            <>
              {result.code == '0' ? (
                '操作成功'
              ) : (
                <>
                  <p
                    dangerouslySetInnerHTML={{
                      __html: result.message.replace(/\n/g, '<br/>').replace(/\s/g, '&nbsp;'),
                    }}></p>
                </>
              )}
            </>
          ),
          afterClose: () => {
            if (result.code == '0') {
              goto(
                `/flow/recognition/details?ruleNo=${newDetail.treeNo}&ruleVersion=${result.body}&type=edit`
              )
            }
          },
        })
        // Loading.hide()
      } catch (e) {
        clogging.custom({
          type: 'error',
          title: '保存指标规则失败',
          message: e.message,
        })
        //Loading.hide()
      }
    } else {
      // 新版本的规则。dom结构数据
      const { rootNode: ruleNode, exprList } = formatDomData(values.ruleNode)

      newDetail = {
        ...values,
        treeVersion: query.ruleVersion,
        ruleNode,
        indicatorNodeCode: values.decisionName,
        graphVersion: 2,
      }
      if (exprList.length > 0) {
        // 默认规则没条件，不调条件校验接口
        const { body, code } = await batchCheck({ exprList })
        if (code == -1) {
          warning({
            title: `校验指标规则条件`,
            content: <>{body}</>,
          })

          return
        }
      }

      // return
      try {
        // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
        let result = await identiRuleV2Save(newDetail)
        warning({
          title: `保存指标规则`,
          width: result.code == '0' ? 600 : 1000,
          content: (
            <>
              {result.code == '0' ? (
                '操作成功'
              ) : (
                <p
                  dangerouslySetInnerHTML={{
                    __html: result.message.replace(/\n/g, '<br/>').replace(/\s/g, '&nbsp;'),
                  }}></p>
              )}
            </>
          ),
          afterClose: () => {
            if (result.code == '0') {
              goto(
                `/flow/recognition/details?ruleNo=${newDetail.treeNo}&ruleVersion=${result.body}&type=edit`
              )
            }
          },
        })
        // Loading.hide()
      } catch (e) {
        clogging.custom({
          type: 'error',
          title: '保存指标规则失败',
          message: e.message,
        })
        //Loading.hide()
      }
    }
  }
  const onCloseForOK = async () => {
    setVisible(false)
    setAssignVisible(false)
  }
  const onClose = async () => {
    let data = {}
    const param = drawFormRef.current.getFieldValue()
    const nodeDataType = currentNode.data.nodeData.type
    let originalNodeData = {}
    if (NODE_TYPE.ROUTE == nodeDataType) {
      const result = await andOrRef.current.getData()
      data = {
        desc: param.desc,
        expressionJson: result.graphJSON,
      }
      originalNodeData = currentNode
      if (result.code == '-1') {
        Modal.confirm({
          title: '条件校验不通过',
          content: <span className="whitespace-break-spaces">{result.message.join('\r\n')}</span>,
          okText: '检查一遍',
          cancelText: '放弃修改',
          onCancel: () => {
            setVisible(false)
            setAssignVisible(false)
          },
        })
        return
      }
    } else if (NODE_TYPE.ASSIGN == nodeDataType) {
      /*赋值节点示例数据结构：
      {"assignmentStatements":[{"id":1669019254613,"leftValue":"uid","rightValue":"=aa","rightType":"script","isEqualBegin":true},
      {"id":1669019310511,"leftValue":"cid","rightValue":"=bb","rightType":"script","isEqualBegin":true}]}
      */

      data = {
        desc: param.desc,
        assignList: {
          assignmentStatements: currentNode.data.busiData?.assignList || [],
        },
      }
      originalNodeData = {
        nodeId: currentNode.nodeId,
        data: flowChart.getNodeData(currentNode.nodeId),
      }
    }
    if (compareNodeData(data, originalNodeData)) {
      Modal.confirm({
        title: '缓存提醒',
        content: '检测到节点内容有变化，是否先缓存',
        okText: '确认',
        cancelText: '取消',
        onOk: async () => {
          const isCheck = await onOKBeforeCheck()
          if (isCheck) {
            onOK()
            // setVisible(false)
            // setAssignVisible(false)
          }
        },
        onCancel: () => {
          setVisible(false)
          setAssignVisible(false)
        },
        // centered: true,
      })
      return
    }

    setVisible(false)
    setAssignVisible(false)
  }
  const onOKBeforeCheck = async () => {
    let isCheck = true
    const {
      nodeId,
      data: { nodeData },
    } = currentNode
    let result = {}
    if ([NODE_TYPE.ROUTE_DEFAULT, NODE_TYPE.ROUTE].includes(nodeData.type)) {
      //路由节点的处理
      result = await andOrRef.current.getData()
      if (result.code == '-1') {
        warning({
          title: `条件表达式验证错误`,
          content: <div className="whitespace-break-spaces">{result.message.join('\n\r')}</div>,
        })
        isCheck = false
      }
      return isCheck
    } else if (NODE_TYPE.ASSIGN == nodeData.type) {
      //决策流节点的处理
      if (currentNode.data.busiData.assignList.length == 0) {
        warning({
          title: `缺少赋值条件`,
          content: <span>赋值条件至少有一项</span>,
        })
        return false
      }
      currentNode.data.busiData.assignList.forEach((item) => {
        const { rightType, rightValue } = item
        if (rightType == 'decision_table') {
          if (!rightValue.inputs) {
            isCheck = false
            return
          }
          const paramsValue = rightValue.inputs.filter((item) => item.valueCode)
          // 决策表
          if (!rightValue.output || paramsValue.length != rightValue.inputs.length) {
            // 决策表没有输出参数，入参没全部填值
            isCheck = false
            return
          }
        } else {
          if (!item.leftValue || !item.rightType || !item.rightValue) {
            isCheck = false
            return
          }
        }
      })
      if (!isCheck) {
        warning({
          title: `赋值条件不可为空`,
          content: <span>请检查赋值条件</span>,
        })
        return false
      }
      return true
    }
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
      data: { nodeData },
    } = currentNode
    let result = {}
    const param = drawFormRef.current.getFieldValue()
    const isCheck = await onOKBeforeCheck()
    if (!isCheck) {
      //保存前先检查下各个参数
      return
    }

    if (NODE_TYPE.ROUTE_DEFAULT == nodeData.type) {
      //更新节点中数据
      result = await andOrRef.current.getData()
      handleUpdataNodeData({
        name: param.name ? param.name : `${NODE_NAME_TYPE.ROUTE_DEFAULT}_${Date.now()}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
        conditionExpression: result.graphJSON,
        nodeId,
      })
    } else if (NODE_TYPE.ROUTE == nodeData.type) {
      //更新节点中数据
      result = await andOrRef.current.getData()
      handleUpdataNodeData({
        name: param.name ? param.name : `${NODE_NAME_TYPE.ROUTE}_${Date.now()}`,
        desc: param.desc,
        expressionJson: result.graphJSON,
        conditionExpression: result.graphJSON,
        nodeId,
      })
    } else if (NODE_TYPE.ASSIGN == nodeData.type) {
      currentNode.data.busiData.assignList.forEach((item) => {
        const { rightType, rightValue } = item
        if (rightType == 'decision_table') {
          delete rightValue.fields
          item.rightValue = JSON.stringify(rightValue)
        }
      })
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.ASSIGN}_${Date.now()}`,
        desc: param.desc,
        expression: currentNode.data?.busiData?.assignList
          ? JSON.stringify({ assignmentStatements: currentNode.data.busiData.assignList })
          : '',
      })
      onCloseForOK()
    }
  }
  const handleSelectLeft = (v, rowIndex, rowData) => {
    // findItem
    const { dataType, ruleType } = findItem(v, attrList) || {}
    rowData.valueCode = v
    ;(rowData.valueType = ruleType), (rowData.valueDataType = dataType)
    console.log({ currentNode })
    const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    // let isEqualBegin = false
    // const {
    //   data: {
    //     busiData: { assignList },
    //   },
    // } = tmpCurrent
    setCurrentNode(tmpCurrent)

    // changeNodeData(id, { 'leftValue': v, "leftType": ruleType, 'operator': null, 'rightValue': "" });
    // this.setState({ operatorList: this.filterOperator(dataType), showRight: true });
  }
  const decisionTablecols = [
    {
      title: 'key',
      dataIndex: 'keyCodeDesc',
    },
    {
      title: 'value',
      dataIndex: 'valueCode',
      render: (value, record, rowIndex) => {
        const { valueType, valueCode } = record
        let val = ''
        if (valueCode) {
          if (valueCode.indexOf('-') > -1) {
            val = valueCode //前缀已在，就不用再重复拼前缀了
          } else {
            val = `${treePrefixEnum[valueType]}-${record.valueCode}` //返显时要补上前缀，因为下拉框里是有前缀的
          }
        }

        return (
          <div className="table-select">
            <TreeSelect
              placeholder="请选择(特征、属性、指标)"
              onChange={(val) => handleSelectLeft(val, rowIndex, record)}
              value={val}
              showSearch
              style={{ width: '100%', marginBottom: 0 }}
              styles={{
                popup: {
                  root: {
                    maxHeight: 600,
                    overflow: 'auto',
                  },
                },
              }}
              allowClear
              treeDefaultExpandAll>
              {renderTreeNode(attrList)}
            </TreeSelect>
          </div>
        )
      },
    },
  ]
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
          // ruleNode: JSON.parse(
          //   '[{"name":"规则1","id":"node_68E35157","type":"assignment","expressionJson":{"conditions":[{"alias":"条件A","conditions":[{"id":"node_AED67797","leftVal":"feature-lx1","leftType":"FEATURE","valueDataType":"long","operator":"eq","rightValue":"8"}]}],"logical":"or"},"collapsed":false,"logical":"or"},{"name":"默认执行规则","id":"node_071FA86B","type":"assignment","collapsed":false}]'
          // ),
        }}>
        <Card title="基础信息(指标规则)">
          <Row>
            <Col span={24}>
              <ProFormText name="treeNo" label="所属识别子流" disabled={true} />
            </Col>
            <Col span={24}>
              <ProFormSelect
                label="所属决策指标节点"
                showSearch
                options={decisionName}
                disabled={type == 'edit' ? true : false}
                name="decisionName"
                rules={[{ required: true, message: '不能为空' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="indicatorRuleNo"
                fieldProps={{
                  isreplace: 'true',
                }}
                label="指标规则名称"
                disabled={type == 'edit' ? true : false}
                placeholder="请输入指标规则名称"
                rules={[
                  { required: true, message: '请输入指标规则名称' },
                  { validator: checkQualified },
                ]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="indicatorRuleDesc"
                label="指标规则描述"
                placeholder="请输入指标规则描述"
                rules={[{ required: true, message: '请输入指标规则描述' }]}
              />
            </Col>

            {/* <Col span={24}>
              <ProForm.Item
                name="formtree"
                label="指标规则描述"
                placeholder="请输入指标规则描述"
                rules={[{ required: true, message: '请输入指标规则描述' }]}>
                <ProFormTree></ProFormTree>
              </ProForm.Item>
            </Col> */}
          </Row>
        </Card>
        <Card
          title="配置信息"
          extra={
            <Space>
              <Button type="primary" onClick={() => setIndicatorTestVisible(true)}>
                测试
              </Button>

            {graphVersion == 1 && (
              <>
                <FlowDescView
                  showSwitch={!details?.temporaryTag}
                  onClick={async () => {
                    const flowData = flowChart.getGraphData()
                    const { nodes, edges } = flowData

                    // 初始节点为开始节点
                    const ruleNodes = [],
                      utils = {
                        assignList: [],
                        level: 0,
                      }
                    let targetEdges = edges
                      .filter((edge) => edge.source.cell === 'start')
                      .sort((a, b) => a.data.level - (b.data.level || 999))
                    graphData2domData(targetEdges, ruleNodes, nodes, edges, utils)

                    const level = maxDepth({
                      value: 'root',
                      ruleNode: ruleNodes,
                    })

                    if (level > 4) {
                      return message.error('3层以上不支持转换，需手动改成3层及以下再转换')
                    }
                    const list = []
                    // 获取所有的赋值节点，请求决策表数据详情回显
                    await utils.assignList.flat().myForEach(async (item) => {
                      const { rightType, rightValue } = item
                      if (rightType == 'decision_table') {
                        const valObj = JSON.parse(rightValue)
                        const { tableNo, tableDesc } = valObj
                        const { body } = await detail({
                          // decisionName: val,
                          decisionName: tableNo,
                          version: '',
                        })
                        const { fields } = body
                        valObj.fields = fields.map((item) => ({
                          ...item,
                          value: item.name,
                          label: item.desc
                            ? `${item.name}(${item.desc}) - ${item.dataType}`
                            : item.name,
                        }))
                        item.rightValue = valObj
                        list.filter((item) => item.value == tableNo).length == 0
                          ? list.push({ value: tableNo, label: `${tableNo}(${tableDesc || ''})` })
                          : null
                      }
                    })
                    setDecisionTableList(list)
                    formRef.current.setFieldsValue({
                      ruleNode: ruleNodes,
                    })
                    seGraphVersion(2)
                  }}
                  type={FLOW_TYPE.DECISION_METRICS}
                />
              </>
            )}
            </Space>
          }>
          <Row>
            <Col span={24} style={{ paddingBottom: '30px' }}>
              {/* 画布自适应 */}

              <div
                style={{
                  width: '100%',
                  height: '500px',
                  flex: 1,
                  display: graphVersion == 1 ? 'flex' : 'none',

                  border: '1px solid #eaeaea',
                }}>
                <div id="flow-strategy" style={{ flex: 1 }}></div>
              </div>
              {graphVersion == 2 && (
                <RuleConfig
                  initialProcessConditions={''}
                  label="配置信息"
                  attrList={attrList}
                  attrResult={attrResult}
                  level={1}
                  formRef={formRef}
                  key={currentNode.nodeId}
                  type={'RULE'}
                  mode="edit"
                  operResult={operResult}
                  indicatorList={indicator}
                  masterDecisionFlowNo={details?.masterDecisionFlowNo}
                  assignList={currentNode.data.busiData?.assignList || []}
                />
              )}
            </Col>
          </Row>
        </Card>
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
                goto('/flow/recognition')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
      <IndicatorRuleTest
        visible={indicatorTestVisible}
        setVisible={setIndicatorTestVisible}
        onParseParams={handleParseIndicatorRuleParams}
        getRuleConfig={getIndicatorRuleConfig}
        onTest={handleIndicatorRuleTest}
      />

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
              andOrRef={andOrRef}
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

      <Drawer
        title={<b>指标赋值节点详情</b>}
        width={'1150px'}
        destroyOnHidden={true}
        destroyOnClose={true}
        onClose={onClose}
        open={assignVisible}>
        <Form
          hideRequiredMark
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
          <div className="mb20">
            <a className="mr20" onClick={() => assignOpt('add')}>
              添加一行
            </a>
            <Popover content={<AssignmentContent />} title="输入说明">
              <span className="c-#1890ff">赋值说明</span>
            </Popover>
          </div>
          <Col span={24}>
            {currentNode.data.busiData?.assignList?.map((item, index) => {
              return (
                <>
                  <div key={item.id} className="mb10 flex items-center">
                    <span className="inline-block w35%">
                      <Select
                        labelInValue
                        showSearch
                        className="w100%"
                        defaultValue={{ value: item.leftValue }}
                        placeholder="请选择识别节点"
                        options={indicator}
                        onChange={(val) => assignOpt('change', index, val, '', 'left')}></Select>
                    </span>
                    {/* <span className="ml10 mr10 fs18 font-bold c2100C7">=</span> */}
                    <span className="ml10 mr8 w15%">
                      <Select
                        defaultValue={item?.rightType || 'script'}
                        placeholder="请选择赋值格式"
                        className="w100%"
                        onChange={(val) => assignOpt('rightType', index, val, '', '')}>
                        <Option value="script">脚本</Option>
                        <Option value="decision_table">决策表</Option>
                      </Select>
                    </span>

                    <span className="w35% ml8 ">
                      {item.rightType != 'decision_table' ? (
                        <Input
                          placeholder="指标赋值"
                          style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                          defaultValue={item.rightValue}
                          onChange={(e) =>
                            assignOpt('change', index, '', trim(e.target.value || ''), 'right')
                          }
                        />
                      ) : (
                        // 选择决策表decisionTableList
                        <Select
                          labelInValue
                          showSearch
                          className="w100%"
                          // defaultValue={item.rightValue?.tableNo}
                          defaultValue={{ value: item.rightValue?.tableNo }}
                          placeholder="请选择决策表节点"
                          onSearch={handleSearch}
                          options={decisionTableList}
                          onChange={(val) => changeTable(val, index)}></Select>
                      )}
                    </span>

                    <span className="w15% ml10">
                      <Space>
                        {item.rightType == 'decision_table' && (
                          <>
                            <a
                              disabled={!item.rightValue?.tableNo}
                              href={`/decision-table/detailsView?ruleNo=${item.rightValue?.tableNo}`}
                              target="_blank"
                              rel="noreferrer">
                              查看
                            </a>
                            <a
                              disabled={!item.rightValue?.tableNo}
                              href={`/decision-table/data-config?ruleNo=${item.rightValue?.tableNo}`}
                              target="_blank"
                              rel="noreferrer">
                              决策表数据
                            </a>
                            {/* <a onClick={() => assignOpt('del', index)}>决策表数据</a> */}
                          </>
                        )}
                        <a onClick={() => assignOpt('del', index)}>删除</a>
                      </Space>
                    </span>
                  </div>

                  {item.rightType == 'decision_table' && item.rightValue.inputs && (
                    <Row gutter={16} className="mb10">
                      <Col span={12}>
                        <Card size="small" title="决策表入参">
                          <ProTable
                            pagination={false}
                            style={{ border: '1px solid #E5E5E5' }}
                            options={false}
                            search={false}
                            toolBarRender={false}
                            headerTitle=""
                            rowKey={'key'}
                            scroll={{ y: 500 }}
                            columns={decisionTablecols}
                            dataSource={item.rightValue.inputs}></ProTable>
                        </Card>
                      </Col>
                      <Col span={8} style={{ maxWidth: '34%', paddingRight: 0, flexBasis: '34%' }}>
                        <Card size="small" title="决策表出参">
                          <Select
                            // labelInValue
                            className="w100%"
                            value={item.rightValue?.output}
                            placeholder="请选择出参"
                            options={item.rightValue?.fields}
                            onChange={(val) => changeTableOutput(val, index)}></Select>
                        </Card>
                      </Col>
                    </Row>
                  )}
                </>
              )
            })}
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
