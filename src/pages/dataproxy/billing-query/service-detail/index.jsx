/*
 * 计费服务详情：基本信息 + 调用量与计费量看板 + 告警配置 + 限额限次配置。
 */
import { DownOutlined, RightOutlined } from '@ant-design/icons'
import { Card, Col, DatePicker, message, Row, Select, Space, Typography } from 'antd'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'

import { withNavigation } from '@/components/BasePage'
import { predicates } from '@/components/Condition/service'
import EventSampleModal from '@/components/EventSampleModal'
import {
  getBillingConfig,
  getBillingDashboardBasicInfo,
  queryBillingGraphData,
  queryBillingGraphSample,
} from '@/services/dataproxy'

import ConfigTabs from './ConfigTabs'
import {
  allBillingItemId,
  ALL_STATISTICS_LABEL,
  ALL_STATISTICS_VALUE,
  AMOUNT_SERIES_KEY,
  INVOCATION_SERIES,
  MAX_RANGE_DAYS,
  RANGE_PRESETS,
  SUMMARY_CARDS,
} from './constants'
import {
  COUNT_PERIOD_OPTIONS,
  CURRENCY_OPTIONS,
  MAX_UNIT_PRICE_DECIMALS,
  PRICING_FIXED,
  PRICING_NONE,
  PRICING_TIERED,
} from '@/pages/dataproxy/billing-query/config/check'
import { fromBillingConfigBody } from '@/pages/dataproxy/billing-query/config/utils'

import './index.scss'

const { RangePicker } = DatePicker

const currencyLabel = (currency) =>
  CURRENCY_OPTIONS.find((item) => item.value === currency)?.label || currency || '-'

const periodLabel = (value) =>
  COUNT_PERIOD_OPTIONS.find((item) => item.value === value)?.label || value || '-'

/** 顶部卡片：费用保留两位小数，计数按千分位 */
const formatNumber = (value) => {
  if (value == null) return '-'
  const num = Number(value)
  if (!Number.isFinite(num)) return '-'
  return Number.isInteger(num)
    ? num.toLocaleString('zh-CN')
    : num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/**
 * 费用曲线上的点与 tooltip：按原值展示，最多 6 位小数。
 * 单价可以配到 6 位小数（如 0.00133），固定两位会把这类费用显示成 0.00。
 */
const formatFee = (value) => {
  if (value == null || value === '') return '-'
  const num = Number(value)
  if (!Number.isFinite(num)) return '-'
  // 去掉 toFixed 补出来的末尾 0
  return String(Number(num.toFixed(MAX_UNIT_PRICE_DECIMALS)))
}

/** 计费规则摘要：固定金额给单价，阶梯给各档区间与单价；入参是计费配置的表单结构 */
const describeRule = (rule, currency) => {
  if (!rule) return ''
  const period = periodLabel(rule.countPeriod)
  if (rule.pricing === PRICING_NONE) return `暂不配置金额 · ${period}`
  if (rule.pricing === PRICING_TIERED) {
    const tiers = (rule.tiers || [])
      .map((tier) => {
        const hasEnd = tier?.end != null && String(tier.end).trim() !== ''
        const range = hasEnd ? `${tier.start}–${tier.end} 次` : `${tier.start} 次及以上`
        return `${range}：${tier.price} ${currency || ''}`.trim()
      })
      .join('；')
    return `阶梯 ${tiers} · ${period}`
  }
  return `固定 ${rule.fixedPrice} ${currency || ''} / 次 · ${period}`.replace(/\s+/g, ' ')
}

/** 规则生效区间，含起止日 */
const describeRuleRange = (rule, index) =>
  `规则 ${index + 1}：${String(rule?.effectiveStart ?? '').slice(0, 10)} 至 ${String(
    rule?.effectiveEnd ?? ''
  ).slice(0, 10)}`

const PREDICATE_LABEL = predicates.reduce((acc, item) => ({ ...acc, [item.value]: item.desc }), {})

/** 空／非空没有右值 */
const NO_VALUE_PREDICATES = ['IS_NULL', 'IS_NOT_NULL']

/**
 * 计费条件摘要：逐条列出再附运算表达式，没有条件就是全部事件。
 * 条件编号用后端存的 id（a、b…），和 expr 里引用的标识对得上。
 */
const describeScope = (scope) => {
  const conditions = scope?.conditions || []
  if (!conditions.length) return '全部事件'
  const rows = conditions.map((item) => {
    const predicate = PREDICATE_LABEL[item.predicate] || item.predicate || ''
    const value = NO_VALUE_PREDICATES.includes(item.predicate)
      ? ''
      : ` ${item.values_type === 'EXPR' ? '表达式 ' : ''}${item.values_value ?? ''}`
    return `${item.id}. ${item.field_value} ${predicate}${value}`.trim()
  })
  const expr = scope.expr || conditions.map((item) => item.id).join(' && ')
  return `${rows.join('；')}；运算：${expr}`
}

function ServiceDetail({ query }) {
  const {
    ruleNo = '',
    serviceId = '',
    thirdPartyProductName = '',
    // 列表接口才有的字段，由入口链接带过来
    thirdPartyDataSourceDesc = '',
    productCode = '',
    thirdPartyProductMark = '',
  } = query || {}

  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const amountChartRef = useRef(null)
  const amountChartInstanceRef = useRef(null)

  const [billingConfig, setBillingConfig] = useState({
    pricingRules: [],
    statisticsItems: [],
    billingScope: null,
  })
  const [dashboard, setDashboard] = useState({ billingVisible: false, basicInfo: {} })
  // 统计周期默认当天，接口按分钟出点、跨度最多 7 天
  const [dateRange, setDateRange] = useState([dayjs().startOf('day'), dayjs()])
  const [statisticsKey, setStatisticsKey] = useState(ALL_STATISTICS_VALUE)
  const [graph, setGraph] = useState({ series: {}, summary: {} })
  const [sampleModal, setSampleModal] = useState({ open: false, samples: [] })
  const [billingInfoOpen, setBillingInfoOpen] = useState(false)

  const baseParams = useMemo(
    () => ({
      thirdPartyDataSourceName: ruleNo,
      serviceId,
      productName: thirdPartyProductName,
    }),
    [ruleNo, serviceId, thirdPartyProductName]
  )

  /** 看板接口统一用计费项 ID：「全部」传 {serviceId}_item_ALL */
  const billingItemId = useMemo(
    () =>
      statisticsKey === ALL_STATISTICS_VALUE ? allBillingItemId(serviceId) : statisticsKey,
    [serviceId, statisticsKey]
  )

  const basic = dashboard.basicInfo || {}
  const billingVisible = Boolean(dashboard.billingVisible)
  const serviceCurrency = basic.currency || null
  const hasRuleToday = Boolean(basic.pricingType)

  const amountConfigured = useMemo(() => {
    const rules = billingConfig.pricingRules || []
    if (!rules.length) return billingVisible
    return rules.some((rule) => rule?.pricing !== PRICING_NONE)
  }, [billingConfig.pricingRules, billingVisible])

  /** 统计项筛选：系统默认「全部」+ 已配置统计项 */
  const statisticsOptions = useMemo(
    () => [
      { label: ALL_STATISTICS_LABEL, value: ALL_STATISTICS_VALUE },
      ...(billingConfig.statisticsItems || []).map((item) => ({
        label: item.name,
        value: item.billingItemId || item.name,
      })),
    ],
    [billingConfig.statisticsItems]
  )

  const visibleSummaryCards = useMemo(
    () => SUMMARY_CARDS.filter((card) => amountConfigured || !card.needBilling),
    [amountConfigured]
  )

  /** 配了金额只画计费量；没配金额时退回总调用量，图表不会空 */
  const invocationSeries = useMemo(
    () =>
      INVOCATION_SERIES.filter((item) =>
        amountConfigured ? item.needBilling : !item.needBilling
      ),
    [amountConfigured]
  )

  /** 点击数据点抽样：取这一分钟最多 3 个事件 ID */
  const openSample = useCallback(
    async (seriesName, timestamp, value) => {
      if (!seriesName || !timestamp) return
      // 文档建议只在点的值大于 0 时抽样
      if (!Number(value)) {
        message.info('该时间点没有调用，无需抽样')
        return
      }
      try {
        const { body, code, message: msg } = await queryBillingGraphSample({
          id: billingItemId,
          sampleTime: dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss'),
          seriesName,
        })
        if (code !== '0') {
          message.warning(msg || '获取抽样数据失败')
          return
        }
        const samples = body?.samples || []
        if (!samples.length) {
          message.warning('该时间点暂无抽样事件')
          return
        }
        setSampleModal({ open: true, samples })
      } catch (error) {
        message.error('获取抽样数据失败')
      }
    },
    [billingItemId]
  )

  /** echarts 的事件回调拿不到最新闭包，用 ref 透传 */
  const invocationClickRef = useRef(null)
  invocationClickRef.current = (seriesIndex, timestamp, value) =>
    openSample(invocationSeries[seriesIndex]?.seriesName, timestamp, value)

  const amountClickRef = useRef(null)
  amountClickRef.current = (timestamp, value) =>
    openSample(AMOUNT_SERIES_KEY, timestamp, value)

  /** 计费规则、计费条件、统计项都来自计费配置 */
  useEffect(() => {
    if (!serviceId) return
    const loadConfig = async () => {
      try {
        const res = await getBillingConfig({ serviceId })
        setBillingConfig(fromBillingConfigBody(res?.body))
      } catch (error) {
        setBillingConfig({ pricingRules: [], statisticsItems: [], billingScope: null })
      }
    }
    loadConfig()
  }, [serviceId])

  /** 基本信息：今天生效的规则、本阶梯周期累计计费量与当前档位 */
  useEffect(() => {
    if (!serviceId) return
    const loadBasicInfo = async () => {
      try {
        const { body, code, message: msg } = await getBillingDashboardBasicInfo({ billingItemId })
        if (code !== '0') {
          message.warning(msg || '获取看板基本信息失败')
          setDashboard({ billingVisible: false, basicInfo: {} })
          return
        }
        setDashboard({
          billingVisible: Boolean(body?.billingVisible),
          basicInfo: body?.basicInfo || {},
        })
      } catch (error) {
        setDashboard({ billingVisible: false, basicInfo: {} })
      }
    }
    loadBasicInfo()
  }, [serviceId, billingItemId])

  /** 看板图表：每分钟一个点，三条曲线 + 三个合计 */
  useEffect(() => {
    if (!serviceId) return
    const loadGraph = async () => {
      try {
        const { body, code, message: msg } = await queryBillingGraphData({
          id: billingItemId,
          startTime: dateRange?.[0]?.format('YYYY-MM-DD HH:mm'),
          endTime: dateRange?.[1]?.format('YYYY-MM-DD HH:mm'),
        })
        if (code !== '0') {
          message.warning(msg || '获取看板图表失败')
          setGraph({ series: {}, summary: {} })
          return
        }
        const series = {}
        const summary = {}
        ;(body || []).forEach((item) => {
          if (item?.dataType === 'summary') {
            summary[item.seriesName] = item.data?.[0]?.[1] ?? 0
          } else {
            series[item.seriesName] = item.data || []
          }
        })
        setGraph({ series, summary })
      } catch (error) {
        setGraph({ series: {}, summary: {} })
        message.error('获取看板图表失败')
      }
    }
    loadGraph()
  }, [serviceId, billingItemId, dateRange])

  useEffect(() => {
    if (!chartRef.current) return
    const chart = (chartInstanceRef.current = echarts.init(chartRef.current))
    chart.on('click', (params) => {
      const [timestamp, value] = params.value || []
      invocationClickRef.current?.(params.seriesIndex, timestamp, value)
    })
    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
      chartInstanceRef.current = null
    }
  }, [])

  /** 费用趋势图只在有规则配了金额时挂载 */
  useEffect(() => {
    if (!amountConfigured || !amountChartRef.current) return
    const chart = (amountChartInstanceRef.current = echarts.init(amountChartRef.current))
    chart.on('click', (params) => {
      const [timestamp, value] = params.value || []
      amountClickRef.current?.(timestamp, value)
    })
    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
      amountChartInstanceRef.current = null
    }
  }, [amountConfigured])

  useEffect(() => {
    if (!chartInstanceRef.current) return
    chartInstanceRef.current.setOption(
      {
        tooltip: { trigger: 'axis' },
        legend: {
          data: invocationSeries.map((item) => item.name),
          bottom: 0,
          itemGap: 24,
          textStyle: { fontSize: 12 },
        },
        grid: { left: '3%', right: '4%', bottom: 40, top: 24, containLabel: true },
        xAxis: { type: 'time' },
        yAxis: { type: 'value', minInterval: 1, axisLabel: { fontSize: 12 } },
        series: invocationSeries.map((item) => ({
          name: item.name,
          type: 'line',
          smooth: true,
          showSymbol: true,
          data: graph.series[item.seriesName] || [],
        })),
      },
      true
    )
  }, [graph, invocationSeries])

  useEffect(() => {
    if (!amountChartInstanceRef.current) return
    const name = `总费用${serviceCurrency ? `（${serviceCurrency}）` : ''}`
    amountChartInstanceRef.current.setOption(
      {
        // 单价可能有 6 位小数，费用按原值展示，不固定两位
        tooltip: { trigger: 'axis', valueFormatter: formatFee },
        legend: { data: [name], bottom: 0, textStyle: { fontSize: 12 } },
        grid: { left: '3%', right: '4%', bottom: 40, top: 24, containLabel: true },
        xAxis: { type: 'time' },
        yAxis: { type: 'value', axisLabel: { fontSize: 12, formatter: formatFee } },
        series: [
          {
            name,
            type: 'line',
            smooth: true,
            areaStyle: {},
            data: graph.series[AMOUNT_SERIES_KEY] || [],
          },
        ],
      },
      true
    )
  }, [graph, serviceCurrency])

  /** 统计周期受接口限制，最多 7 天 */
  const handleRangeChange = (value) => {
    if (!value?.[0] || !value?.[1]) return
    if (value[1].diff(value[0], 'day', true) > MAX_RANGE_DAYS) {
      message.warning(`统计周期最多 ${MAX_RANGE_DAYS} 天`)
      return
    }
    setDateRange(value)
  }

  /** 单笔金额：固定给单价，阶梯给当前档位 */
  const amountText = () => {
    if (!hasRuleToday) return '今日无生效规则'
    if (basic.pricingType === PRICING_FIXED) {
      return `${basic.unitPrice ?? '-'} ${serviceCurrency || ''} / 次`.trim()
    }
    if (basic.pricingType === PRICING_TIERED) {
      if (basic.currentTierNo == null) return '阶梯计价'
      return `第 ${basic.currentTierNo} 档 · ${basic.currentTierUnitPrice} ${
        serviceCurrency || ''
      } / 次`.trim()
    }
    return '暂不配置金额'
  }

  const renderBaseInfo = () => (
    <Card title="基本信息" variant="borderless">
      {/* 身份字段常显，排版对齐原型的 3 列网格 */}
      <ProDescriptions
        labelStyle={{ width: '120px', justifyContent: 'flex-end' }}
        column={3}
        dataSource={{
          thirdPartyDataSourceName: ruleNo || '-',
          thirdPartyDataSourceDesc: thirdPartyDataSourceDesc || '-',
          thirdPartyProductName: thirdPartyProductName || '-',
          productCode: productCode || '-',
          serviceId: serviceId || '-',
          thirdPartyProductMark: thirdPartyProductMark || '-',
        }}
        columns={[
          { title: '三方数据源名称', dataIndex: 'thirdPartyDataSourceName', copyable: true },
          { title: '三方数据源描述', dataIndex: 'thirdPartyDataSourceDesc', ellipsis: true },
          { title: '三方产品名称', dataIndex: 'thirdPartyProductName' },
          { title: '产品码', dataIndex: 'productCode' },
          { title: '风控服务名称', dataIndex: 'serviceId' },
          { title: '三方产品标识', dataIndex: 'thirdPartyProductMark' },
        ]}
      />

      {/* 计费信息可折叠；币种与单笔金额只在有规则配了金额时展示 */}
      <div className="billing-info-toggle" onClick={() => setBillingInfoOpen((open) => !open)}>
        {billingInfoOpen ? <DownOutlined /> : <RightOutlined />}
        <span className="billing-info-toggle-text">计费信息</span>
      </div>
      {billingInfoOpen && (
        <ProDescriptions
          labelStyle={{ width: '120px', justifyContent: 'flex-end' }}
          column={3}
          dataSource={{
            currency: serviceCurrency,
            amount: amountText(),
            rules:
              (billingConfig.pricingRules || [])
                .map((rule) => describeRule(rule, rule.currency || serviceCurrency))
                .join('；') || '-',
            ruleStatus: `${(billingConfig.pricingRules || []).length} 条规则 · 按日期生效`,
            ruleRange: (billingConfig.pricingRules || []).map(describeRuleRange).join('；') || '-',
            scope: describeScope(billingConfig.billingScope),
            statistics: [
              `${ALL_STATISTICS_LABEL}（系统）`,
              ...(billingConfig.statisticsItems || []).map((item) => item.name),
            ].join('；'),
          }}
          columns={[
            ...(amountConfigured
              ? [
                  {
                    title: '计费币种',
                    dataIndex: 'currency',
                    render: (_, entity) => (
                      <span className="billing-currency-tag">
                        {currencyLabel(entity.currency)}
                      </span>
                    ),
                  },
                  {
                    title: basic.pricingType === PRICING_TIERED ? '当前阶梯' : '单笔金额',
                    dataIndex: 'amount',
                  },
                ]
              : []),
            { title: '计费规则', dataIndex: 'rules', span: 2 },
            { title: '规则状态', dataIndex: 'ruleStatus' },
            { title: '计费条件', dataIndex: 'scope' },
            { title: '规则生效区间', dataIndex: 'ruleRange' },
            { title: '计费统计项', dataIndex: 'statistics' },
          ]}
        />
      )}
    </Card>
  )

  const renderDashboard = () => (
    <Card title="调用量与计费量" variant="borderless">
      <Space direction="vertical" size="middle" className="w-full">
        <div className="flex flex-wrap justify-start items-center gap-2">
          <Space wrap>
            <Typography.Text>统计周期:</Typography.Text>
            <RangePicker
              showTime={{ format: 'HH:mm' }}
              format="YYYY-MM-DD HH:mm"
              allowClear={false}
              presets={RANGE_PRESETS}
              value={dateRange}
              onChange={handleRangeChange}
            />
            <Typography.Text>计费统计项:</Typography.Text>
            <Select
              value={statisticsKey}
              onChange={setStatisticsKey}
              options={statisticsOptions}
              className="w-[160px]"
            />
          </Space>
        </div>
        <Typography.Text type="secondary">
          按分钟出点，统计周期最多 {MAX_RANGE_DAYS} 天；总调用量始终是「全部」的调用量，切换统计项不变；看板筛选不继承到告警或限额限次。
        </Typography.Text>

        {/* 数字卡片：总费用／计费量／总调用量，取合计值 */}
        <Row gutter={16}>
          {visibleSummaryCards.map((card) => (
            <Col key={card.key} span={8}>
              <Card size="small" className="billing-summary-card">
                <div className="billing-summary-head">
                  <span className="billing-summary-title">{card.title}</span>
                </div>
                <div className="billing-summary-value">
                  {formatNumber(graph.summary[card.key])}
                  <span className="billing-summary-unit">
                    {card.key === AMOUNT_SERIES_KEY ? serviceCurrency || '' : card.unit}
                  </span>
                </div>
                <Typography.Text type="secondary">{card.help}</Typography.Text>
              </Card>
            </Col>
          ))}
        </Row>

        {amountConfigured && (
          <Card size="small" title={`费用趋势${serviceCurrency ? ` · ${serviceCurrency}` : ''}`}>
            <div ref={amountChartRef} className="w-full h-[280px]" />
            <Typography.Text type="secondary">
              点击数据点，抽样查看对应时间段的计费事件
            </Typography.Text>
          </Card>
        )}

        {/* 调用趋势：配了金额画计费量，否则画总调用量 */}
        <Card size="small" title="调用趋势 · 次">
          <div ref={chartRef} className="w-full h-[280px]" />
          <Typography.Text type="secondary">
            点击{invocationSeries.map((item) => item.name).join(' / ')}数据点，查看对应事件抽样
          </Typography.Text>
        </Card>
      </Space>
    </Card>
  )

  return (
    <div>
      {renderBaseInfo()}
      {renderDashboard()}
      <ConfigTabs
        baseParams={baseParams}
        statisticsOptions={statisticsOptions}
        amountConfigured={amountConfigured}
        currency={serviceCurrency}
      />
      <EventSampleModal
        open={sampleModal.open}
        samples={sampleModal.samples}
        onClose={() => setSampleModal({ open: false, samples: [] })}
      />
    </div>
  )
}

export default withNavigation(ServiceDetail)
