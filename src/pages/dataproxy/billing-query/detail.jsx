import {
  Button,
  Card,
  Col,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Typography,
} from 'antd'
import { useCallback, useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts'
import ProDescriptions from '@ant-design/pro-descriptions'
import { withNavigation } from '@/components/BasePage'
import {
  billingSample,
  getBillingAlertThreshold,
  getBillingServiceDetails,
  queryBillingStats,
  saveBillingNotificationConfig,
} from '@/services/dataproxy'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'
import { queryFeiShuGroupList } from '@/services/fact-monitor/definition'

const oldLink = location.origin + '/event-query/detailsView?eventId='

const STAT_UNIT_OPTIONS = [
  { label: '天', value: 'DAY' },
  { label: '周', value: 'WEEK' },
  { label: '月', value: 'MONTH' },
]

const STAT_PERIOD_OPTIONS = {
  DAY: [
    { label: '过去7天', value: 'last_7days' },
    { label: '过去15天', value: 'last_15days' },
    { label: '过去30天', value: 'last_30days' },
  ],
  WEEK: [
    { label: '过去7周', value: 'last_7weeks' },
    { label: '过去14周', value: 'last_14weeks' },
    { label: '过去28周', value: 'last_28weeks' },
  ],
  MONTH: [
    { label: '过去6个月', value: 'last_6months' },
    { label: '过去12个月', value: 'last_12months' },
  ],
}

const CHART_SERIES_CONFIG = [
  { name: '计费量', key: 'billingCount' }, //不抽样
  { name: '总费用', key: 'billingAmount' }, //不抽样
  { name: '外查成功量', key: 'externalSuccessCount', sampleType: 'QUERY_SUCCESS' },
  { name: '外查失败量', key: 'externalFailedCount', sampleType: 'QUERY_MISS' },
]

const hasConditionValue = (value) => typeof value === 'string' && value.trim().length > 0

const flattenThresholdEntries = (value, prefix = '') => {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => flattenThresholdEntries(item, `${prefix}[${index}]`))
  }
  if (typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => {
      const path = prefix ? `${prefix}.${key}` : key
      return flattenThresholdEntries(item, path)
    })
  }
  return [{ path: prefix.toLowerCase(), value }]
}

const formatPercentValue = (value) => {
  if (value === null || value === undefined || value === '') return ''
  const num = Number(value)
  if (!Number.isNaN(num)) {
    const percentValue = num > 0 && num < 1 ? num * 100 : num
    const normalized = Number.isInteger(percentValue)
      ? String(percentValue)
      : percentValue.toFixed(2).replace(/\.?0+$/, '')
    return `${normalized}%`
  }
  const text = String(value).trim()
  if (!text) return ''
  return text.includes('%') ? text : `${text}%`
}

const buildBillingConditionText = (thresholdBody) => {
  const entries = flattenThresholdEntries(thresholdBody)
  const percentValue =
    entries.find(({ path }) => /(rate|ratio|percent|pct|up|down|rise|fall|float|fluctuation|change)/i.test(path))
      ?.value ?? 20
  return `服务外查成功量 较前一天上浮/下降${formatPercentValue(percentValue)}`
}

export default withNavigation(function Detail({ query }) {
  const { ruleNo = '' } = query
  const [form] = Form.useForm()
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const [statUnit, setStatUnit] = useState('DAY')
  const [statPeriod, setStatPeriod] = useState('last_7days')
  const [allUser, setAllUser] = useState([])
  const [fsGroupOptions, setFsGroupOptions] = useState([])
  const [baseInfo, setBaseInfo] = useState({})
  const [chartData, setChartData] = useState({
    dates: [],
    billingCount: [],
    billingAmount: [],
    externalSuccessCount: [],
    externalFailedCount: [],
  })

  const buildBaseParams = useCallback(
    () => ({
      thirdPartyDataSourceName: ruleNo,
      serviceId: query?.serviceId,
      productName: query?.thirdPartyProductName,
      region: query?.region,
    }),
    [query?.region, query?.serviceId, query?.thirdPartyProductName, ruleNo]
  )

  const buildStatsParams = useCallback(
    () => ({
      ...buildBaseParams(),
      unit: statUnit,
      period: statPeriod,
    }),
    [buildBaseParams, statPeriod, statUnit]
  )

  const handleBarClick = useCallback(
    async (seriesName, date, value, seriesIndex) => {
      if (!ruleNo) return
      const sampleType = CHART_SERIES_CONFIG[seriesIndex]?.sampleType
      if (!sampleType) return
      try {
        const reqData = {
          ...buildBaseParams(),
          ts: date,
          type: sampleType,
        }
        const { body,code ,message:msg} = await billingSample(reqData)
        if (code !== '0') {
          message.warning(msg)
          return
        }
        const eventId = body?.eventId || ''
        if (!eventId) {
          message.warning('暂无抽样数据')
          return
        }
        Modal.info({
          title: '抽样',
          okText: '确定',
          content: (
            <div>
              <Typography.Link href={oldLink + eventId} target="_blank">
                {eventId}
              </Typography.Link>
            </div>
          ),
        })
      } catch (error) {
        message.error('获取抽样数据失败')
      }
    },
    [buildBaseParams, ruleNo]
  )
  const handleBarClickRef = useRef(handleBarClick)
  handleBarClickRef.current = handleBarClick

  const customFilterOption = (inputValue, option) => {
    const v = inputValue?.toLowerCase() || ''
    return (
      option?.label?.toLowerCase?.()?.includes?.(v) ||
      String(option?.value ?? '')
        .toLowerCase()
        .includes(v)
    )
  }

  const handleSaveNotification = async () => {
    try {
      const values = await form.validateFields()
      const payload = {
        ...values,
        serviceId: query?.serviceId,
        subServiceId: ruleNo,
        productName: query?.thirdPartyProductName,
      }
      const res = await saveBillingNotificationConfig(payload)
      if (res?.code === '0') {
        message.success('保存成功')
        return
      }
      message.error(res?.message || '保存失败')
    } catch (error) {
      if (error?.errorFields) return
      message.error('保存失败')
    }
  }

  const fetchDetailData = useCallback(async () => {
    if (!ruleNo) {
      setBaseInfo({})
      form.resetFields()
      return
    }
    try {
      const { body } = await getBillingServiceDetails({
        ...buildBaseParams(),
        unit: 'DAY',
        period: 'last_7days',
      })
      setBaseInfo(body?.billingServiceInfo || {})

      const monitorNotificationConfig = body?.monitorNotificationConfig || {}
      let defaultCondition = monitorNotificationConfig?.condition
      if (!hasConditionValue(defaultCondition)) {
        try {
          const thresholdRes = await getBillingAlertThreshold()
          defaultCondition = buildBillingConditionText(thresholdRes?.body)
        } catch (e) {
          defaultCondition = ''
        }
      }
      form.setFieldsValue({
        ...monitorNotificationConfig,
        condition: hasConditionValue(defaultCondition) ? defaultCondition : undefined,
      })
    } catch (error) {
      setBaseInfo({})
      message.error('获取计费详情失败')
    }
  }, [buildBaseParams, form, ruleNo])

  const fetchChartData = useCallback(async () => {
    if (!ruleNo) {
      setChartData({
        dates: [],
        billingCount: [],
        billingAmount: [],
        externalSuccessCount: [],
        externalFailedCount: [],
      })
      return
    }
    try {
      const { body } = await queryBillingStats(buildStatsParams())
      const rows = [...(body || [])].sort(
        (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()
      )
      setChartData({
        dates: rows.map((item) => item.time || '-'),
        billingCount: rows.map((item) => item.billingCount ?? 0),
        billingAmount: rows.map((item) => item.billingAmount ?? 0),
        externalSuccessCount: rows.map((item) => item.externalSuccessCount ?? 0),
        externalFailedCount: rows.map((item) => item.externalFailedCount ?? 0),
      })
    } catch (error) {
      setChartData({
        dates: [],
        billingCount: [],
        billingAmount: [],
        externalSuccessCount: [],
        externalFailedCount: [],
      })
      message.error('获取计费图表数据失败')
    }
  }, [buildStatsParams, ruleNo])

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const monitorRes = await getMonitorEnum()
        setAllUser(monitorRes?.body?.allUser || [])
        const fsRes = await queryFeiShuGroupList()
        const groups = (fsRes?.body || []).map((g) => ({ value: g.groupId, label: g.groupName }))
        setFsGroupOptions(groups)
      } catch (e) {
        console.error(e)
      }
    }
    loadOptions()
  }, [])

  useEffect(() => {
    fetchDetailData()
  }, [fetchDetailData])

  useEffect(() => {
    fetchChartData()
  }, [fetchChartData])

  useEffect(() => {
    if (!chartRef.current) return
    const chart = (chartInstanceRef.current = echarts.init(chartRef.current))
    chart.on('click', (params) => {
      if (params.componentSubType === 'bar') {
        handleBarClickRef.current(params.seriesName, params.name, params.value, params.seriesIndex)
      }
    })
    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
      chartInstanceRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!chartInstanceRef.current) return
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      legend: {
        data: CHART_SERIES_CONFIG.map((item) => item.name),
        bottom: 0,
        itemGap: 24,
        textStyle: { fontSize: 12 },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: 48,
        top: 48,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: chartData.dates,
        axisLabel: {
          formatter: (value) => value,
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: { fontSize: 12 },
      },
      series: CHART_SERIES_CONFIG.map((item) => ({
        name: item.name,
        type: 'bar',
        data: chartData[item.key],
      })),
    }
    chartInstanceRef.current.setOption(option, true)
  }, [chartData])

  const periodOptions = STAT_PERIOD_OPTIONS[statUnit] || STAT_PERIOD_OPTIONS.DAY

  return (
    <div>
      <Card title="基本信息" variant="borderless">
        <ProDescriptions
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={baseInfo}
          column={3}
          columns={[
            {
              title: '三方数据源名称',
              dataIndex: 'thirdPartyDataSourceName',
              copyable: true,
            },
            {
              title: '三方数据源描述',
              dataIndex: 'thirdPartyDataSourceDesc',
              ellipsis: true,
            },
            {
              title: '三方产品名称',
              dataIndex: 'thirdPartyProductName',
            },
            {
              title: '产品码',
              dataIndex: 'productCode',
            },
            {
              title: '风控服务名称',
              dataIndex: 'serviceId',
            },
            {
              title: '三方产品标识',
              dataIndex: 'thirdPartyProductMark',
            },
          ]}
        />
      </Card>
      <Card title="计费统计信息" variant="borderless">
        <Space direction="vertical" size="middle" className="w-full">
          <div className="flex flex-wrap justify-end items-center gap-2">
            <Space>
              <Typography.Text>统计单位:</Typography.Text>
              <Select
                value={statUnit}
                onChange={(v) => {
                  setStatUnit(v)
                  setStatPeriod(STAT_PERIOD_OPTIONS[v][0].value)
                }}
                options={STAT_UNIT_OPTIONS}
                className="w-[100px]"
              />
              <Typography.Text>统计周期:</Typography.Text>
              <Select
                value={statPeriod}
                onChange={setStatPeriod}
                options={periodOptions}
                className="w-[140px]"
              />
            </Space>
          </div>
          <div ref={chartRef} className="w-full h-[320px]" />
        </Space>
      </Card>
      <Card title="告警通知" variant="borderless">
        <Form form={form} labelCol={{ span: 2 }} wrapperCol={{ span: 12 }}>
          <Row>
            <Col span={24}>
              <Form.Item
                name="condition"
                label="告警条件"
                rules={[{ required: true, message: '请输入告警条件' }]}>
                <Input placeholder="请输入告警条件" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name={['notificationConfig', 'alertPersonnel']} label="告警人群">
                <Select
                  mode="multiple"
                  placeholder="请选择告警人群"
                  options={allUser}
                  filterOption={customFilterOption}
                  showSearch
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name={['notificationConfig', 'alertFeishuGroups']} label="告警飞书群">
                <Select
                  mode="multiple"
                  placeholder="请选择告警飞书群"
                  options={fsGroupOptions}
                  filterOption={customFilterOption}
                  showSearch
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item wrapperCol={{ offset: 2, span: 22 }}>
                <Button type="primary" onClick={handleSaveNotification}>
                  保存
                </Button>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>
    </div>
  )
})
