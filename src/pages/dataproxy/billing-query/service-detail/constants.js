/*
 * 计费服务详情：统计看板、告警、限额限次用到的枚举与展示工具。
 */
import dayjs from 'dayjs'

import { PRICING_NONE } from '@/pages/dataproxy/billing-query/config/check'

/** 统计单位，默认分钟；getStatsEnums 取不到时用这份兜底 */
export const STAT_UNIT_OPTIONS = [
  { label: '分钟', value: 'MINUTE' },
  { label: '小时', value: 'HOUR' },
  { label: '天', value: 'DAY' },
]

export const DEFAULT_STAT_UNIT = 'MINUTE'

/**
 * 统计周期快捷预设，直接喂给 antd RangePicker 的 presets。
 * value 用函数，展开面板时才取当前时间，避免停留页面过久取到过期的“今天”。
 */
export const RANGE_PRESETS = [
  { label: '近 5 分钟', value: () => [dayjs().subtract(5, 'minute'), dayjs()] },
  { label: '近 24 小时', value: () => [dayjs().subtract(24, 'hour'), dayjs()] },
  { label: '今天', value: () => [dayjs().startOf('day'), dayjs().endOf('day')] },
  {
    label: '昨天',
    value: () => [
      dayjs().subtract(1, 'day').startOf('day'),
      dayjs().subtract(1, 'day').endOf('day'),
    ],
  },
  { label: '近 7 天', value: () => [dayjs().subtract(7, 'day'), dayjs()] },
  { label: '近 30 天', value: () => [dayjs().subtract(30, 'day'), dayjs()] },
  { label: '近 90 天', value: () => [dayjs().subtract(90, 'day'), dayjs()] },
  { label: '本月', value: () => [dayjs().startOf('month'), dayjs().endOf('day')] },
  {
    label: '上月',
    value: () => [
      dayjs().subtract(1, 'month').startOf('month'),
      dayjs().subtract(1, 'month').endOf('month'),
    ],
  },
]

/** 统计项筛选里系统默认那一项 */
export const ALL_STATISTICS_VALUE = 'ALL'
export const ALL_STATISTICS_LABEL = '全部'

/**
 * 看板数字卡片；needAmount 的两项在「暂不配置金额」时不展示。
 */
export const SUMMARY_CARDS = [
  {
    key: 'billingAmount',
    title: '总费用',
    unit: '',
    needAmount: true,
    help: '仅累计已计费事件',
  },
  {
    key: 'billingCount',
    title: '计费量',
    unit: '笔',
    needAmount: true,
    help: '按事件时间选择生效规则，各规则独立累计，不随统计项筛选变化',
  },
  {
    key: 'totalCount',
    title: '总调用量',
    unit: '次',
    sampleType: 'QUERY_SUCCESS',
    help: '包含成功与失败调用',
  },
]

/** 调用趋势的四条序列 */
export const INVOCATION_SERIES = [
  { name: '总调用量', key: 'totalCount', sampleType: 'QUERY_SUCCESS' },
  { name: '成功量', key: 'externalSuccessCount', sampleType: 'QUERY_SUCCESS' },
  { name: '失败量', key: 'externalFailedCount', sampleType: 'QUERY_MISS' },
  { name: '计费量', key: 'billingCount' },
]

/** 费用趋势，仅配置了金额时展示 */
export const AMOUNT_SERIES_KEY = 'billingAmount'

/**
 * 告警下拉选项全部来自 GET /billing/alerts/options，取不到时用下面的兜底。
 * 兜底值与文档示例一致，后端增减取值不需要改前端。
 */

/** 命中指标：选「调用量」时计费统计项只能是「全部」 */
export const ALERT_METRIC_CALLS = 'CALLS'
export const ALERT_METRIC_BILLABLE = 'BILLABLE_CALLS'

export const ALERT_METRIC_OPTIONS = [
  { label: '调用量', value: ALERT_METRIC_CALLS },
  { label: '计费量', value: ALERT_METRIC_BILLABLE },
]

/** 触发类型；统计项选「全部」时隐藏 GTE_TOTAL、LTE_TOTAL */
export const ALERT_CONDITION_TYPE_OPTIONS = [
  { label: 'N分钟次数≥总量的X倍', value: 'GTE_TOTAL' },
  { label: 'N分钟次数≤总量的X倍', value: 'LTE_TOTAL' },
  { label: 'N分钟次数≥十日平均值X倍', value: 'GTE_10AVERAGE' },
  { label: 'N分钟次数≤十日平均值X倍', value: 'LTE_10AVERAGE' },
  { label: 'N分钟次数≥X值', value: 'GTE_VALUE' },
  { label: 'N分钟次数≤X值', value: 'LTE_VALUE' },
]

/** 只有「全部」统计项才有总量可比，选全部时要隐藏这两种 */
export const TOTAL_RATIO_TYPES = ['GTE_TOTAL', 'LTE_TOTAL']

/** 固定值类的 X 可以为 0，倍数类必须大于 0 */
export const FIXED_VALUE_TYPES = ['GTE_VALUE', 'LTE_VALUE']

export const ALERT_LEVEL_OPTIONS = [
  { label: 'P1（飞书 + 邮件 + 短信 + 电话）', value: '1' },
  { label: 'P2（飞书 + 邮件 + 短信）', value: '2' },
  { label: 'P3（飞书 + 邮件）', value: '3' },
  { label: 'P4（飞书）', value: '4' },
]

export const ALERT_FREQUENCY_OPTIONS = [
  { label: '1分钟', value: 'ONE_MINUTE' },
  { label: '5分钟', value: 'FIVE_MINUTE' },
  { label: '10分钟', value: 'TEN_MINUTE' },
  { label: '30分钟', value: 'THIRTY_MINUTE' },
  { label: '1小时', value: 'ONE_HOUR' },
]

export const DEFAULT_ALERT_FREQUENCY = 'FIVE_MINUTE'

/** 通知时段，多选；不选表示全天 */
export const ALERT_TIME_RANGE_OPTIONS = [
  { label: '00:00 - 08:00', value: 'TR0008' },
  { label: '08:00 - 20:00', value: 'TR0820' },
  { label: '20:00 - 24:00', value: 'TR0406' },
]

/** N 的取值范围（分钟） */
export const WINDOW_MINUTES_MIN = 1
export const WINDOW_MINUTES_MAX = 1440

/**
 * 默认模型预警：新建计费配置时自动生成，由模型判断，没有触发条件，不可删除。
 * 只能改告警等级、通知人、群通知、通知频率、通知时段。
 */
export const DEFAULT_ALERT_NAME = '计费量突增／骤减预警'
export const DEFAULT_ALERT_TYPE = 'DEFAULT_MODEL'
export const CUSTOM_ALERT_TYPE = 'CUSTOM'

/** 限额限次限制类型；「暂不配置金额」时仅支持限次 */
export const LIMIT_TYPE_CALL = 'CALL_LIMIT'
export const LIMIT_TYPE_AMOUNT = 'AMOUNT_LIMIT'

export const LIMIT_TYPE_OPTIONS = [
  { label: '限次（限制计费量）', value: LIMIT_TYPE_CALL },
  { label: '限额（限制费用）', value: LIMIT_TYPE_AMOUNT },
]

/** 周期维度：按自然日／自然月累计，跨周期重新计算 */
export const LIMIT_PERIOD_OPTIONS = [
  { label: '按天（自然日）', value: 'DAY' },
  { label: '按月（自然月）', value: 'MONTH' },
]

/** 执行方式：新增默认 Dry-run */
export const LIMIT_MODE_DRY_RUN = 'DRY_RUN'
export const LIMIT_MODE_ENFORCE = 'ENFORCE'

export const LIMIT_MODE_OPTIONS = [
  { label: 'Dry-run', value: LIMIT_MODE_DRY_RUN },
  { label: '正式执行', value: LIMIT_MODE_ENFORCE },
]

export const LIMIT_MODE_HELP = {
  [LIMIT_MODE_DRY_RUN]: '达限只提醒、不限制调用。',
  [LIMIT_MODE_ENFORCE]: '达限提醒并限制调用。',
}

/** 达限提醒的告警级别，不传默认 P3 */
export const DEFAULT_LIMIT_LEVEL = '3'

/** 运行状态：DISABLED 未启用 / RUNNING 运行中 / REACHED Dry-run 已达限 / CAPPED 已限制 / RELEASED 本周期已解除 */
export const LIMIT_RUN_STATUS_DISABLED = 'DISABLED'
export const LIMIT_RUN_STATUS_RUNNING = 'RUNNING'
export const LIMIT_RUN_STATUS_REACHED = 'REACHED'
export const LIMIT_RUN_STATUS_CAPPED = 'CAPPED'
export const LIMIT_RUN_STATUS_RELEASED = 'RELEASED'

export const LIMIT_RUN_STATUS_META = {
  [LIMIT_RUN_STATUS_DISABLED]: { text: '未启用', color: 'default' },
  [LIMIT_RUN_STATUS_RUNNING]: { text: '运行中', color: 'green' },
  [LIMIT_RUN_STATUS_REACHED]: { text: 'Dry-run 已达限', color: 'orange' },
  [LIMIT_RUN_STATUS_CAPPED]: { text: '已限制', color: 'red' },
  [LIMIT_RUN_STATUS_RELEASED]: { text: '本周期已解除', color: 'blue' },
}

/** 「暂不配置金额」时不展示费用相关看板，限额限次也只能限次 */
export const isAmountConfigured = (pricingRules) =>
  Array.isArray(pricingRules) && pricingRules.some((rule) => rule?.pricing !== PRICING_NONE)

/** 手动解除由后端判定：正式执行且本周期已限制时才可解除 */
export const canRelease = (record) => Boolean(record?.releasable)

/** 卡片上的上限展示：限次带「次」，限额带币种 */
export const formatLimitValue = (record) => {
  if (!record || record.threshold == null) return '-'
  if (record.limitType === LIMIT_TYPE_CALL) return `${record.threshold} 次`
  return record.currency ? `${record.threshold} ${record.currency}` : String(record.threshold)
}

/** 本周期剩余量：后端没给就按上限减已用量兜底，不出现负数 */
export const getRemaining = (record) => {
  if (record?.remaining != null) return record.remaining
  if (record?.threshold == null || record?.used == null) return null
  const left = Number(record.threshold) - Number(record.used)
  return Number.isFinite(left) ? Math.max(left, 0) : null
}
