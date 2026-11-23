/*
 * 计费服务详情：基本信息 + 调用量与计费量看板 + 告警配置 + 限额限次配置。
 * 入口在计费查询列表页的「计费详情」；原 bill/detail 页面保留不动。
 */
import { Button, Card, Col, DatePicker, message, Modal, Row, Select, Space, Typography } from 'antd'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'

import { withNavigation } from '@/components/BasePage'
import {
  billingSample,
  getBillingConfig,
  getBillingServiceDetails,
  getStatsEnums,
  queryBillingStats,
} from '@/services/dataproxy'

import ConfigTabs from './ConfigTabs'
import {
  ALL_STATISTICS_LABEL,
  ALL_STATISTICS_VALUE,
  AMOUNT_SERIES_KEY,
  DEFAULT_STAT_UNIT,
  INVOCATION_SERIES,
  isAmountConfigured,
  RANGE_PRESETS,
  STAT_UNIT_OPTIONS,
  SUMMARY_CARDS,
} from './constants'
import {
  COUNT_PERIOD_OPTIONS,
  CURRENCY_OPTIONS,
  PRICING_NONE,
  PRICING_TIERED,
} from '@/pages/dataproxy/billing-query/config/check'
import { fromBillingConfigBody } from '@/pages/dataproxy/billing-query/config/utils'

import './index.scss'

const { RangePicker } = DatePicker
const eventDetailLink = `${location.origin}/event-query/detailsView?eventId=`

/** 币种展示成「CNY 人民币」 */
const currencyLabel = (currency) =>
  CURRENCY_OPTIONS.find((item) => item.value === currency)?.label || currency || '-'

/** 费用保留两位小数，计数按千分位 */
const formatNumber = (value) => {
  if (value == null) return '-'
  const num = Number(value)
  if (!Number.isFinite(num)) return '-'
  return Number.isInteger(num)
    ? num.toLocaleString('zh-CN')
    : num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const periodLabel = (period) =>
  COUNT_PERIOD_OPTIONS.find((item) => item.value === period)?.label || period || '-'

/**
 * 基本信息里的金额展示：取当天命中的那条规则，没有命中则取第一条。
 * 阶梯模式额外给出当前阶梯（按本周期已用计费量落在哪一档）。
 */
const resolveCurrentRule = (pricingRules = []) => {
  if (!pricingRules.length) return null
  const today = dayjs().format('YYYY-MM-DD')
  const hit = pricingRules.find((rule) => {
    const start = String(rule?.effectiveStart ?? '').slice(0, 10)
    const end = String(rule?.effectiveEnd ?? '').slice(0, 10)
    return start && end && start <= today && today <= end
  })
  return hit || pricingRules[0]
}

const resolveCurrentTier = (rule, billingCount) => {
  if (rule?.pricing !== PRICING_TIERED || !Array.isArray(rule?.tiers)) return null
  if (billingCount == null) return null
  const count = Number(billingCount)
  if (!Number.isFinite(count)) return null
  const index = rule.tiers.findIndex((tier) => {
    const start = Number(tier?.start ?? 0)
    const hasEnd = tier?.end !== null && tier?.end !== undefined && String(tier.end).trim() !== ''
    const end = hasEnd ? Number(tier.end) : Infinity
    return count >= start && count <= end
  })
  if (index < 0) return null
  const tier = rule.tiers[index]
  const endText =
    tier?.end === null || tier?.end === undefined || String(tier.end).trim() === ''
      ? '无上限'
      : tier.end
  return `第 ${index + 1} 档（${tier.start}–${endText} 次，${tier.price} / 次）`
}

/** 计费规则摘要：固定金额给单价，阶梯给各档区间与单价 */
const describeRule = (rule, currency) => {
  if (!rule) return ''
  const period = periodLabel(rule.countPeriod)
  if (rule.pricing === PRICING_NONE) return `暂不配置金额 · ${period}`
  if (rule.pricing === PRICING_TIERED) {
    const tiers = (rule.tiers || [])
      .map((tier) => {
        const hasEnd = tier?.end !== null && tier?.end !== undefined && String(tier.end).trim() !== ''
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

function ServiceDetail({ query }) {
  const { ruleNo = '', serviceId = '', thirdPartyProductName = '' } = query || {}

  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const amountChartRef = useRef(null)
  const amountChartInstanceRef = useRef(null)

  const [baseInfo, setBaseInfo] = useState({})
  const [billingConfig, setBillingConfig] = useState({
    pricingRules: [],
    statisticsItems: [],
    billingScope: null,
  })
  const [statUnit, setStatUnit] = useState(DEFAULT_STAT_UNIT)
  const [statUnitOptions, setStatUnitOptions] = useState(STAT_UNIT_OPTIONS)
  // 统计周期默认当天
  const [dateRange, setDateRange] = useState([dayjs().startOf('day'), dayjs().endOf('day')])
  const [statisticsKey, setStatisticsKey] = useState(ALL_STATISTICS_VALUE)
  const [chartData, setChartData] = useState({ dates: [] })
  const [summary, setSummary] = useState({})

  const baseParams = useMemo(
    () => ({
      thirdPartyDataSourceName: ruleNo,
      serviceId,
      productName: thirdPartyProductName,
    }),
    [ruleNo, serviceId, thirdPartyProductName]
  )

  /** 金额模式决定费用相关看板与限额限次的可选项 */
  const amountConfigured = isAmountConfigured(billingConfig.pricingRules)
  const currentRule = useMemo(
    () => resolveCurrentRule(billingConfig.pricingRules),
    [billingConfig.pricingRules]
  )
  const serviceCurrency = currentRule?.currency || null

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
    () => SUMMARY_CARDS.filter((card) => amountConfigured || !card.needAmount),
    [amountConfigured]
  )

  /** 「暂不配置金额」时计费量不计入调用趋势 */
  const invocationSeries = useMemo(
    () =>
      INVOCATION_SERIES.filter((item) => amountConfigured || item.key !== 'billingCount'),
    [amountConfigured]
  )

  const statsParams = useMemo(
    () => ({
      ...baseParams,
      unit: statUnit,
      startTime: dateRange?.[0]?.format('YYYY-MM-DD HH:mm:ss'),
      endTime: dateRange?.[1]?.format('YYYY-MM-DD HH:mm:ss'),
      // 「全部」不传统计项，由后端按全量统计
      statisticsKey: statisticsKey === ALL_STATISTICS_VALUE ? undefined : statisticsKey,
    }),
    [baseParams, dateRange, statUnit, statisticsKey]
  )

  /** 事件抽样：数字卡片的「抽样」按钮与趋势图点击共用 */
  const openSample = useCallback(
    async (sampleType, time) => {
      if (!sampleType || !ruleNo) return
      try {
        const { body, code, message: msg } = await billingSample({
          ...baseParams,
          ts: time,
          type: sampleType,
          statisticsKey: statisticsKey === ALL_STATISTICS_VALUE ? undefined : statisticsKey,
        })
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
            <Typography.Link href={eventDetailLink + eventId} target="_blank">
              {eventId}
            </Typography.Link>
          ),
        })
      } catch (error) {
        message.error('获取抽样数据失败')
      }
    },
    [baseParams, ruleNo, statisticsKey]
  )

  /** 调用趋势点击：按序列取 sampleType */
  const handleInvocationClick = useCallback(
    (seriesIndex, time) => openSample(invocationSeries[seriesIndex]?.sampleType, time),
    [invocationSeries, openSample]
  )
  const invocationClickRef = useRef(handleInvocationClick)
  invocationClickRef.current = handleInvocationClick

  const amountClickRef = useRef(openSample)
  amountClickRef.current = openSample

  /** 统计单位枚举，接口取不到用兜底常量 */
  useEffect(() => {
    const loadEnums = async () => {
      try {
        const { body } = await getStatsEnums({})
        const units = body?.statUnits || body?.units
        if (Array.isArray(units) && units.length) {
          setStatUnitOptions(
            units.map((item) => ({
              label: item.label ?? item.desc ?? item.value,
              value: item.value ?? item.key,
            }))
          )
        }
      } catch (error) {
        // 保留兜底枚举即可
      }
    }
    loadEnums()
  }, [])

  /** 基本信息与计费配置：金额模式、币种、统计项都来自计费配置 */
  useEffect(() => {
    const loadDetail = async () => {
      if (!ruleNo && !serviceId) return
      try {
        const [detailRes, configRes] = await Promise.all([
          getBillingServiceDetails({ ...baseParams, unit: 'DAY', period: 'last_7days' }),
          getBillingConfig({ serviceId }),
        ])
        setBaseInfo(detailRes?.body?.billingServiceInfo || {})
        // 响应结构与保存接口一致，统一用 fromBillingConfigBody 转成页面用的结构
        setBillingConfig(fromBillingConfigBody(configRes?.body))
      } catch (error) {
        setBaseInfo({})
        message.error('获取计费详情失败')
      }
    }
    loadDetail()
  }, [baseParams, ruleNo, serviceId])

  /** 看板数据：统计单位、时间范围、统计项任一变化都重查 */
  useEffect(() => {
    const loadStats = async () => {
      if (!ruleNo) {
        setChartData({ dates: [] })
        return
      }
      try {
        const { body } = await queryBillingStats(statsParams)
        const rows = [...(body || [])].sort(
          (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()
        )
        const keys = [AMOUNT_SERIES_KEY, ...INVOCATION_SERIES.map((item) => item.key)]
        const next = { dates: rows.map((item) => item.time || '-') }
        const totals = {}
        keys.forEach((key) => {
          next[key] = rows.map((item) => item[key] ?? 0)
          totals[key] = next[key].reduce((sum, value) => sum + Number(value || 0), 0)
        })
        setChartData(next)
        setSummary(totals)
      } catch (error) {
        setChartData({ dates: [] })
        setSummary({})
        message.error('获取计费图表数据失败')
      }
    }
    loadStats()
  }, [ruleNo, statsParams])

  useEffect(() => {
    if (!chartRef.current) return
    const chart = (chartInstanceRef.current = echarts.init(chartRef.current))
    chart.on('click', (params) => invocationClickRef.current(params.seriesIndex, params.name))
    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
      chartInstanceRef.current = null
    }
  }, [])

  /** 费用趋势图只在配置了金额时挂载 */
  useEffect(() => {
    if (!amountConfigured || !amountChartRef.current) return
    const chart = (amountChartInstanceRef.current = echarts.init(amountChartRef.current))
    chart.on('click', (params) => amountClickRef.current('QUERY_SUCCESS', params.name))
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
        xAxis: { type: 'category', data: chartData.dates },
        yAxis: { type: 'value', axisLabel: { fontSize: 12 } },
        series: invocationSeries.map((item) => ({
          name: item.name,
          type: 'line',
          smooth: true,
          showSymbol: true,
          data: chartData[item.key] || [],
        })),
      },
      true
    )
  }, [chartData, invocationSeries])

  useEffect(() => {
    if (!amountChartInstanceRef.current) return
    amountChartInstanceRef.current.setOption(
      {
        tooltip: { trigger: 'axis' },
        legend: {
          data: [`总费用${serviceCurrency ? `（${serviceCurrency}）` : ''}`],
          bottom: 0,
          textStyle: { fontSize: 12 },
        },
        grid: { left: '3%', right: '4%', bottom: 40, top: 24, containLabel: true },
        xAxis: { type: 'category', data: chartData.dates },
        yAxis: { type: 'value', axisLabel: { fontSize: 12 } },
        series: [
          {
            name: `总费用${serviceCurrency ? `（${serviceCurrency}）` : ''}`,
            type: 'line',
            smooth: true,
            areaStyle: {},
            data: chartData[AMOUNT_SERIES_KEY] || [],
          },
        ],
      },
      true
    )
  }, [chartData, serviceCurrency])

  const renderBaseInfo = () => (
    <Card title="基本信息" variant="borderless">
      <ProDescriptions
        labelStyle={{ width: '120px', justifyContent: 'flex-end' }}
        dataSource={baseInfo}
        column={3}
        columns={[
          { title: '三方数据源名称', dataIndex: 'thirdPartyDataSourceName', copyable: true },
          { title: '三方数据源描述', dataIndex: 'thirdPartyDataSourceDesc', ellipsis: true },
          { title: '三方产品名称', dataIndex: 'thirdPartyProductName' },
          { title: '产品码', dataIndex: 'productCode' },
          { title: '风控服务名称', dataIndex: 'serviceId' },
          { title: '三方产品标识', dataIndex: 'thirdPartyProductMark' },
        ]}
      />
      {/* 配了固定／阶梯单笔金额才展示币种与金额；规则摘要、生效区间、统计项始终展示 */}
      <ProDescriptions
        labelStyle={{ width: '120px', justifyContent: 'flex-end' }}
        column={1}
        dataSource={{
          currency: currencyLabel(serviceCurrency),
          unitPrice:
            currentRule?.pricing === PRICING_TIERED
              ? resolveCurrentTier(currentRule, baseInfo?.billingCount) || '阶梯计价'
              : currentRule?.fixedPrice != null
                ? `${currentRule.fixedPrice} ${serviceCurrency || ''} / 次`
                : '-',
          rules:
            (billingConfig.pricingRules || [])
              .map((rule) => describeRule(rule, rule.currency || serviceCurrency))
              .join('；') || '-',
          ruleStatus: `${(billingConfig.pricingRules || []).length} 条规则 · 按日期生效`,
          ruleRange:
            (billingConfig.pricingRules || []).map(describeRuleRange).join('；') || '-',
          scope: billingConfig.billingScope?.conditions?.length
            ? `满足计费条件的调用（运算：${billingConfig.billingScope.expr || '默认 AND'}）`
            : '全部事件',
          statistics:
            [
              ALL_STATISTICS_LABEL + '（系统）',
              ...(billingConfig.statisticsItems || []).map((item) => item.name),
            ].join('；') || '-',
        }}
        columns={[
          ...(amountConfigured
            ? [
                { title: '计费币种', dataIndex: 'currency' },
                {
                  title: currentRule?.pricing === PRICING_TIERED ? '当前阶梯' : '单笔金额',
                  dataIndex: 'unitPrice',
                },
              ]
            : []),
          { title: '计费规则', dataIndex: 'rules' },
          { title: '规则状态', dataIndex: 'ruleStatus' },
          { title: '规则生效区间', dataIndex: 'ruleRange' },
          { title: '计费条件', dataIndex: 'scope' },
          { title: '计费统计项', dataIndex: 'statistics' },
        ]}
      />
    </Card>
  )

  const renderDashboard = () => (
    <Card title="调用量与计费量" variant="borderless">
      <Space direction="vertical" size="middle" className="w-full">
        <div className="flex flex-wrap justify-end items-center gap-2">
          <Space wrap>
            <Typography.Text>统计项:</Typography.Text>
            <Select
              value={statisticsKey}
              onChange={setStatisticsKey}
              options={statisticsOptions}
              className="w-[160px]"
            />
            <Typography.Text>统计单位:</Typography.Text>
            <Select
              value={statUnit}
              onChange={setStatUnit}
              options={statUnitOptions}
              className="w-[100px]"
            />
            <Typography.Text>统计周期:</Typography.Text>
            <RangePicker
              showTime
              allowClear={false}
              presets={RANGE_PRESETS}
              value={dateRange}
              onChange={(value) => value && setDateRange(value)}
            />
          </Space>
        </div>
        <Typography.Text type="secondary">
          看板筛选不继承到告警或限额限次；满足计费条件且有生效规则才计费，规则空档或区间外不计费，总调用量仍保留。
        </Typography.Text>
        {!amountConfigured && (
          <Typography.Text type="secondary">
            当前计费规则为「暂不配置金额」，不展示总费用、计费量与费用趋势看板。
          </Typography.Text>
        )}

        {/* 数字卡片：总费用／计费量／总调用量 */}
        <Row gutter={16}>
          {visibleSummaryCards.map((card) => (
            <Col key={card.key} span={8}>
              <Card size="small" className="billing-summary-card">
                <div className="billing-summary-head">
                  <span className="billing-summary-title">{card.title}</span>
                  {card.sampleType && (
                    <Button
                      type="link"
                      size="small"
                      onClick={() => openSample(card.sampleType)}>
                      抽样
                    </Button>
                  )}
                </div>
                <div className="billing-summary-value">
                  {formatNumber(summary[card.key])}
                  <span className="billing-summary-unit">
                    {card.key === AMOUNT_SERIES_KEY ? serviceCurrency || '' : card.unit}
                  </span>
                </div>
                <Typography.Text type="secondary">{card.help}</Typography.Text>
              </Card>
            </Col>
          ))}
        </Row>

        {/* 费用趋势，仅配置了金额时展示 */}
        {amountConfigured && (
          <Card size="small" title={`费用趋势${serviceCurrency ? ` · ${serviceCurrency}` : ''}`}>
            <div ref={amountChartRef} className="w-full h-[280px]" />
            <Typography.Text type="secondary">
              点击数据点，抽样查看对应时间段的计费事件
            </Typography.Text>
          </Card>
        )}

        {/* 调用趋势：总调用量／成功量／失败量／计费量 */}
        <Card size="small" title="调用趋势 · 次">
          <div ref={chartRef} className="w-full h-[280px]" />
          <Typography.Text type="secondary">
            点击总调用／成功／失败／计费量数据点，查看对应事件抽样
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
    </div>
  )
}

export default withNavigation(ServiceDetail)
