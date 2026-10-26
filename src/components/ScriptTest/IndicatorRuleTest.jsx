import { useEffect, useMemo, useState } from 'react'
import { Button, Input, message, Modal, Popover, Radio, Space, Table } from 'antd'
import ProForm from '@ant-design/pro-form'
import RuleConfig from '@/views/flow/indicator/Detail/RuleConfig'
import {
  buildRuleTreeNo,
  buildTraceLogFromFlowResult,
  fillRuntimeValueByInputs,
  INDICATOR_RULE_SCENE_TYPE,
} from '@/views/flow/indicator/Detail/indicatorRuleTest'
import { cloneDeep } from '@/components/ScriptTest/ScriptTest'
import { testRuleTreeHistory } from '@/services/flow'
import './IndicatorRuleTest.scss'

const { TextArea } = Input

const TEST_MODAL_Z_INDEX = 1002
const TEST_HISTORY_MODAL_Z_INDEX = 1010
const EXECUTION_PATH_MODAL_Z_INDEX = 1020
const TEST_HISTORY_PAGE_SIZE = 10

const createTestCase = (paramDtoList = []) => ({
  id: `${Date.now()}_${Math.random()}`,
  testPlatform: 'SHA',
  inputParams: paramDtoList.map((item) => ({
    paramName: item.paramName || item.value || item.name || '',
    dataType: item.dataType,
    value: item.value ?? item.valueText ?? '',
  })),
  result: '',
  traceLog: null,
  localVariables: [],
  loopVariables: [],
})

const normalizeParamDtoList = (inputParams = []) =>
  inputParams.map((item) => ({
    paramName: item.paramName || item.value || item.name || '',
    dataType: item.dataType,
    valueText: item.value ?? item.valueText ?? '',
  }))

const buildInputsFromParams = (inputParams = []) => {
  const inputs = {}
  inputParams.forEach((item) => {
    const paramName = item?.paramName || item?.name
    if (paramName) {
      inputs[paramName] = item?.value ?? ''
    }
  })
  return inputs
}

const normalizeHistoryTraceLog = (traceLog) => {
  if (!traceLog) {
    return null
  }
  if (traceLog.hilightNodes || traceLog.highlightID) {
    return traceLog
  }
  if (traceLog.nodeResults) {
    return buildTraceLogFromFlowResult(traceLog)
  }
  if (typeof traceLog === 'object') {
    const hasFlowShape = Object.values(traceLog).some(
      (item) => item && typeof item === 'object' && (item.nodeId || item.conditionResult)
    )
    if (hasFlowShape) {
      return buildTraceLogFromFlowResult({ nodeResults: traceLog })
    }
  }
  return null
}

const renderHistoryInputParams = (inputParams = []) => {
  if (!inputParams?.length) {
    return '-'
  }
  if (inputParams.length < 3) {
    return inputParams.map((item, index) => (
      <p key={`history_param_${index}`}>
        {item.paramName} : {String(item.value ?? '')}
      </p>
    ))
  }
  const content = inputParams.map((item, index) => (
    <p key={`history_param_pop_${index}`}>
      {item.paramName} : {String(item.value ?? '')}
    </p>
  ))
  return (
    <Popover content={content} title="入参">
      <p>
        {inputParams[0].paramName} : {String(inputParams[0].value ?? '')}
      </p>
      <p>
        {inputParams[1].paramName} : {String(inputParams[1].value ?? '')}
      </p>
      <a>悬浮查看更多</a>
    </Popover>
  )
}

export default function IndicatorRuleTest({
  visible,
  setVisible,
  inputParams = [],
  onParseParams,
  onTest,
  getRuleConfig,
  ruleConfig,
  operResult,
  identificationTreeNo,
  indicatorRuleNo,
  configNo,
  eventPoint = '',
  sceneType = INDICATOR_RULE_SCENE_TYPE,
  width = '1200px',
}) {
  const normalizedInputParams = useMemo(() => normalizeParamDtoList(inputParams), [inputParams])
  const [dataSource, setDataSource] = useState([])
  const [testLoading, setTestLoading] = useState(false)
  const [parseLoading, setParseLoading] = useState(false)
  const [debugData, setDebugData] = useState(null)
  const [testHisBody, setTestHisBody] = useState({ visible: false, data: [] })
  const [testHisPagination, setTestHisPagination] = useState({
    current: 1,
    pageSize: TEST_HISTORY_PAGE_SIZE,
  })

  const resolveConfigNo = () => {
    if (configNo) {
      return configNo
    }
    const currentRuleConfig = getRuleConfig?.() || ruleConfig || {}
    return buildRuleTreeNo(
      identificationTreeNo || currentRuleConfig.treeNo,
      currentRuleConfig.indicatorRuleNo || indicatorRuleNo
    )
  }

  useEffect(() => {
    if (!visible) {
      return
    }
    const initTestCases = async () => {
      if (onParseParams) {
        setParseLoading(true)
        try {
          const paramDtoList = await onParseParams()
          setDataSource([createTestCase(paramDtoList.length ? paramDtoList : normalizedInputParams)])
        } finally {
          setParseLoading(false)
        }
        return
      }
      setDataSource([createTestCase(normalizedInputParams)])
    }
    initTestCases()
  }, [visible])

  const updateTestCase = (id, updater) => {
    setDataSource((cases) => cases.map((item) => (item.id === id ? updater(item) : item)))
  }

  const updateInputValue = (caseId, paramName, value) => {
    updateTestCase(caseId, (testCase) => ({
      ...testCase,
      inputParams: testCase.inputParams.map((item) =>
        item.paramName === paramName ? { ...item, value } : item
      ),
    }))
  }

  const handleTest = async () => {
    if (!onTest) {
      message.warning('暂未配置指标规则测试接口')
      return
    }
    try {
      setTestLoading(true)
      const result = await onTest(dataSource, ruleConfig)
      if (Array.isArray(result)) {
        setDataSource((cases) =>
          cases.map((item, index) => ({
            ...item,
            ...result[index],
          }))
        )
      }
    } finally {
      setTestLoading(false)
    }
  }

  const openExecutionPath = (record) => {
    const baseConfig = cloneDeep(record.ruleConfig || getRuleConfig?.() || ruleConfig || {})
    const inputs =
      record.inputs && Object.keys(record.inputs).length > 0
        ? record.inputs
        : buildInputsFromParams(record.inputParams)
    const traceLog = normalizeHistoryTraceLog(record.traceLog) || record.traceLog
    if (inputs && Object.keys(inputs).length > 0) {
      baseConfig.ruleNode = fillRuntimeValueByInputs(
        baseConfig.ruleNode,
        inputs,
        traceLog?.highlightID
      )
    }
    setDebugData({
      ...record,
      traceLog,
      ruleConfig: baseConfig,
    })
  }

  const getTestHistory = async () => {
    const currentConfigNo = resolveConfigNo()
    if (!currentConfigNo) {
      message.error('无规则编号，请检查')
      return
    }
    const result = await testRuleTreeHistory({ configNo: currentConfigNo, sceneType })
    if (result.code == '0') {
      setTestHisBody({ visible: true, data: result.body || [] })
      setTestHisPagination({ current: 1, pageSize: TEST_HISTORY_PAGE_SIZE })
      return
    }
    message.error(result.message || '获取测试历史失败')
  }

  const cancelTestHis = () => {
    setTestHisBody({ visible: false, data: [] })
    setTestHisPagination({ current: 1, pageSize: TEST_HISTORY_PAGE_SIZE })
  }

  const handleRetryFromHistory = (record) => {
    const baseParams = dataSource[0]?.inputParams?.length
      ? dataSource[0].inputParams
      : normalizedInputParams
    const nextCase = createTestCase(baseParams)
    nextCase.testPlatform = record.testPlatform || 'SHA'
    nextCase.inputParams = baseParams.map((item) => {
      const historyItem = record.inputParams?.find(
        (historyParam) => historyParam.paramName === item.paramName
      )
      return {
        ...item,
        value: historyItem?.value ?? item.value ?? '',
      }
    })
    setDataSource([nextCase])
    cancelTestHis()
  }

  const testHisColumns = [
    {
      title: '序号',
      dataIndex: 'id',
      width: 100,
    },
    {
      title: '请求来源',
      dataIndex: 'testPlatform',
      width: 100,
    },
    {
      title: '入参',
      dataIndex: 'inputParams',
      width: 160,
      render: (params) => renderHistoryInputParams(params),
    },
    {
      title: '输出结果',
      dataIndex: 'outputResult',
      width: 180,
      render: (val) => <TextArea rows={4} value={val} readOnly />,
    },
    {
      title: 'traceLog',
      dataIndex: 'traceLog',
      width: 100,
      render: (traceLog, record) =>
        traceLog ? (
          <Button
            size="small"
            type="primary"
            onClick={() => {
              openExecutionPath({
                ...record,
                traceLog,
                inputParams: record.inputParams,
              })
            }}>
            点击查看
          </Button>
        ) : (
          '-'
        ),
    },
    {
      title: '操作时间',
      dataIndex: 'createAt',
      width: 160,
    },
    {
      title: '操作人',
      dataIndex: 'createUserName',
      width: 120,
    },
    {
      title: '操作',
      width: 80,
      render: (_, record) => (
        <a
          onClick={() => {
            handleRetryFromHistory(record)
          }}>
          重试
        </a>
      ),
    },
  ]

  const columns = [
    {
      title: '序号',
      width: 72,
      render: (_, __, index) => index + 1,
    },
    {
      title: '请求来源',
      dataIndex: 'testPlatform',
      width: 150,
      render: (_, record) => (
        <Radio.Group
          value={record.testPlatform}
          onChange={(event) =>
            updateTestCase(record.id, (testCase) => ({
              ...testCase,
              testPlatform: event.target.value,
            }))
          }>
          <Space direction="vertical" size={2}>
            <Radio value="SHA">SHA</Radio>
            <Radio value="SGP">SGP</Radio>
          </Space>
        </Radio.Group>
      ),
    },
    {
      title: '入参',
      dataIndex: 'inputParams',
      width: 300,
      render: (params, record) => (
        <Space direction="vertical" size={8} style={{ width: '100%' }}>
          {params.map((item) => (
            <div className="indicator-rule-test__param" key={item.paramName}>
              <span>{`${item.paramName}`}</span>
              <TextArea
                autoSize={{ minRows: 2, maxRows: 5 }}
                value={item.value}
                placeholder="请输入参数值"
                onChange={(event) => updateInputValue(record.id, item.paramName, event.target.value)}
              />
            </div>
          ))}
        </Space>
      ),
    },
    {
      title: '输出结果',
      dataIndex: 'result',
      width: 260,
      render: (value) => <TextArea autoSize={{ minRows: 5, maxRows: 8 }} value={value} readOnly />,
    },
    {
      title: 'traceLog',
      dataIndex: 'traceLog',
      width: 120,
      render: (traceLog, record) =>
        traceLog ? (
          <Button
            size="small"
            type="primary"
            onClick={() => {
              openExecutionPath(cloneDeep(record))
            }}>
            点击查看
          </Button>
        ) : (
          '-'
        ),
    },
    {
      title: '操作',
      width: 130,
      render: (_, record) => (
        <Space size={12}>
          <a
            onClick={() => {
              setDataSource((cases) => [...cases, { ...record, id: `${Date.now()}_${Math.random()}` }])
            }}>
            复制
          </a>
          <a
            onClick={() => {
              setDataSource((cases) => cases.filter((item) => item.id !== record.id))
            }}>
            删除
          </a>
        </Space>
      ),
    },
  ]

  return (
    <>
      <Modal
        className="indicator-rule-test"
        width={width}
        title={
          <div className="modalTest_header_title">
            <div>测试脚本</div>
            {resolveConfigNo() ? (
              <a onClick={getTestHistory} style={{ marginRight: '16px' }}>
                测试历史
              </a>
            ) : null}
          </div>
        }
        open={visible}
        zIndex={TEST_MODAL_Z_INDEX}
        onCancel={() => setVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setVisible(false)}>
            取消
          </Button>,
          <Button key="test" type="primary" loading={testLoading || parseLoading} onClick={handleTest}>
            测试
          </Button>,
        ]}>
        <Table
          bordered
          rowKey="id"
          loading={parseLoading}
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          scroll={{ x: 1040 }}
        />
        <Button
          className="indicator-rule-test__add-case"
          type="dashed"
          block
          disabled={parseLoading}
          onClick={() =>
            setDataSource((cases) => {
              const baseParams = cases[0]?.inputParams?.length
                ? cases[0].inputParams
                : normalizedInputParams
              return [
                ...cases,
                createTestCase(
                  baseParams.map((item) => ({
                    paramName: item.paramName || item.name || '',
                    dataType: item.dataType,
                    value: '',
                  }))
                ),
              ]
            })
          }>
          + 添加测试case
        </Button>
      </Modal>
      <Modal
        className="indicator-rule-test__trace-modal"
        width={1200}
        title="执行路径"
        open={Boolean(debugData)}
        zIndex={EXECUTION_PATH_MODAL_Z_INDEX}
        destroyOnClose
        onCancel={() => setDebugData(null)}
        footer={[
          <Button key="close" onClick={() => setDebugData(null)}>
            关闭
          </Button>,
        ]}>
        <ProForm key={debugData?.id} initialValues={debugData?.ruleConfig} submitter={false}>
          <RuleConfig
            key={debugData?.id}
            mode="view"
            level={1}
            operResult={operResult}
            attrList={[]}
            attrResult={{}}
            assignList={[]}
            indicatorList={inputParams}
            masterDecisionFlowNo={debugData?.ruleConfig?.masterDecisionFlowNo}
            hilightNodes={debugData?.traceLog?.hilightNodes || []}
            highlightID={debugData?.traceLog?.highlightID || {}}
            nodeConditionMap={debugData?.traceLog?.nodeConditionMap || {}}
            showRuntimeValue
            eventPoint={eventPoint}
          />
        </ProForm>
      </Modal>
      <Modal
        title="测试历史"
        width="80%"
        style={{ maxWidth: '80%' }}
        open={testHisBody.visible}
        onCancel={cancelTestHis}
        zIndex={TEST_HISTORY_MODAL_Z_INDEX}
        footer={[
          <Button key="back" onClick={cancelTestHis}>
            关闭
          </Button>,
        ]}>
        <Table
          bordered
          rowKey="id"
          columns={testHisColumns}
          dataSource={testHisBody.data}
          pagination={{
            current: testHisPagination.current,
            pageSize: testHisPagination.pageSize,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
            showTotal: (total) => `共 ${total} 条`,
            onChange: (current, pageSize) => {
              setTestHisPagination({ current, pageSize })
            },
          }}
          scroll={{ x: 1200 }}
        />
      </Modal>
    </>
  )
}
