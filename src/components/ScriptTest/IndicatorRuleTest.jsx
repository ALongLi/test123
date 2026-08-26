import { useEffect, useMemo, useState } from 'react'
import { Button, Input, message, Modal, Radio, Space, Table } from 'antd'
import ProForm from '@ant-design/pro-form'
import RuleConfig from '@/views/flow/indicator/Detail/RuleConfig'
import { fillRuntimeValueByInputs } from '@/views/flow/indicator/Detail/indicatorRuleTest'
import { cloneDeep } from '@/components/ScriptTest/ScriptTest'
import './IndicatorRuleTest.scss'

const { TextArea } = Input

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

export default function IndicatorRuleTest({
  visible,
  setVisible,
  inputParams = [],
  onParseParams,
  onTest,
  getRuleConfig,
  ruleConfig,
  operResult,
  width = '1200px',
}) {
  const normalizedInputParams = useMemo(() => normalizeParamDtoList(inputParams), [inputParams])
  const [dataSource, setDataSource] = useState([])
  const [testLoading, setTestLoading] = useState(false)
  const [parseLoading, setParseLoading] = useState(false)
  const [debugData, setDebugData] = useState(null)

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
    if (record.inputs && Object.keys(record.inputs).length > 0) {
      baseConfig.ruleNode = fillRuntimeValueByInputs(
        baseConfig.ruleNode,
        record.inputs,
        record.traceLog?.highlightID
      )
    }
    setDebugData({
      ...record,
      ruleConfig: baseConfig,
    })
  }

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
        title="测试脚本"
        open={visible}
        onCancel={() => setVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setVisible(false)}>
            取消
          </Button>,
          <Button key="test" type="primary" loading={testLoading || parseLoading} onClick={handleTest}>
            测试
          </Button>,
        ]}>
        <Radio.Group
          className="indicator-rule-test__test-type"
          options={[{ label: '入参测试', value: 1 }]}
          value={1}
          optionType="button"
          buttonStyle="solid"
        />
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
            setDataSource((cases) => [
              ...cases,
              createTestCase(cases[0]?.inputParams || normalizedInputParams),
            ])
          }>
          + 添加测试case
        </Button>
      </Modal>
      <Modal
        className="indicator-rule-test__trace-modal"
        width={1200}
        title="执行路径"
        open={Boolean(debugData)}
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
          />
        </ProForm>
      </Modal>
    </>
  )
}
