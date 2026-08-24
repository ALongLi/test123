import { masterFlowIndicator, parseRuleTree, testRuleTree } from '@/services/flow'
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
import React, { useEffect, useRef, useState } from 'react'
const { warning } = Modal
const { Option } = Select

import { renderTreeNode } from '@/components/AndOrBus/components/Cascade'
import ProTable from '@ant-design/pro-table'

import ProDescriptions from '@ant-design/pro-descriptions'
import { connect } from 'react-redux'

import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import NewAndOr from '@/components/NewAndOr'
import { AssignmentContent } from '@/components/TipsDesc/flow'
import { getAttrFeature, getOperators } from '@/services/graph'
import { NODE_NAME_TYPE } from '@/views/config/dataType'
import FlowDescView from '@/views/flow/component'
import FlowChart from '@/components/FlowChart'
import { detail, getList } from '@/services/decision-table'
import { updateBusiData } from '@/utils/flow'
import { treePrefixEnum } from '@/config/common'

Array.prototype.myForEach = async function (callback, thisArg) {
  for (let i = 0; i < this.length; i++) {
    await callback.call(thisArg, this[i], i, this)
  }
}
// import './index.ctc.css'
import styles from './index.module.scss'
import RuleConfig from '../Detail/RuleConfig'
import graphData2domData, { formatBackDomData, formatDomData } from '../Detail/transform'
import ProForm from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { cloneDeep } from 'lodash-es'
import { IndicatorRuleTest } from '@/components/ScriptTest'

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

function DetailsView(props) {
  const { details, goto, nodeDetail } = props
  const { nodeCode, indicatorRuleNo, type, ruleNo } = props.query
  const ruleVersion = props.query.ruleVersion || details.treeVersion //url上带了ruleversion则取之，没有的话用details中的，觪决从主流进来没有version
  const actionRef = useRef()
  const formRef = useRef()

  const drawFormRef = useRef()
  const [flowChart, setFlow] = useState({})
  const [visible, setVisible] = useState(false) //路由节点显示的状态标识
  const [assignVisible, setAssignVisible] = useState(false) //指标节点显示的状态标识
  const [indicator, setIndicator] = useState([]) //每个流下面的决策指标
  const [indicRule, setIndicRule] = useState({}) //当前指标详情相关信息
  const [decisionTableList, setDecisionTableList] = useState([]) //每个流下面的决策表
  const [graphVersion, seGraphVersion] = useState(() => nodeDetail?.graphVersion || 2) //路由节点显示的状态标识

  const [attrList, setAttrList] = useState([]) //每个流下面的决策指标
  const [attrResult, setAttrResult] = useState({}) //每个流下面的决策指标

  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '' } },
  })
  const [operResult, setOperResult] = useState([])
  const [indicatorTestVisible, setIndicatorTestVisible] = useState(false)
  const getIndicatorRuleConfig = () => formRef.current?.getFieldsValue?.() || {}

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
          masterDecisionFlowNo: details.masterDecisionFlowNo,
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

  useAsyncEffect(async () => {
    const operResult = await getOperators()
    setOperResult(operResult)
  }, [])
  useEffect(() => {
    ;(async () => {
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
      // const decisionTableRes = await getList({ pageNo: 1, pageSize: 9999999 })
      // if (decisionTableRes.code == '0') {
      //   const list = decisionTableRes.body?.data?.map((item) => ({
      //     label: `${item.decisionName}(${item.desc})`,
      //     value: item.decisionName,
      //   }))
      //   setDecisionTableList(list)
      // }
      setAttrResult(attrResult)
      setAttrList(attrResult.list)
    })()
    let graphData = {}
    const decisionIndicator = details.decisionIndicatorNodes?.filter((item) => {
      return item.name == nodeCode
    }) || [undefined]
    // const rule = decisionIndicator[0]?.decisionIndicatorRules[ruleIndex]
    const rule =
      decisionIndicator[0]?.decisionIndicatorRules.filter((item) => {
        return item.indicatorRuleNo == indicatorRuleNo
      })[0] || {}
    graphData = rule.flowGraphJson
    graphData = graphData && JSON.parse(graphData)
    setIndicRule({
      indicatorRuleNo: rule.indicatorRuleNo,
      indicatorRuleDesc: rule.indicatorRuleDesc,
      treeNo: details.treeNo,
    })
    if (graphVersion == 1) {
      const flow = new FlowChart({
        containerId: 'flow-strategy',
        type: FLOW_TYPE.DECISION_METRICS,
        graphData: graphData,
        mode: 'view',
        onNodeClick: (nodeId, data) => nodeDbClick(nodeId, data, flow),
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
      debugger
      updateBusiData(flow, nodeDetail)
    } else {
      const { flowName, ruleNode, treeNo } = nodeDetail
      const formatRuleNode = formatBackDomData(ruleNode || [])
      //
      formRef.current.setFieldsValue({
        ruleNode: formatRuleNode,
      })
    }
  }, [])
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
          debugger
          const list = []
          await assignList.myForEach(async (item) => {
            const { rightType, rightValue } = item
            if (rightType == 'decision_table') {
              const valObj = JSON.parse(rightValue)
              const { tableNo, tableDesc } = valObj
              const { body } = await detail({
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
        } else if (!data.busiData.assignList) {
          //如果是一个空的识别树节点时，默认给一个空数组
          paramdata.busiData.assignList = [
            { id: new Date().getTime(), leftValue: '', rightValue: '' },
          ]
        }
        setCurrentNode({ nodeId, data: { ...paramdata } })
        setAssignVisible(true)
        break
      case NODE_TYPE.ROUTE:
      case NODE_TYPE.ROUTE_DEFAULT:
        setCurrentNode({ nodeId, data })
        setVisible(true)
        break
    }
  }

  const onClose = () => {
    setVisible(false)
    setAssignVisible(false)
  }
  const onOK = async () => {
    //验证form表单中项
    const {
      nodeId,
      data: { nodeData },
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
    } else if (NODE_TYPE.ASSIGN == nodeData.type) {
      //决策流节点的处理
      flowChart.updateNodeData(nodeId, {
        name: param.name ? param.name : `${NODE_NAME_TYPE.ASSIGN}_${Date.now()}`,
        desc: param.desc,
        expression: currentNode.data?.busiData?.assignList
          ? JSON.stringify({ assignmentStatements: currentNode.data.busiData.assignList })
          : '',
      })
    }
    onClose()
  }
  const decisionTablecols = [
    {
      title: 'key',
      dataIndex: 'keyCodeDesc',
    },
    {
      title: 'value',
      dataIndex: 'valueCode',
      render: (value, record) => {
        const type = record['valueType']
        const valueCode = `${treePrefixEnum[type]}-${record.valueCode}` //返显时要补上前缀，因为下拉框里是有前缀的
        return (
          <div className="table-select">
            <TreeSelect
              placeholder="请选择(特征、属性、指标)"
              // onChange={(val) => handleSelectLeft(val, rowIndex,record)}
              value={valueCode}
              // showSearch
              style={{ width: '100%', marginBottom: 0 }}
              styles={{
                popup: {
                  root: {
                    maxHeight: 600,
                    overflow: 'auto',
                  },
                },
              }}
              //open={false}
              treeDefaultExpandAll>
              {renderTreeNode(attrList)}
            </TreeSelect>
          </div>
        )
      },
    },
  ]
  return (
    <div className={styles.fmDetails}>
      <Card title="基本信息(指标规则)" variant="borderless">
        <ProDescriptions
          actionRef={actionRef}
          dataSource={indicRule}
          column={1}
          columns={[
            {
              title: '所属识别子流',
              dataIndex: 'treeNo',
            },
            {
              title: '指标规则名称',
              dataIndex: 'indicatorRuleNo',
            },
            {
              title: '指标规则描述',
              dataIndex: 'indicatorRuleDesc',
            },
          ]}></ProDescriptions>
      </Card>
      <Card
        title="配置信息"
        extra={
          <Space>
            <Button type="primary" onClick={() => setIndicatorTestVisible(true)}>
              测试
            </Button>
            {graphVersion == 1 && <FlowDescView type={FLOW_TYPE.DECISION_METRICS} />}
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
              <ProForm
                // form={form}
                formRef={formRef}
                // {...layout}
                layout="horizontal"
                labelAlign="right"
                submitter={false}
                // onFinish={submit}
                initialValues={{
                  ...details,
                }}>
                <RuleConfig
                  initialProcessConditions={''}
                  label="配置信息"
                  attrList={attrList}
                  attrResult={attrResult}
                  operResult={operResult}
                  level={1}
                  mode="view"
                  masterDecisionFlowNo={details?.masterDecisionFlowNo}
                  assignList={currentNode.data.busiData?.assignList || []}
                />
              </ProForm>
            )}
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
          <Col span={24}>
            <Popover content={<AssignmentContent />} title="输入说明">
              <span className="c-#1890ff mb10">赋值说明</span>
            </Popover>
            {currentNode.data.busiData?.assignList?.map((item) => {
              return (
                <>
                  {/* <div key={item.id} className="mb10 flex aic"> */}
                  <Row key={item.id} gutter={16} className="mb10">
                    <Col span={12}>
                      <span className="inline-block w70%">
                        <Select
                          labelInValue
                          className="w100%"
                          defaultValue={{ value: item.leftValue }}
                          placeholder="请选择识别节点"
                          options={indicator}
                          open={false}></Select>
                      </span>
                      <span className="ml16  " style={{ width: 'calc(30% - 16px)' }}>
                        <Select
                          defaultValue={item?.rightType || 'script'}
                          placeholder="请选择赋值格式"
                          className="w100%"
                          open={false}>
                          <Option value="script">脚本</Option>
                          <Option value="decision_table">决策表</Option>
                        </Select>
                      </span>
                    </Col>
                    <Col span={8}>
                      <span className="w100%">
                        {item.rightType != 'decision_table' ? (
                          <Input
                            placeholder="指标赋值"
                            style={{ border: item.isEqualBegin ? '3px solid #003dbb' : null }}
                            defaultValue={item.rightValue}
                            readOnly
                          />
                        ) : (
                          // 选择决策表decisionTableList
                          <Select
                            // labelInValue
                            className="w100%"
                            open={false}
                            defaultValue={item.rightValue?.tableNo}
                            // defaultValue={{ value: item.rightValue?.val }}
                            placeholder="请选择决策表节点"
                            onSearch={handleSearch}
                            options={decisionTableList}></Select>
                        )}
                      </span>
                    </Col>
                  </Row>

                  {/* </div> */}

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
                      <Col span={8}>
                        <Card size="small" title="决策表出参">
                          <Select
                            // labelInValue
                            className="w100%"
                            open={false}
                            value={item.rightValue?.output}
                            placeholder="请选择出参"
                            options={item.rightValue?.fields}></Select>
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
            {/* <Button type="primary" htmlType="submit">
              确定
            </Button> */}
          </div>
        </Form>
      </Drawer>

      <IndicatorRuleTest
        visible={indicatorTestVisible}
        setVisible={setIndicatorTestVisible}
        onParseParams={handleParseIndicatorRuleParams}
        getRuleConfig={getIndicatorRuleConfig}
        onTest={handleIndicatorRuleTest}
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
