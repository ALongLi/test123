import React, { useState, useEffect, useImperativeHandle, memo, useRef, useReducer } from 'react'
import { Button, Form, message, Modal, Radio, Table } from 'antd'
import { WarningView } from '@/components/index'
import {
  getOperators,
  expressionCheck,
  getAttrFeature,
  conditionTest,
  conditionTestHis,
} from '@/services/graph'
import AndOrBus from '@/components/AndOrBus'
import { filterGraphData, getData, subtrfixGraphData, extractLightOfflineObjs } from './util'
import './index.scss'
// import './index.ctc.css'
import { SafetyOutlined } from '@ant-design/icons'
import { EditableProTable } from '@ant-design/pro-table'
import { cloneDeep, rest } from 'lodash-es'
import { useSetState } from 'ahooks'

const defaultData = [
  {
    id: Date.now().toString(),
    params: ``,
  },
]

function isEqual(prevProps: any, nextProps: any) {
  if (
    prevProps.graphData === nextProps.graphData &&
    prevProps.highlightID === nextProps.highlightID
  ) {
    return true
  } else {
    return false
  }
}

const GraphView = memo((props) => {
  const {
    id,
    className = 'graph_default',
    graphData = '',
    highlightID = [],
    graphRef = {},
    masterFlowNo = '',
    attrFeature = {},
    mode = 'edit',
    isRuleFlag = false,
    configNo = '',
    configVersion = '',
    configType = '',
    onlyQueryAttribute = false,
  } = props
  const actionRef = useRef()
  const testGraphDataRef = useRef()
  const [form] = Form.useForm()

  const [inputParams, setInputParams] = useState(`{

      }`)
  const [testType, setTestType] = useState(2)

  const [operatorVal, setOperator] = useState({ map: {}, list: [] })
  const [attrFeatureVal, setAttrFeature] = useState({ map: {}, list: [] })
  const [isModalOpen, setIsModalOpen] = useState(false)

  const data = cloneDeep(defaultData)

  const [editableKeys, setEditableRowKeys] = useState(() => data.map((item) => item.id))
  const [dataSource, setDataSource] = useState(data)
  const [, forceUpdate] = useReducer((x) => x + 1, 0)
  const [graph, setGraph] = useState(null)

  const [testHisBody, setTestHisBody] = useSetState({ visible: false, data: [] })

  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      width: '100px',
      editable: false,
      render: (_, row, index) => index + 1,
    },
    {
      title: testType == 1 ? '入参' : '报文参数',
      dataIndex: 'params',

      tooltip: testType == 1 ? '' : '请粘贴报文',
      valueType: 'code',
      width: '250px',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '输出结果',
      dataIndex: 'result',
      width: '100px',
      editable: false,
      render: (_, row, index) => _,
    },
    {
      title: 'traceLog',
      dataIndex: 'scriptBody',
      // valueType: 'jsonCode',
      // valueType: 'textarea',
      ellipsis: true,
      // width: 150,
      renderFormItem: (item, { defaultRender, recordKey, type }) => {
        // console.log('item', item)
        if (type === 'form') {
          return (
            item?.entry?.traceLog && (
              <Button
                size="small"
                type="primary"
                onClick={() => {
                  // setResBody(JSON.stringify(item?.entry?.traceLog, null, 2))
                  // setResBodyVisible(true)
                  const { highlightID, testParameters } = item.entry
                  const submitGraphData = testGraphDataRef.current
                  debugger
                  // const propertiesMap = JSON.parse(originParams)
                  submitGraphData.conditions.forEach((item) => {
                    item.conditions.forEach((item2) => {
                      const { id, leftValue, leftType } = item2
                      if (highlightID.includes(id)) {
                        // 高亮的id，运行了，找到运行时的值
                        item2.runtimeValue = testParameters?.[leftValue]
                        //
                      }
                    })
                  })
                  Modal.info({
                    width: 1200,
                    icon: null,
                    zIndex: 1001,
                    title: 'traceLog',
                    content: (
                      <>
                        <GraphView
                          {...props}
                          id={props.id + recordKey}
                          mode="view"
                          graphData={JSON.stringify(submitGraphData)}
                          highlightID={highlightID}
                          isRuleFlag={false}
                        />
                      </>
                    ),
                  })
                }}>
                点击查看
              </Button>
            )
          )
        }
        return defaultRender(item)
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: '120px',

      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
      ],
    },
  ]

  const testHisColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      width: '100px',
      editable: false,
      render: (_, row, index) => index + 1,
    },
    {
      title: '测试类型',
      dataIndex: 'dataType',
      width: '100px',
      editable: false,
      render: (_, row, index) => (_ == 1 ? '入参' : '报文参数'),
    },
    {
      title: '请求参数',
      dataIndex: 'data',
      tooltip: '请粘贴报文',
      ellipsis: true,
      valueType: 'code',
      width: '250px',
    },
    {
      title: '输出结果',
      dataIndex: 'result',
      width: '100px',
      editable: false,
      render: (_, { result }, index) => {
        return '' + result.finalResult
      },
    },
    {
      title: 'traceLog',
      dataIndex: 'scriptBody',
      // valueType: 'jsonCode',
      // valueType: 'textarea',
      ellipsis: true,
      // width: 150,

      render: (_, { expr, result, id, ...rest }, index) => {
        return (
          <Button
            size="small"
            type="primary"
            onClick={() => {
              // setResBody(JSON.stringify(item?.entry?.traceLog, null, 2))
              // setResBodyVisible(true)
              const { conditionResults, testParameters } = result
              const highlightID = Object.keys(conditionResults)
              const submitGraphData = JSON.parse(expr)
              // const propertiesMap = JSON.parse(originParams)
              submitGraphData.conditions.forEach((item) => {
                item.conditions.forEach((item2) => {
                  const { id, leftValue, leftType } = item2
                  if (highlightID.includes(id)) {
                    // 高亮的id，运行了，找到运行时的值
                    item2.runtimeValue = testParameters?.[leftValue]
                    //
                  }
                })
              })
              Modal.info({
                width: 1200,
                icon: null,
                zIndex: 1001,
                title: 'traceLog',
                content: (
                  <>
                    <GraphView
                      {...props}
                      id={props.id + id}
                      mode="view"
                      graphData={JSON.stringify(submitGraphData)}
                      highlightID={highlightID}
                      isRuleFlag={false}
                    />
                  </>
                ),
              })
            }}>
            点击查看
          </Button>
        )
      },
    },
    {
      title: '操作时间',
      dataIndex: 'updateAt',
      valueType: 'code',
    },
    {
      title: '操作人',
      dataIndex: 'updateUserName',
      valueType: 'code',
    },
  ]
  useEffect(() => {
    ;(async () => {
      const operResult = await getOperators()
      let attrResult = { map: {}, list: [] }
      //左值业务逻辑取值，如果传了attrFeature则用传入的，否则调接口拿
      if (attrFeature && Object.keys(attrFeature).length > 0) {
        attrResult = attrFeature
      } else {
        attrResult = await getAttrFeature({
          masterDecisionFlowNo: masterFlowNo,
          onlyQueryAttribute: configType == 'sceneCache' ? true : false,
        })
      }
      if (graph) {
        graph.dispose()
      }

      //流量统计条件优化 流量的前置统计条件允许为空 对空条件进行过滤
      const graphObj = new AndOrBus({
        containerId: `${id}-container`,
        // data: graphData ? JSON.parse(graphData) : {},
        data: getData(graphData),
        isRuleFlag: isRuleFlag,
        mode,
        configType,
        extend: { masterFlowNo },
        treeSelectData: attrResult?.list,
        operatorData: operResult?.list,
      })
      if (highlightID.length > 0) {
        graphObj.highlight(highlightID, { border: '3px solid #fe941b' })
      }
      setOperator(operResult)
      setAttrFeature(attrResult)
      setGraph(graphObj)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphData, highlightID?.length, id, masterFlowNo])

  useImperativeHandle(graphRef, () => ({
    //公开的函数
    getGraphData: async () => {
      //返回的值
      const result = await getGraphData()
      return result
    },
  }))
  const allCheck = async () => {
    const { code, message } = await getGraphData()
    WarningView({
      title: '校验结果',
      // content: <div className="whitespace-break-spaces">{code === '0' ? '校验通过' : message?.join('\r\n')}</div>,
      content: <div className="whitespace-break-spaces">{code === '0' ? '校验通过' : message}</div>,
    })
  }

  // 配置信息 条件表达式的数据
  const getGraphData = async () => {
    //流量统计条件优化 流量的前置统计条件允许为空 对空条件进行过滤
    const graphData = filterGraphData(graph.getData())
    const { isNotEmpty, message } = checkNotEmpty(graphData)
    if (!isNotEmpty) {
      return {
        code: '-1',
        message: message,
        graphJSON: '',
      }
    }
    // if (configType !== 'counter') {
    const { isCheck, valErr } = await checkExpressVal(graphData)
    if (!isCheck) {
      return {
        code: '-1',
        message: valErr,
        graphJSON: '',
      }
    }
    // }

    const result = await expressionCheck({ ...graphData })
    const submitGraphData = subtrfixGraphData(graphData)
    const offlineKeyRules = extractLightOfflineObjs(graphData)
    if (result?.code == '0') {
      return {
        code: '0',
        message: result.message,
        graphJSON: JSON.stringify(submitGraphData),
        offlineKeyRules: offlineKeyRules,
      }
    } else {
      return { code: '-1', message: result.message, graphJSON: '' }
    }
  }
  const checkExpressVal = async (graphData) => {
    // const graphData = graph.getData()
    let isCheck = true
    const errMsg = []
    const emptyLeftMsg = []
    const attrResult = await getAttrFeature({ masterDecisionFlowNo: masterFlowNo })

    graphData?.conditions?.forEach((item) => {
      item?.conditions?.forEach((childItem) => {
        const { leftValue = '', operator = '', rightValue = '', leftType = '' } = childItem
        if (!leftValue && !operator && !rightValue) return
        //左值数据类型
        if (configType !== 'counter') {
          if (!attrResult?.map[leftValue]) {
            isCheck = false
            emptyLeftMsg.push(`左值:${leftValue}不存在`)
            return
          }
        }

        const dataType = attrResult?.map[leftValue].dataType
        const rules = operatorVal?.map[operator].rules[dataType]
        rules?.forEach((item) => {
          const reg = new RegExp(item)
          if (!reg.test(rightValue)) {
            isCheck = false
            errMsg.push(`左值:${leftValue}校验不合法`)
          }
        })
      })
    })
    if (emptyLeftMsg.length > 0) {
      emptyLeftMsg.push('因缓存有同步时间，请5分钟后再试')
    }
    return { isCheck, valErr: [...errMsg, ...emptyLeftMsg] }
  }
  const checkNotEmpty = (graphData: { conditions: any[] }) => {
    // const graphData = graph.getData()
    let isNotEmpty = true
    const errMsg = []
    graphData?.conditions?.forEach((item) => {
      item.conditions.forEach((childItem: { leftValue?: ''; operator?: ''; rightValue?: '' }) => {
        const { leftValue = '', operator = '', rightValue = '' } = childItem
        if (!leftValue || !operator) isNotEmpty = false
        if (operator && operatorVal.map[operator].paramsLength > 0 && !rightValue) {
          //如果表达式中需要右值(paramsLength>0)，但右值为空，则检查失败
          isNotEmpty = false
        }
      })
    })

    if (!isNotEmpty) {
      errMsg.push('条件不可部分为空')
      return { isNotEmpty, message: errMsg }
    }
    return { isNotEmpty }
  }

  const handleTest = async () => {
    const { code, message } = await getGraphData()
    if (code === '0') {
      // 校验成功，打开测试弹窗
      const graphData = filterGraphData(graph.getData())
      const submitGraphData = subtrfixGraphData(graphData)
      testGraphDataRef.current = submitGraphData
      // 提取入参
      const params = {}
      submitGraphData.conditions.forEach((element) => {
        element.conditions.forEach((childItem) => {
          const { leftValue = '', operator = '', rightValue = '' } = childItem
          params[leftValue] = ''
        })
      })

      const initData = [
        {
          id: Date.now().toString(),
          params: testType === 1 ? JSON.stringify(params, null, 2) : '',
        },
      ]
      // setTestType(2)
      setEditableRowKeys(initData.map((item) => item.id))
      setDataSource(initData)
      setInputParams(JSON.stringify(params, null, 2))
      showModal()
    } else {
      WarningView({
        title: '校验结果',
        // content: <div className="whitespace-break-spaces">{code === '0' ? '校验通过' : message?.join('\r\n')}</div>,
        content: (
          <div className="whitespace-break-spaces">{code === '0' ? '校验通过' : message}</div>
        ),
      })
    }
  }
  const showModal = () => {
    setIsModalOpen(true)
  }

  const handleOk = async () => {
    // const graphData = filterGraphData(graph.getData())
    await form.validateFields()
    const submitGraphData = testGraphDataRef.current

    const { code, body } = await conditionTest({
      configNo,
      configType,
      configVersion,
      data: dataSource.map(({ params }) => params),
      masterFlowNo,
      dataType: testType,
      expr: JSON.stringify(submitGraphData),
    })
    if (code === '0') {
      dataSource.forEach((item, index) => {
        const resItem = body[index]
        item.result = '' + resItem.finalResult
        item.testParameters = resItem.testParameters
        item.traceLog = resItem.conditionResults
        item.highlightID = Object.keys(resItem.conditionResults)
      })
    }
    setDataSource(cloneDeep(dataSource))
    // setIsModalOpen(false)
  }

  const handleCancel = () => {
    setIsModalOpen(false)
    setTestType(2)
  }

  const handleCopy = (row) => {
    const id = Date.now().toString()
    const cloneRow = cloneDeep(row)
    const data = [
      ...dataSource,
      {
        ...cloneRow,
        id,
      },
    ]
    setDataSource(data)
    setEditableRowKeys([...editableKeys, id])
    // onChange(data)
  }
  const handleTestChange = ({ target: { value } }) => {
    console.log('radio4 checked', value)
    setTestType(value)
    const newDataSource = dataSource.map((item) => {
      item.params = ''
      return item
    })
    setDataSource([])
    forceUpdate()
  }

  const getTestHistory = async () => {
    if (!configNo) {
      message.error('无规则编号，请检查')
      return
    }
    const result = await conditionTestHis({ configNo, configType })
    if (result.code == '0') {
      setTestHisBody({ visible: true, data: result.body })
      // setVisible(false)
    }
  }
  return (
    <>
      <div id={`${id}-container`} className={className}></div>
      {mode !== 'view' && (
        <div className="mt20 text-center">
          <Button type="primary" className="mr10" onClick={allCheck}>
            条件校验
          </Button>

          {configType && (
            <Button id="testBtn" icon={<SafetyOutlined />} onClick={handleTest}>
              测试
            </Button>
          )}
        </div>
      )}

      <Modal
        title={
          <div className="modalTest_header_title">
            <div>测试脚本</div>
            {configNo && <a onClick={getTestHistory}>测试历史</a>}
          </div>
        }
        //  getContainer={<div id='customer_router_check'></div>}
        className="testtest"
        width={1200}
        zIndex={1000}
        open={isModalOpen}
        okText="测试"
        onOk={handleOk}
        onCancel={handleCancel}>
        <div style={{ height: '70vh', overflowY: 'auto' }}>
          <Radio.Group
            options={[
              { label: '入参测试', value: 1 },
              { label: '报文测试', value: 2 },
            ]}
            onChange={handleTestChange}
            value={testType}
            optionType="button"
            buttonStyle="solid"
          />
          <EditableProTable
            columns={columns}
            rowKey="id"
            actionRef={actionRef}
            value={dataSource}
            onChange={setDataSource}
            recordCreatorProps={{
              newRecordType: 'dataSource',
              record: () => ({
                ...defaultData,
                id: Date.now().toString(),
                params: testType === 1 ? inputParams : '',
              }),
              creatorButtonText: '添加测试case',
            }}
            rowClassName={(record, index) => {
              return 'scrictTest_Row'
            }}
            toolBarRender={false}
            // scroll={{
            //   x: 1500,
            // }}
            editable={{
              type: 'multiple',
              editableKeys,
              form,
              actionRender: (row, config, defaultDoms) => {
                return [
                  <>
                    <a onClick={() => handleCopy(row)}>复制</a>
                  </>,
                  defaultDoms.delete,
                ]
              },
              onValuesChange: (record, recordList) => {
                // console.log(recordList, 'recordList')
                setDataSource(recordList)
                // onChange(recordList)
              },
              onChange: setEditableRowKeys,
            }}
          />
        </div>
      </Modal>
      <Modal
        title="测试历史"
        width={'80%'}
        style={{ maxWidth: '80%' }}
        open={testHisBody.visible}
        okButtonProps={{ style: { display: 'none' } }}
        onCancel={() => {
          setTestHisBody({ visible: false, data: [] })
        }}
        zIndex={1000}
        // footer={[
        //   <Button key="back" onClick={cancelTestHis}>
        //     关闭
        //   </Button>,
        // ]}
      >
        <Table
          headerTitle=""
          rowKey="indicatorRuleNo"
          columns={testHisColumns}
          bordered
          dataSource={testHisBody.data}></Table>
      </Modal>
    </>
  )
}, isEqual)
export default GraphView
