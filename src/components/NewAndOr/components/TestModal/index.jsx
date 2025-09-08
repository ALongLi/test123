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
import { cloneDeep } from 'lodash-es'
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
  const [isCanTest, setIsCanTest] = useState(true) // 默认可以点击测试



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
    const data = dataSource.map(({ params }) => params)
    //勿删console.log，便于下次用户出错 定位用户问题，目前复现不了 找不到问题
    console.log('报文测试表格数据', dataSource, data)

    const { code, body } = await conditionTest({
      configNo,
      configType,
      configVersion,
      data,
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

  }

  const handleCancel = () => {
    //  setIsModalOpen(false)
    setTestType(2)
    closeCallback()
  }

  const handleCopy = (row) => {
    console.log('复制行，row参数:', row)

    // 如果正在更新状态，提示用户稍等
    if (!isCanTest) {
      message.warning('数据正在更新中，请稍候再复制...')
      return
    }

    const id = Date.now().toString()

    setDataSource(prevDataSource => {
      // 从最新的dataSource中找到对应的行数据，而不是使用传入的row参数
      const targetRow = prevDataSource.find(item => item.id === row.id)

      if (!targetRow) {
        console.warn('dataSource未找到目标行数据，使用传入的row参数')
        const cloneRow = cloneDeep(row)
        return [...prevDataSource, { ...cloneRow, id }]
      }

      console.log('复制数据:', targetRow)
      const cloneRow = cloneDeep(targetRow)
      const newData = [...prevDataSource, { ...cloneRow, id }]

      return newData
    })

    setEditableRowKeys(prevKeys => [...prevKeys, id])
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
        okButtonProps={{
          disabled: !isCanTest
        }}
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
            //onChange触发时机：用户通过界面操作（如保存按钮、删除按钮、拖拽排序）导致数据变化时
            // onChange={setDataSource}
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
                // 复制时 也存在一个竞态问题--
                // 复制按钮不会去触发表单的onValuesChange,而是直接调用handleCopy(row)
                // 1.用户粘贴了一个大报文之后，触发 onValuesChange，但状态更新还没完成；
                // 2.用户立即点击该行的"复制"按钮，此时handleCopy(row) 中的 row 参数还是旧数据（没有大JSON）
                // => 复制出来的新行数据是空的
    
                return [
                  <>
                    <a
                      onClick={() => handleCopy(row)}
                      style={{   // 加了按钮样式，如果isCanTest为false，则按钮颜色变灰，不可点击
                        color: !isCanTest ? '#ccc' : undefined,
                        cursor: !isCanTest ? 'not-allowed' : 'pointer',
                        pointerEvents: !isCanTest ? 'none' : 'auto'
                      }}
                    >
                      复制
                    </a>
                  </>,
                  defaultDoms.delete,
                ]
              },
              onValuesChange: (record, recordList) => {
                //勿删console.log，保留，便于定位用户问题，目前找不到问题
                console.log('onValuesChange 被触发！', record, recordList)

                // 检测是否为用户编辑params字段（可能包含大JSON数据）
                const isParamsEditing = record && record.params !== undefined

                // 检测数据源长度变化（删除操作）
                const isDataLengthChanged = recordList.length !== dataSource.length

                // 如果是用户编辑params或数据长度发生变化，都需要短暂禁用按钮确保状态同步
                if (isParamsEditing || isDataLengthChanged) {
                  setIsCanTest(false)

                  // 根据操作类型设置不同的延迟时间
                  //  为什么操作一次就设置一次延迟？？主要是害怕用户粘贴了一个大报文之后，频繁点击复制
                  const delay = isParamsEditing ? 200 : 50 // 编辑params需要更长时间，复制删除较快

                  setTimeout(() => {
                    setIsCanTest(true)
                  }, delay)
                }

                setDataSource(recordList)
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
