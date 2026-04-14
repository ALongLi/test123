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
import BaseInfo from '@/pages/dataproxy/components/base-info'
import { withNavigation } from '@/components/BasePage'
import { eventSample, getServiceDetails, saveNotificationConfig } from '@/services/dataproxy'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'
import { queryFeiShuGroupList } from '@/services/fact-monitor/definition'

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
let oldLink = location.origin + '/event-query/detailsView?eventId='

const CHART_SERIES_CONFIG = [
  { name: '服务查询量(成功)', key: 'success', sampleType: 'successQueryCount' },
  { name: '命中缓存量', key: 'cache', sampleType: 'cacheHitCount' },
  { name: '外查成功量', key: 'externalSuccess', sampleType: 'externalSuccessCount' },
  { name: '外查失败量', key: 'externalFail', sampleType: 'externalFailCount' },
]

export default withNavigation(function Detail({ query }) {
  const { ruleNo = '', ruleVersion = '', configId = '' } = query
  const [form] = Form.useForm()
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const initNotifyRef = useRef(false)
  const [statUnit, setStatUnit] = useState('DAY')
  const [statPeriod, setStatPeriod] = useState('last_7days')
  const [allUser, setAllUser] = useState([])
  const [fsGroupOptions, setFsGroupOptions] = useState([])
  const [chartData, setChartData] = useState({
    dates: [],
    success: [],
    cache: [],
    externalSuccess: [],
    externalFail: [],
  })

  const handleBarClick = useCallback(
    async (seriesName, date, value, seriesIndex) => {
      if (!ruleNo) return
      const sampleType = CHART_SERIES_CONFIG[seriesIndex]?.sampleType
      try {
        const reqData = {
          serviceId: ruleNo,
          timeStamp: date,
          type: sampleType,
        }
        if (query?.region) {
          reqData.region = query.region
        }
        const { body } = await eventSample(reqData)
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
              <div className="text-base font-medium mb-4">事件</div>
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
    [query?.region, ruleNo]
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
        serviceId: ruleNo,
        ...values,
      }
      const res = await saveNotificationConfig(payload)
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

  const fetchChartData = useCallback(async () => {
    if (!ruleNo) {
      setChartData({
        dates: [],
        success: [],
        cache: [],
        externalSuccess: [],
        externalFail: [],
      })
      return
    }
    try {
      const { body } = await getServiceDetails({
        serviceId: ruleNo,
        unit: statUnit,
        period: statPeriod,
      })
      const details = [...(body?.statsDetailsList || [])].sort(
        (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()
      )
      setChartData({
        dates: details.map((item) => item.time || '-'),
        success: details.map((item) => item.successQueryCount ?? 0),
        cache: details.map((item) => item.cacheHitCount ?? 0),
        externalSuccess: details.map((item) => item.externalSuccessCount ?? 0),
        externalFail: details.map((item) => item.externalFailCount ?? 0),
      })
      if (!initNotifyRef.current) {
        const rawCondition = body?.notificationConfig?.condition
        const condition =
          typeof rawCondition === 'string'
            ? rawCondition
            : rawCondition
              ? JSON.stringify(rawCondition)
              : ''
        form.setFieldsValue({
          notificationConfig: {
            alertPersonnel: body?.notificationConfig?.notificationConfig?.alertPersonnel || [],
            alertFeishuGroups:
              body?.notificationConfig?.notificationConfig?.alertFeishuGroups || [],
          },
          condition,
        })
        initNotifyRef.current = true
      }
    } catch (error) {
      setChartData({
        dates: [],
        success: [],
        cache: [],
        externalSuccess: [],
        externalFail: [],
      })
      message.error('获取调用统计信息失败')
    }
  }, [form, ruleNo, statPeriod, statUnit])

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
        key: item.key,
        type: 'bar',
        data: chartData[item.key],
      })),
    }
    chartInstanceRef.current.setOption(option, true)
  }, [chartData])

  const periodOptions = STAT_PERIOD_OPTIONS[statUnit] || STAT_PERIOD_OPTIONS.DAY

  return (
    <div>
      <BaseInfo ruleNo={configId} ruleVersion={ruleVersion} />

      <Card title="调用统计信息" variant="borderless">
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
        <Form form={form} labelCol={{ span: 2 }} wrapperCol={{ span: 16 }}>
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
