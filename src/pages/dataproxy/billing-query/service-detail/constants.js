/*
 * 计费服务详情：统计看板、告警、限额限次用到的枚举与展示工具。
 */
import dayjs from 'dayjs'

/** 看板固定按分钟出点，统计周期与开始时间最多相差 7 天 */
export const MAX_RANGE_DAYS = 7

/**
 * 统计周期快捷预设，直接喂给 antd RangePicker 的 presets。
 * value 用函数，展开面板时才取当前时间，避免停留页面过久取到过期的“今天”。
 * 接口限制跨度最多 7 天，所以不提供更长的预设。
 */
export const RANGE_PRESETS = [
  { label: '近 5 分钟', value: () => [dayjs().subtract(5, 'minute'), dayjs()] },
  { label: '近 1 小时', value: () => [dayjs().subtract(1, 'hour'), dayjs()] },
  { label: '近 24 小时', value: () => [dayjs().subtract(24, 'hour'), dayjs()] },
  { label: '今天', value: () => [dayjs().startOf('day'), dayjs()] },
  {
    label: '昨天',
    value: () => [
      dayjs().subtract(1, 'day').startOf('day'),
      dayjs().subtract(1, 'day').endOf('day'),
    ],
  },
  { label: '近 3 天', value: () => [dayjs().subtract(3, 'day'), dayjs()] },
  { label: '近 7 天', value: () => [dayjs().subtract(7, 'day'), dayjs()] },
]

/** 统计项筛选里系统默认那一项；接口要求传 {serviceId}_item_ALL */
export const ALL_STATISTICS_VALUE = 'ALL'
export const ALL_STATISTICS_LABEL = '全部'

/** 总计费项 ID：看「全部」时传给看板接口 */
export const allBillingItemId = (serviceId) => `${serviceId}_item_ALL`

/** 曲线编码，取自 /billing/graph/data 的 seriesName，抽样时原样回传 */
export const SERIES_TOTAL = 'total'
export const SERIES_BILLABLE = 'billable'
export const SERIES_FEE = 'fee'

/**
 * 看板数字卡片；needBilling 的两项在 billingVisible=false 时不展示。
 * 数值取 dataType=summary 的合计，不用各点相加。
 */
export const SUMMARY_CARDS = [
  {
    key: SERIES_FEE,
    title: '总费用',
    unit: '',
    needBilling: true,
    help: '仅累计已计费事件',
  },
  {
    key: SERIES_BILLABLE,
    title: '计费量',
    unit: '笔',
    needBilling: true,
    help: '按事件时间选择生效规则；各规则独立累计，不随统计项筛选变化',
  },
  {
    key: SERIES_TOTAL,
    title: '总调用量',
    unit: '次',
    help: '包含成功与失败调用',
  },
]

/**
 * 调用趋势的曲线，两者互补只显示一条：
 * 配了金额时只画计费量（总调用量已有上方卡片，图里不再重复）；
 * 全部「暂不配置金额」时没有计费量，退回画总调用量，避免图表空白。
 */
export const INVOCATION_SERIES = [
  { name: '总调用量', seriesName: SERIES_TOTAL },
  { name: '计费量', seriesName: SERIES_BILLABLE, needBilling: true },
]

/** 费用趋势，仅 billingVisible=true 时展示 */
export const AMOUNT_SERIES_KEY = SERIES_FEE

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

/** 运行状态：DISABLED 未启用 / RUNNING 运行中 / REACHED Dry-run 已达限 / INTERCEPTED 已拦截 / RELEASED 本周期已解除 */
export const LIMIT_RUN_STATUS_DISABLED = 'DISABLED'
export const LIMIT_RUN_STATUS_RUNNING = 'RUNNING'
export const LIMIT_RUN_STATUS_REACHED = 'REACHED'
export const LIMIT_RUN_STATUS_INTERCEPTED = 'INTERCEPTED'
export const LIMIT_RUN_STATUS_RELEASED = 'RELEASED'

export const LIMIT_RUN_STATUS_META = {
  [LIMIT_RUN_STATUS_DISABLED]: { text: '未启用', color: 'default' },
  [LIMIT_RUN_STATUS_RUNNING]: { text: '运行中', color: 'green' },
  [LIMIT_RUN_STATUS_REACHED]: { text: 'Dry-run 已达限', color: 'orange' },
  [LIMIT_RUN_STATUS_INTERCEPTED]: { text: '已拦截', color: 'red' },
  [LIMIT_RUN_STATUS_RELEASED]: { text: '本周期已解除', color: 'blue' },
}

/** 手动解除由后端判定：正式执行且本周期已限制时才可解除 */
export const canRelease = (record) => Boolean(record?.releasable)

/** 卡片上的上限展示：限次带「次」，限额带币种 */
export const formatLimitValue = (record) => {
  if (!record || record.threshold == null) return '-'
  if (record.limitType === LIMIT_TYPE_CALL) return `${record.threshold} 次`
  return record.currency ? `${record.threshold} ${record.currency}` : String(record.threshold)
}

/**
 * 本周期剩余量：只认接口返回值，不再用「上限 - 已用量」兜底。
 * 限额按精确金额判定，可能出现已用与上限相等但未达限的情况，前端自己算会和后端不一致。
 */
export const getRemaining = (record) =>
  record?.remaining != null ? record.remaining : null

/**
 * 运行状态：以接口为准，不按「已用 ≥ 上限」推算。
 * 后端正在把字段从 runStatus 改名为 limitStatus，两个都认，便于平滑切换。
 */
export const getLimitStatus = (record) => record?.limitStatus ?? record?.runStatus ?? null
