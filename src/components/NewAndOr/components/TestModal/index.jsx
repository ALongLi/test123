import React, { useState, useEffect, useImperativeHandle, memo, useRef, useReducer, useMemo, useCallback } from 'react'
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
import { cloneDeep, debounce } from 'lodash-es'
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

  // 使用useRef来跟踪更新状态和DOM引用
  const isUpdatingRef = useRef(false)

  // 函数作用：直接操作DOM禁用/启用按钮的函数，立即生效
  // 为什么不用setState去控制按钮的禁用呢？原因:当粘贴大报文至params输入框时，浏览器主线程被阻塞，即使我用了flushSync这个方法，按钮的禁用功能无法立即生效，会有很明显的延迟
  // setState永远是异步的，且react批量更新状态，导致UI更新进一步延迟
  const operateButtonDisabled = useCallback((disabled) => {
    const buttons = document.querySelectorAll('.ant-modal-footer .ant-btn-primary, .operate-test-button')
    buttons.forEach(btn => {
      if (disabled) {
        btn.disabled = true
        btn.classList.add('ant-btn-loading')
        btn.style.pointerEvents = 'none'
        btn.style.opacity = '0.6'
      } else {
        btn.disabled = false
        btn.classList.remove('ant-btn-loading')
        btn.style.pointerEvents = 'auto'
        btn.style.opacity = '1'
      }
    })

  }, [])

  // 更新输入框数据
  const debouncedUpdateDataSource = useCallback(
    debounce((rowKey, value) => {
      // 使用requestIdleCallback在浏览器空闲时更新，避免阻塞UI
      const updateData = () => {
        setDataSource(prevDataSource => {
          const newDataSource = [...prevDataSource]
          const targetIndex = newDataSource.findIndex(item => item.id === rowKey[0])
          if (targetIndex !== -1) {
            newDataSource[targetIndex] = {
              ...newDataSource[targetIndex],
              params: value
            }
          } else {
            newDataSource.push({
              id: rowKey[0],
              params: value
            })
          }
          return newDataSource
        })

        // 数据更新完成后，重新启用测试按钮
        isUpdatingRef.current = false
        operateButtonDisabled(false)
      }

      setTimeout(updateData, 0)

    }, 50), // 50ms防抖延迟
    [operateButtonDisabled]
  )

  // 创建一个处理输入变化的函数
  const handleParamsChange = useCallback((rowKey, value) => {
    // 立即禁用按钮 - 直接操作DOM，无延迟
    if (!isUpdatingRef.current) {
      isUpdatingRef.current = true
      operateButtonDisabled(true) // 这会立即禁用按钮
    }

    // 使用防抖函数更新数据
    debouncedUpdateDataSource(rowKey, value)
  }, [debouncedUpdateDataSource, operateButtonDisabled])

  // 组件卸载时取消防抖函数
  useEffect(() => {
    return () => {
      debouncedUpdateDataSource.cancel()
    }
  }, [debouncedUpdateDataSource])


  // 添加一行 测试case
  const handleAddTestCase = () => {

    const newId = Date.now().toString()
    const newRecord = {
      id: newId,
      params: testType === 1 ? inputParams : '',
    }

    console.log('添加新的测试case:', newRecord)

    // 手动更新dataSource
    setDataSource(prevDataSource => {
      const newDataSource = [...prevDataSource, newRecord]
      console.log('更新后的dataSource:', newDataSource)
      return newDataSource
    })

    // 更新可编辑的行keys
    setEditableRowKeys(prevKeys => [...prevKeys, newId])
  }

  // 删除测试case
  const handleDeleteTestCase = (record) => {
    console.log('删除测试case:', record)

    // 手动更新dataSource，移除指定记录
    setDataSource(prevDataSource => {
      const newDataSource = prevDataSource.filter(item => item.id !== record.id)
      return newDataSource
    })

    // 更新可编辑的行keys，移除对应的key
    setEditableRowKeys(prevKeys => prevKeys.filter(key => key !== record.id))
  }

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

    operateButtonDisabled(true)

    const id = Date.now().toString()

    // 手动控制复制逻辑
    setDataSource(prevDataSource => {
      // 从最新的dataSource中找到对应的行数据，而不是使用传入的row参数
      const targetRow = prevDataSource.find(item => item.id === row.id)

      if (!targetRow) {
        console.warn('dataSource未找到目标行数据，使用传入的row参数')
        return [...prevDataSource, { ...row, id }]
      }
      const newData = [...prevDataSource, { ...targetRow, id }]
      return newData
    })

    setEditableRowKeys(prevKeys => [...prevKeys, id])

    // 恢复启用
    operateButtonDisabled(false)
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
      formItemProps: (form, { rowIndex, rowKey }) => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
          onChange: (e) => {
            const value = e.target?.value || e
            console.log('params内容变化:', value, 'rowKey:', rowKey)

            // 使用优化后的处理函数，内部会立即禁用按钮
            handleParamsChange(rowKey, value)
          }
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
                  // const propertiesMap = JSON.parse(originParams)
                  submitGraphData.conditions.forEach((item) => {
                    item.conditions.forEach((item2) => {
                      const { id, leftValue, leftType } = item2
                      if (highlightID[id] != undefined) {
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
                  if (conditionResults[id] != undefined) {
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
          {/* 为避免粘贴一个大报文导致的竟态问题，全部改为手动控制，不用组件自带的onChange、onValuesChange */}
          <EditableProTable
            columns={columns}
            rowKey="id"
            actionRef={actionRef}
            value={dataSource}
            recordCreatorProps={false}
            rowClassName={(record, index) => {
              return 'scrictTest_Row'
            }}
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
                      className='operate-test-button'
                    >
                      复制
                    </a>
                  </>,
                  // 自定义删除按钮，替换默认的删除行为
                  <a
                    key="delete"
                    className='operate-test-button'
                    onClick={() => handleDeleteTestCase(row)}

                    style={{ color: '#ff4d4f' }}
                  >
                    删除
                  </a>,
                ]
              },
            }}
          />
          <div style={{ padding: '0px 24px', width: '100%' }}>
            <Button
              type="dashed"
              block
              className='operate-test-button'
              onClick={() => {
                handleAddTestCase()
              }}
            >
              添加测试case
            </Button>
          </div>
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
