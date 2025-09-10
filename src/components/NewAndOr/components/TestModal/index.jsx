import React, { useState, useEffect, useImperativeHandle, memo, useRef, useReducer, useMemo, useCallback } from 'react'
import { Input, Select, message, Button, Modal, Radio, Form, Table, Space } from 'antd'
import { EditableProTable } from '@ant-design/pro-table'
import { expressionCheck, conditionTest, conditionTestHis } from '@/services/graph'
import { getOperatorsV2, getAttrFeatureV2 } from '@/services/graph/andOrNew'
import {
  subtrfixGraphData,
  filterGraphData,
} from '../../util/check'
import { cloneDeep, debounce } from 'lodash-es'
import { useSetState } from 'ahooks'
import NewAndOr from '@/components/NewAndOr'


export default function Index(props) {
  const { configNo, configType, configVersion, masterFlowNo, closeCallback, testModalData } = props
  const [testType, setTestType] = useState(2)
  const [testHisBody, setTestHisBody] = useSetState({ visible: false, data: [] })
  const testGraphDataRef = useRef()
  const [inputParams, setInputParams] = useState(`{
   }`)

  const initialData = () => {
    const defaultId = Date.now().toString()
    return [{
      id: defaultId,
      params: ``,
    }]
  }
  const [dataSource, setDataSource] = useState(initialData)

  // 使用useRef来跟踪更新状态和DOM引用
  const isUpdatingRef = useRef(false)
  // 跟踪校验错误
  const [validationErrors, setValidationErrors] = useState({})

  // 函数作用：直接操作DOM禁用/启用按钮的函数，立即生效
  // 为什么不用setState去控制按钮的禁用呢？
  // 原因:当粘贴大报文至params输入框时，浏览器主线程被阻塞，即使我用了flushSync方法，按钮的禁用无法立即生效，存在非常明显的延迟，在这段延迟的时间内，用户是可以点击按钮的
  // setState永远是异步的，且react批量更新状态，导致UI更新进一步延迟
  const operateButtonDisabled = useCallback((disabled) => {
    const buttons = document.querySelectorAll('.ant-modal-footer .ant-btn-primary, .operate-test-button')
    buttons.forEach(btn => {
      if (disabled) {
        btn.disabled = true
        btn.style.pointerEvents = 'none'
        btn.style.opacity = '0.6'
        btn.style.cursor = 'not-allowed'
      } else {
        btn.disabled = false
        btn.style.pointerEvents = 'auto'
        btn.style.opacity = '1'
        btn.style.cursor = 'pointer'
      }
    })

  }, [])

  // 处理大报文输入时的防抖更新（保留原有逻辑用于兼容）
  const handleLargeParamsChange = useCallback((rowKey, value) => {
    // 立即禁用按钮 - 直接操作DOM，无延迟
    if (!isUpdatingRef.current) {
      isUpdatingRef.current = true
      operateButtonDisabled(true) // 立即禁用按钮
    }

    // 清除该行的校验错误
    if (validationErrors[rowKey]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[rowKey]
        return newErrors
      })
    }

    // 对于大报文，直接更新dataSource
    setDataSource(prevDataSource => {
      const newDataSource = [...prevDataSource]
      const targetIndex = newDataSource.findIndex(item => item.id === rowKey)
      if (targetIndex !== -1) {
        newDataSource[targetIndex] = {
          ...newDataSource[targetIndex],
          params: value
        }
      }
      return newDataSource
    })

    // 数据更新完成后，重新启用测试按钮
    setTimeout(() => {
      isUpdatingRef.current = false
      operateButtonDisabled(false)
    }, 50)
  }, [validationErrors, operateButtonDisabled])



  // 添加一行 测试case
  const handleAddTestCase = () => {
    const newId = Date.now().toString()
    const newRecord = {
      id: newId,
      params: testType === 1 ? inputParams : '',
    }

    // 手动更新dataSource
    setDataSource(prevDataSource => {
      const newDataSource = [...prevDataSource, newRecord]
      return newDataSource
    })

  }

  // 删除一行
  const handleDeleteTestCase = (record) => {
    // 清除该行的校验错误
    setValidationErrors(prev => {
      const newErrors = { ...prev }
      delete newErrors[record.id]
      return newErrors
    })

    // 更新dataSource，移除指定记录
    setDataSource(prevDataSource => {
      const newDataSource = prevDataSource.filter(item => item.id !== record.id)
      return newDataSource
    })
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
      setDataSource(initData)
      setInputParams(JSON.stringify(params, null, 2))
    } else {
      Modal.error({
        title: '校验结果',
        // content: <div className="wsbs">{code === '0' ? '校验通过' : message?.join('\r\n')}</div>,
        content: <div className="wsbs">{code === '0' ? '校验通过' : message}</div>,
      })
    }
  }

  const handleOk = async () => {
    // 校验params不能为空
    const errors = {}
    dataSource.forEach(item => {
      if (!item.params || item.params.trim() === '') {
        errors[item.id] = '此项为必填项'
      }
    })

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      message.error('请填写所有测试参数，不能为空')
      return
    }

    const submitGraphData = testGraphDataRef.current
    const data = dataSource.map(({ params }) => params)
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
    setTestType(2)
    // 清除校验错误
    setValidationErrors({})
    closeCallback()
  }

  const handleCopy = (row) => {
    console.log('复制行，row参数:', row)
    operateButtonDisabled(true)

    const id = Date.now().toString()
    setDataSource(prevDataSource => {
      return [...prevDataSource, { ...row, id }]
    })

    // 按钮恢复启用
    operateButtonDisabled(false)
  }

  const handleTestChange = ({ target: { value } }) => {
    console.log('radio4 checked', value)
    setTestType(value)
    // 清空数据源
    setDataSource([])
    // 清除校验错误
    setValidationErrors({})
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
      title: '序号',
      dataIndex: 'index',
      align: 'center',
      width: 50,
      render: (_, row, index) => index + 1,
    },
    {
      title: testType == 1 ? '入参' : '报文参数',
      dataIndex: 'params',
      width: 350,
      render: (text, record) => {
        const hasError = validationErrors[record.id]
        return (
          <div>
            <Input.TextArea
              value={text}
              placeholder={testType == 1 ? '请输入入参' : '请粘贴报文'}
              onChange={(e) => handleLargeParamsChange(record.id, e.target.value)}
              rows={5}
              status={hasError ? 'error' : ''}
            />
            {hasError && (
              <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px' }}>
                {validationErrors[record.id]}
              </div>
            )}
          </div>
        )
      },
    },
    {
      title: '输出结果',
      dataIndex: 'result',
      width: 100,
      render: (_, record) => {
        console.log('输出结果', record)
        return <span>{record?.result || '-'}</span>
      },

    },
    {
      title: 'traceLog',
      dataIndex: 'traceLog',
      render: (_, record) => {
        return record.traceLog ? (
          <Button
            size="small"
            type="primary"
            onClick={() => {
              const { highlightID, testParameters } = record
              const submitGraphData = testGraphDataRef.current
              submitGraphData.conditions.forEach((item) => {
                item.conditions.forEach((item2) => {
                  const { id, leftValue } = item2 
                  if (highlightID && highlightID[id] != undefined) {
                    item2.runtimeValue = testParameters?.[leftValue]
                  }
                })
              })
              Modal.info({
                width: 1200,
                icon: null,
                zIndex: 1001,
                title: 'traceLog',
                content: (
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
                ),
              })
            }}
          >
            点击查看
          </Button>
        ) : <>-</>
      },
    },
    {
      title: '操作',
      width: 100,
      render: (_, record) => (
        <Space>
          <a
            onClick={() => handleCopy(record)}
            className="operate-test-button"
          >
            复制
          </a>
          <a
            onClick={() => handleDeleteTestCase(record)}
            className="operate-test-button"
            style={{ color: '#ff4d4f' }}
          >
            删除
          </a>

        </Space>
      ),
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
      render: (_, { result }) => {
        return ('' + result?.finalResult) || '-'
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
          {/* 使用普通Table组件，提升大JSON数据的渲染性能 */}
          <Table
            style={{ marginTop: '12px' }}
            columns={columns}
            rowKey="id"
            dataSource={dataSource}
            bordered
            size="small"
            pagination={false}
          />
          <div style={{ padding: '24px 0px', width: '100%' }}>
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
      >
        <Table
          headerTitle=""
          rowKey="updateAt"
          columns={testHisColumns}
          bordered
          dataSource={testHisBody.data}></Table>
      </Modal>
    </>
  )
}
