import { EditableProTable } from '@ant-design/pro-table'
import { useEffect, useImperativeHandle, useReducer, useRef, useState } from 'react'
// import ProCard from '@ant-design/pro-card'
import { Button, Col, message, Modal, Popover, Radio, Table, Space } from 'antd'
import { Input } from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import { testHis, testWithLog, testMockData } from '@/services/script'
import { platform, platformEnum } from '@/utils'
import { useSelector } from 'react-redux'
import ParamList from './ParamList'
import ScriptDebugPanel from './components/ScriptDebugPanel'
import './ScriptTest.scss'
/**
 * This is just a simple version of deep copy
 * Has a lot of edge cases bug
 * If you want to use a perfect deep copy, use lodash's _.cloneDeep
 * @param {Object} source
 * @returns {Object}
 */
export function cloneDeep(source) {
  if (!source && typeof source !== 'object') {
    throw new Error('error arguments', 'deepClone')
  }
  const targetObj = source.constructor === Array ? [] : {}
  Object.keys(source).forEach((keys) => {
    if (source[keys] && typeof source[keys] === 'object') {
      targetObj[keys] = cloneDeep(source[keys])
    } else {
      targetObj[keys] = source[keys]
    }
  })
  return targetObj
}

/** 将上下文参数（报文）转为对象再传给接口，避免传 JSON 字符串 */
function ensureContextParamsObject(value) {
  if (value == null || value === '') return undefined
  if (typeof value === 'object' && value !== null) return value
  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch {
      return undefined
    }
  }
  return undefined
}

const { TextArea } = Input
{
  /**
   *
   * 详细说明可以查看 http://nseconfig.backend.fat78.qa.nt.ctripcorp.com/swagger-ui/#/%E8%84%9A%E6%9C%AC%E7%9B%B8%E5%85%B3%E6%8E%A5%E5%8F%A3/parseUsingPOST
   * visible 控制模态框显示隐藏变量
   * setVisible  控制模态框显示隐藏方法,取消时,内部会调用 setVisible(false),关闭
   * scriptInfo 脚本信息
   * {
   *  "sceneType": "Attribute",
   * "scriptBody": "string",
   * "scriptNo": "string",
   * "scriptType": "JAVA"
   * }
   *
   * inputParams 入参信息
   *
   * [
   *  {
   *   "dataType": "BOOLEAN",
   *   "paramName": "string",
   *   "value": "string"
   *  }
   *  ]
   */
}
export default function ModalTest(props) {
  const { inputParams, scriptInfo = {}, width = '1200px', titleExtra = {} } = props
  console.log('🚀 ~ ModalTest ~ scriptInfo:', scriptInfo)
  console.log('🚀 ~ ModalTest ~ inputParams:', inputParams)
  const { visible, setVisible } = props
  const [testType, setTestType] = useState(2)
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const defaultData = [
    {
      id: Date.now().toString(),
      expectResult: ``,
      result: '',
      isExpect: false,
      testPlatform: 'CTRIP',
      contextParams:
        scriptInfo.dvType === 'MODEL'
          ? `{
  "inputName":"inputValue"
}`
          : `{
    "eventPoint": "testEp",
    "scene": "testScene"
}`,
      paramDtoList: [],
    },
  ]
  defaultData[0].paramDtoList = cloneDeep(inputParams)
  const data = cloneDeep(defaultData)
  const actionRef = useRef()
  const [editableKeys, setEditableRowKeys] = useState(() => data.map((item) => item.id))
  const [dataSource, setDataSource] = useState(data)
  const [, forceUpdate] = useReducer((x) => x + 1, 0)

  const [resBodyVisible, setResBodyVisible] = useState(false)
  const [resBody, setResBody] = useState('')
  const [localVariablesData, setLocalVariablesData] = useState([])
  const [loopVariablesData, setLoopVariablesData] = useState([])
  const [testHisBody, setTestHisBody] = useState({ visible: false, data: [] })
  const [generateCaseLoading, setGenerateCaseLoading] = useState(false)

  // 获取默认的上下文参数
  const getDefaultContextParams = () => {
    return scriptInfo.dvType === 'MODEL'
      ? `{
  "inputName":"inputValue"
}`
      : `{
    "eventPoint": "testEp",
    "scene": "testScene"
}`
  }

  useImperativeHandle(props.onRef, () => {
    // 需要将暴露的接口返回出去
    return {
      handleTest: handleTest,
      setDataSource: setDataSource,
    }
  })
  useEffect(() => {
    console.log('inputParams useEffect', inputParams)
    if (dataSource[0].paramDtoList.length === 0) {
      const id = Date.now().toString()
      setDataSource([
        {
          id: Date.now().toString(),
          expectResult: ``,
          result: '',
          isExpect: false,
          testPlatform: 'CTRIP',
          contextParams:
            scriptInfo.dvType === 'MODEL'
              ? `{
      "inputName":"inputValue"
}`
              : `{
        "eventPoint": "testEp",
        "scene": "testScene"
}`,
          paramDtoList: cloneDeep(inputParams),
        },
      ])
      setEditableRowKeys([id])
    }
    forceUpdate()
  }, [JSON.stringify(inputParams)])

  const baseColumn = [
    {
      title: '序号',
      dataIndex: 'index',
      width: '100px',
      editable: false,

      render: (_, row, index) => index + 1,
    },
  ]
  if (platformEnum.NSE === platform) {
    baseColumn.push({
      title: '请求来源',
      dataIndex: 'testPlatform',
      width: '150px',
      renderFormItem: () => {
        return <Radio.Group options={webSite.list} />
      },
    })
  }

  const paramColumn = [
    {
      title: scriptInfo.dvType === 'MODEL' ? '模型名' : '入参',
      dataIndex: 'paramDtoList',
      width: '240px',
      renderFormItem: () => {
        return <ParamList key={'paramDtoList'} inputParams={cloneDeep(inputParams)} />
      },
      render: (_) => {
        return (
          <>
            {Array.isArray(_)
              ? (_ || []).map((item) => (
                <>
                  <Col span={8} key={item.paramName} style={{ marginBottom: '10px' }}>
                    <span style={{ width: '100%' }}>{item.paramName}:</span>
                    <span style={{ width: '100%' }}>{item.value}</span>
                  </Col>
                </>
              ))
              : _}
          </>
        )
      },
      hideInTable: testType === 2,
    },

    {
      title: scriptInfo.dvType === 'MODEL' ? '模型输入参数' : '上下文参数（报文）',
      dataIndex: 'contextParams',
      initialValue:
        scriptInfo.dvType === 'MODEL'
          ? `{
      "inputName":"inputValue"
      }`
          : `{
        "eventPoint": "testEp",
        "scene": "testScene"
      }`,
      valueType: 'code',
      width: '250px',
    },
    {
      title: '预期结果',
      dataIndex: 'expectedResult',
      valueType: 'code',
      width: '200px',
    },
    {
      title: '输出结果',
      dataIndex: 'result',
      // 不允许编辑
      editable: false,
      width: 150,
      render: (_, row) => {
        return <TextArea style={{ marginTop: '-5px' }} rows={5} value={row.result} />
      },
    },
    {
      title: '符合预期',
      dataIndex: 'isExpect',
      editable: false,
      width: '100px',
      render: (_, row) => {
        console.log('row', row)
        if (!row.expectedResult && row?.result) {
          return <>符合</>
        }
        if (!row?.result) return _

        // 比对预期结果于结果的值
        return (
          <>
            {row?.result && row.expectedResult && row.expectedResult == row?.result
              ? '符合'
              : '不符合'}
          </>
        )
      },
    },
    {
      title: 'traceLog',
      dataIndex: 'scriptBody',
      // valueType: 'jsonCode',
      // valueType: 'textarea',
      ellipsis: true,

      // width: 150,
      renderFormItem: (item, { defaultRender, type }) => {
        // console.log('item', item)
        if (type === 'form') {
          return (
            item?.entry?.traceLog && (
              <Button
                size="small"
                type="primary"
                onClick={() => {
                  setResBody(JSON.stringify(item?.entry?.traceLog, null, 2))
                  setLocalVariablesData(item?.entry?.localVariables || [])
                  setLoopVariablesData(item?.entry?.loopVariables || [])
                  setResBodyVisible(true)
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
  const columns = [...baseColumn, ...paramColumn]

  const testHisColumns = [
    {
      title: '序号',
      dataIndex: 'id',
      width: '100px',
    },
    {
      title: '请求来源',
      dataIndex: 'testPlatform',
      width: '100px',
    },
    {
      title: '入参',
      dataIndex: 'inputParams',
      width: '100px',
      // renderFormItem: () => {
      //   return <ParamList inputParams={cloneDeep(inputParams)} />
      // },
      render: (inputParams) => {
        if (inputParams?.length < 3) {
          return (
            <>
              <div>
                {inputParams?.map((item, index) => (
                  <p key={`team_${index}`}>
                    {item.paramName} : {item.value}
                  </p>
                ))}
              </div>
            </>
          )
        } else {
          const content = (
            <div>
              {inputParams.map((item, index) => (
                <p key={`team_${index}`}>
                  {item.paramName} : {item.value}
                </p>
              ))}
            </div>
          )

          return (
            <Popover content={content} title="入参">
              <p>
                {inputParams[0].paramName} : {inputParams[0].value}
              </p>
              <p>
                {inputParams[1].paramName} : {inputParams[0].value}
              </p>
              <a>悬浮查看更多</a>
            </Popover>
          )
        }
      },
    },
    {
      title: '预期结果',
      dataIndex: 'expectedResult',
      valueType: 'code',
      width: '80px',
      // ellipsis: true,
    },
    {
      title: '输出结果',
      dataIndex: 'outputResult',
      width: 150,
      render: (val) => {
        return <TextArea rows={4} value={val} />
      },
    },

    {
      title: '上下文参数（报文）',
      dataIndex: 'contextParams',
      width: '150px',
      ellipsis: true,
    },
    {
      title: '符合预期',
      dataIndex: 'meetExpectation',
      width: '80px',
      ellipsis: true,
      render: (_, { meetExpectation }) => {
        if (meetExpectation) {
          return <span>符合</span>
        }
        return <span>不符合</span>
      },
    },
    {
      title: 'traceLog',
      dataIndex: 'traceLog',
      // valueType: 'jsonCode',
      // valueType: 'textarea',
      width: '80px',
      render: (traceLog, record) => {
        return (
          traceLog && (
            <Button
              size="small"
              type="primary"
              onClick={() => {
                setResBody(JSON.stringify(traceLog, null, 2))
                setLocalVariablesData(record.localVariables || [])
                setLoopVariablesData(record.loopVariables || [])
                setResBodyVisible(true)
              }}>
              点击查看
            </Button>
          )
        )
      },
    },
    {
      title: '版本',
      dataIndex: 'configVersion',
      width: '50px',
    },
    {
      title: '操作时间',
      dataIndex: 'createAt',
      width: '100px',
    },
    {
      title: '操作人',
      dataIndex: 'createUserName',
      width: '100px',
    },
    {
      title: '操作',
      valueType: 'option',
      width: '50px',
      render: (text, record) => {
        void text
        return [
          <a
            key="editable"
            onClick={() => {
              handleRetry(record)
            }}>
            重试
          </a>,
        ]
      },
    },
  ]

  const handleCopy = (row) => {
    let id = Date.now().toString()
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

  const handleTest = async () => {
    forceUpdate()
    const { ruleNo, ruleVersion, sceneType, epNo } = scriptInfo

    const paramGroupList = dataSource.map((item) => ({
      paramDtoList:
        testType === 1
          ? item.paramDtoList
          : item.paramDtoList?.map((item) => ({
            ...item,
            value: '',
          })),
      contextParams: ensureContextParamsObject(item.contextParams || getDefaultContextParams()) ?? {},
      expectedResult: item.expectedResult,
      testPlatform: item.testPlatform,
    }))
    const params = {
      configNo: ruleNo,
      configVersion: ruleVersion,
      paramGroupList,
      needScriptDebug: true,
      ...scriptInfo,
    }
    // 如果是标准属性（sceneType === 'Attribute'），确保传递 CP 点
    if (sceneType === 'Attribute' && epNo) {
      params.epNo = epNo
    }
    // TODO 在这里发请求然后比对结果,给dataSource 赋值执行结果
    // Loading.show({ content: '正在测试', isShowCancel: false, needMask: false })

    let { body, code, message } = await testWithLog(params)
    // Loading.hide()
    if (code !== '0') {
      Modal.error({
        width: '50%',
        title: '测试失败',
        content: <pre className="code">{message}</pre>,
        zIndex: 1100,
      })

      return false
    }

    if (!body) {
      body = new Array(paramGroupList.length).fill(1).map(() => '')
    }

    let testDataSource = dataSource.map((item, index) => {
      // 如果返回的 contextParams 为 null，使用默认值
      const contextParams = body[index]?.contextParams === null
        ? getDefaultContextParams()
        : (body[index]?.contextParams || item.contextParams || getDefaultContextParams())

      return {
        ...item,
        result: body[index]?.resultVal,
        traceLog: body[index]?.traceLog,
        localVariables: body[index]?.localVariables,
        loopVariables: body[index]?.loopVariables,
        contextParams: contextParams,
      }
    })
    setDataSource(testDataSource)
  }
  const handleOk = () => {
    setVisible(false)
  }

  const handleCancel = () => {
    // scriptRef.current.setDataSource(defaultData)
    const data = cloneDeep(defaultData)
    let id = Date.now().toString()
    setDataSource([
      {
        ...data[0],
        id,
      },
    ])

    setEditableRowKeys([id])

    setVisible(false)
    setTestType(2)
  }

  const handleResCancel = () => {
    setResBodyVisible(false)
  }
  const getTestHistory = async () => {
    if (!scriptInfo.ruleNo) {
      message.error('无规则编号，请检查')
      return
    }
    const result = await testHis({ configNo: scriptInfo.ruleNo, sceneType: scriptInfo.sceneType })
    if (result.code == '0') {
      setTestHisBody({ visible: true, data: result.body })
      // setVisible(false)
    }
  }
  const cancelTestHis = () => {
    const newdata = cloneDeep(testHisBody)
    newdata.visible = false
    setTestHisBody(newdata)
  }
  const handleRetry = (record) => {
    //先复制一个空的
    const newdata = cloneDeep(defaultData)
    //补充所需要的参数
    newdata[0].paramDtoList = cloneDeep(inputParams)
    //将上次测试时的数据回填输入框中
    newdata[0].contextParams = record.contextParams
    newdata[0].expectedResult = record.expectedResult
    newdata[0].testPlatform = record.testPlatform
    newdata[0].paramDtoList?.forEach((item) => {
      const hisData = record.inputParams?.filter((testItem) => {
        return testItem.paramName == item.paramName
      })
      if (hisData && hisData[0]) {
        item.value = hisData[0].value
      }
    })

    let id = Date.now().toString()
    setDataSource([
      {
        ...newdata[0],
        id,
      },
    ])

    setEditableRowKeys([id])

    setVisible(true)
    setTestHisBody(false)
  }
  const handleTestChange = ({ target: { value } }) => {
    console.log('radio4 checked', value)
    setTestType(value)
    setDataSource([])
    forceUpdate()
  }

  // 用例生成
  const handleGenerateCase = async () => {
    setGenerateCaseLoading(true)
    try {
      // 获取当前入参列表（入参测试和报文测试都需要）
      const currentParamDtoList = dataSource?.[0]?.paramDtoList || inputParams || []

      // 构建 properties 数组，包含 dataType 和 paramName
      const properties = currentParamDtoList
        .filter(item => item.paramName) // 过滤掉没有 paramName 的项
        .map(item => ({
          dataType: item.dataType,
          paramName: item.paramName
        }))

      // 传入上下文参数（报文），转为对象再传
      const contextParamsObj = ensureContextParamsObject(dataSource?.[0]?.contextParams)
      const requestParams = {
        properties,
        ...(scriptInfo.eventPoint && { eventPoint: scriptInfo.eventPoint }),
        ...(scriptInfo.epNo && { epNo: scriptInfo.epNo }),
        ...(contextParamsObj != null && { contextParams: contextParamsObj }),
      }

      const result = await testMockData(requestParams)
      if (result.code === '0' && result.body) {
        const { scriptTestParams, contextParams } = result.body
        const safeScriptTestParams = Array.isArray(scriptTestParams) ? scriptTestParams : []

        // 处理入参数据：将返回的 mockData 填充到对应的入参（mockData 可能为 false/0/'' 等，需用 hasOwnProperty 判断是否有该字段）
        const baseParamDtoList = cloneDeep(currentParamDtoList)
        const updatedParamDtoList = baseParamDtoList.map(param => {
          const matchedParam = safeScriptTestParams.find(sp => sp.paramName === param.paramName)
          const hasMockData = matchedParam != null && Object.prototype.hasOwnProperty.call(matchedParam, 'mockData')
          return hasMockData ? { ...param, value: matchedParam.mockData } : param
        })

        // 获取默认的上下文参数
        const getDefaultContextParams = () => {
          return scriptInfo.dvType === 'MODEL'
            ? `{
  "inputName":"inputValue"
}`
            : `{
    "eventPoint": "testEp",
    "scene": "testScene"
}`
        }

        // 处理上下文参数（报文）：如果返回 null，使用默认的上下文参数；如果有返回则格式化为 JSON
        const updatedContextParams = contextParams === null
          ? getDefaultContextParams()
          : contextParams
            ? JSON.stringify(contextParams, null, 2)
            : ''

        // 新建一行测试用例
        const newRow = {
          id: Date.now().toString(),
          expectResult: ``,
          result: '',
          isExpect: false,
          testPlatform: 'CTRIP',
          contextParams: updatedContextParams,
          paramDtoList: updatedParamDtoList,
        }

        // 替换现有数据：如果有数据，替换成新的一行；如果没有，新建一行
        setDataSource([newRow])
        setEditableRowKeys([newRow.id])

        message.success('用例生成成功')
      } else {
        message.error(result.message || '用例生成失败')
      }
    } catch (error) {
      message.error('用例生成失败：' + (error.message || '未知错误'))
    } finally {
      setGenerateCaseLoading(false)
    }
  }
  return (
    <>
      <Modal
        width={width}
        title={
          //提供了一个参数,isTestHide=true时，不显示测试历史和用例生成
          titleExtra.isTestHide == true ? (
            <div>测试脚本</div>
          ) : (
            <div className="modalTest_header_title">
              <div>测试脚本</div>
              <Space>
                <a
                  onClick={handleGenerateCase}
                  style={{ marginRight: '16px', cursor: generateCaseLoading ? 'wait' : 'pointer', opacity: generateCaseLoading ? 0.6 : 1 }}
                >
                  {generateCaseLoading ? '用例生成中...' : '用例生成'}
                </a>
                {scriptInfo.ruleNo && <a onClick={getTestHistory} style={{ marginRight: '16px' }}>测试历史</a>}
              </Space>
            </div>
          )
        }
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
        zIndex={1002}
        footer={[
          <Button key="back" onClick={handleCancel}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={handleTest}>
            测试
          </Button>,
        ]}>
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
        <div style={{ height: '70vh', overflowY: 'auto' }}>
          <EditableProTable
            columns={columns}
            rowKey="id"
            actionRef={actionRef}
            value={dataSource}
            onChange={setDataSource}
            recordCreatorProps={{
              newRecordType: 'dataSource',
              record: () => ({
                ...defaultData[0],
                id: Date.now().toString(),
                paramDtoList: cloneDeep(inputParams),
              }),
              creatorButtonText: '添加测试case',
            }}
            rowClassName={() => 'scrictTest_Row'}
            toolBarRender={false}
            scroll={{
              x: 1500,
            }}
            editable={{
              type: 'multiple',
              editableKeys,
              actionRender: (row, config, defaultDoms) => {
                return [
                  <>
                    <a onClick={() => handleCopy(row)}>复制</a>
                  </>,
                  defaultDoms.delete,
                ]
              },
              onValuesChange: (record, recordList) => {
                setDataSource(recordList)
              },
              onChange: setEditableRowKeys,
            }}
          />
        </div>
      </Modal>

      <ScriptDebugPanel
        open={resBodyVisible}
        onCancel={handleResCancel}
        traceLog={typeof resBody === 'string' ? resBody : JSON.stringify(resBody || {}, null, 2)}
        localVariables={localVariablesData}
        loopVariables={loopVariablesData}
        title="响应详情"
        width={1200}
      />

      <Modal
        title="测试历史"
        width={'80%'}
        style={{ maxWidth: '80%' }}
        open={testHisBody.visible}
        onCancel={cancelTestHis}
        zIndex={1010}
        footer={[
          <Button key="back" onClick={cancelTestHis}>
            关闭
          </Button>,
        ]}>
        <Table
          headerTitle=""
          rowKey="indicatorRuleNo"
          columns={testHisColumns}
          manualRequest={false}
          toolBarRender={false}
          bordered
          dataSource={testHisBody.data}
          search={false}></Table>
      </Modal>
    </>
  )
}
