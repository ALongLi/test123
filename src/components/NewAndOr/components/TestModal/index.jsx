import React, { useState, useEffect, useImperativeHandle, memo, useRef, useReducer } from 'react'
import { Input, Select, message, Button, Modal, Radio, Form, Table } from 'antd'
import { EditableProTable } from '@ant-design/pro-table'
import { expressionCheck, conditionTest, conditionTestHis } from '@/services/graph'
import { getOperatorsV2, getAttrFeatureV2 } from '@/services/graph/andOrNew'
import {
  checkNotEmpty,
  checkExpressVal,
  prefixData,
  subtrfixGraphData,
  extractLightOfflineObjs,
  filterGraphData,
} from '../../util/check'
import { cloneDeep, rest } from 'lodash-es'
import { useSetState } from 'ahooks'
import NewAndOr from '@/components/NewAndOr'

const defaultData = [
  {
    id: Date.now().toString(),
    params: ``,
  },
]

export default function Index(props) {
  const { configNo, configType, configVersion, masterFlowNo, closeCallback, testModalData } = props
  const [testType, setTestType] = useState(2)
  const [testHisBody, setTestHisBody] = useSetState({ visible: false, data: [] })
  const actionRef = useRef()
  const testGraphDataRef = useRef()
  const [form] = Form.useForm()
  const [inputParams, setInputParams] = useState(`{
   }`)
  const dataDef = cloneDeep(defaultData)
  const [editableKeys, setEditableRowKeys] = useState(() => dataDef.map((item) => item.id))
  const [dataSource, setDataSource] = useState(dataDef)
  //
  useEffect(() => {
    if (testModalData.isOpen) {
      handleTest()
    }
  }, [testModalData.isOpen])
  const handleTest = async () => {
    const { code, message, graphJSON } = testModalData.data
    if (code === '0') {
      // 校验成功，打开测试弹窗
      // const jsonData=JSON.parse(graphJSON)
      const graphData = filterGraphData(JSON.parse(graphJSON))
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
      // setIsModalOpen(true)
    } else {
      Modal.error({
        title: '校验结果',
        // content: <div className="wsbs">{code === '0' ? '校验通过' : message?.join('\r\n')}</div>,
        content: <div className="wsbs">{code === '0' ? '校验通过' : message}</div>,
      })
    }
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
        item.highlightID = resItem.conditionResults
      })
    }
    const newdatasource = cloneDeep(dataSource)
    setDataSource(newdatasource)
    // setIsModalOpen(false)
  }

  const handleCancel = () => {
    //  setIsModalOpen(false)
    setTestType(2)
    closeCallback()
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
  //

  const columns = [
    {
      title: '序号1',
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
      render: (_, row, index) => {
        return <span>{_}</span>
      },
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
                      if (highlightID[id]!=undefined) {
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
                        {/* <GraphView
                          {...props}
                          id={props.id + recordKey}
                          mode="view"
                          graphData={JSON.stringify(submitGraphData)}
                          highlightID={highlightID}
                          isRuleFlag={false}
                        /> */}

                        <NewAndOr
                          data={JSON.stringify(submitGraphData)}
                          mode="exec"
                          masterFlowNo={masterFlowNo}
                          configNo={configNo}
                          configVersion={configVersion}
                          configType={configType}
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
                  if (conditionResults[id]!=undefined) {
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
                    {/* <GraphView
                      {...props}
                      id={props.id + id}
                      mode="view"
                      graphData={JSON.stringify(submitGraphData)}
                      highlightID={conditionResults}
                      isRuleFlag={false}
                    /> */}

                    <NewAndOr
                      data={JSON.stringify(submitGraphData)}
                      mode="exec"
                      masterFlowNo={masterFlowNo}
                      configNo={configNo}
                      configVersion={configVersion}
                      configType={configType}
                      highlightID={conditionResults}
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
  return (
    <>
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
        open={testModalData.isOpen}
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
}
