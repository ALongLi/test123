import EventSampleModal from '@/components/EventSampleModal'
import {
  dataLogCount,
  dataLogErrorDetail,
  monitorEventCount,
} from '@/services/business-contract/bizScene'
import {
  CaretDownOutlined,
  CaretRightOutlined,
  CaretUpOutlined,
  ExportOutlined,
  HolderOutlined,
  LineChartOutlined,
  RiseOutlined,
  TeamOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button, DatePicker, Spin, Tag, message } from 'antd'
import dayjs from 'dayjs'
import { useCallback, useEffect, useMemo, useState } from 'react'
import './index.scss'

const { RangePicker } = DatePicker
const TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss'
const DEFAULT_PATH_LIMIT = 10
// 默认按优先级升序（P0 在前），同优先级内按异常率降序
const DEFAULT_SORT = { key: 'priority', order: 'asc' }
const PRIORITY_TAG_COLOR = { P0: 'error', P1: 'warning' }

const parsePriority = (value) => {
  if (value === null || value === undefined || value === '') {
    return null
  }
  const matched = String(value).trim().match(/^[Pp]?(\d+)$/)
  if (!matched) {
    return null
  }
  const num = Number(matched[1])
  return { key: `P${num}`, num }
}

// 未打标的字段始终排在最后，不随升降序翻到前面
const comparePriority = (a, b, order) => {
  const priorityA = parsePriority(a?.priority)
  const priorityB = parsePriority(b?.priority)
  if (priorityA === null && priorityB === null) {
    return 0
  }
  if (priorityA === null) {
    return 1
  }
  if (priorityB === null) {
    return -1
  }
  return order === 'asc' ? priorityA.num - priorityB.num : priorityB.num - priorityA.num
}

const comparePathStats = (a, b, sortState) => {
  if (sortState.key === 'exceptionRate') {
    const rateA = toPercentNumber(a.exceptionRate)
    const rateB = toPercentNumber(b.exceptionRate)
    if (rateA !== rateB) {
      return sortState.order === 'asc' ? rateA - rateB : rateB - rateA
    }
    return comparePriority(a, b, 'asc')
  }
  const priorityResult = comparePriority(a, b, sortState.order)
  if (priorityResult !== 0) {
    return priorityResult
  }
  return toPercentNumber(b.exceptionRate) - toPercentNumber(a.exceptionRate)
}

const quickOptions = [
  {
    key: '15min',
    label: '近15分钟',
    getRange: () => [dayjs().subtract(15, 'minutes'), dayjs()],
  },
]

const formatCount = (value) => {
  if (value == null || Number.isNaN(Number(value))) {
    return '-'
  }
  return Number(value).toLocaleString('en-US')
}

const formatRate = (value) => {
  if (value == null || Number.isNaN(Number(value))) {
    return '-'
  }
  const num = Number(value)
  const percent = num <= 1 ? num * 100 : num
  return `${percent.toFixed(2).replace(/\.?0+$/, '')}%`
}

const toPercentNumber = (value) => {
  if (value == null || Number.isNaN(Number(value))) {
    return 0
  }
  const num = Number(value)
  return num <= 1 ? num * 100 : num
}

const parseQueryTime = (value) => {
  if (!value) {
    return null
  }
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed : null
}

const getDefaultRange = () => [dayjs().subtract(15, 'minutes'), dayjs()]

/** 拖拽排序容器：整块（含展开的异常原因）跟随拖拽，只有把手可触发 */
function SortablePathItem({ id, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    ...(isDragging ? { position: 'relative', zIndex: 999, background: '#fafafa' } : {}),
  }

  return (
    <div ref={setNodeRef} style={style} className={`path-item${isDragging ? ' dragging' : ''}`}>
      {children({
        setActivatorNodeRef,
        dragHandleProps: { ...listeners, ...attributes },
      })}
    </div>
  )
}

function Analysis({ goto, query = {} }) {
  const configNo = query.configNo || ''
  const [timeRange, setTimeRange] = useState(() => {
    const start = parseQueryTime(query.startTime)
    const end = parseQueryTime(query.endTime)
    if (start && end) {
      return [start, end]
    }
    return getDefaultRange()
  })
  const [timePreRangeOpt, setTimePreRangeOpt] = useState('15min')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [monitorData, setMonitorData] = useState({
    totalCount: 0,
    exceptionCount: 0,
    exceptionRate: 0,
  })
  const [pathStats, setPathStats] = useState([])
  const [appIdStats, setAppIdStats] = useState([])
  const [showAllPaths, setShowAllPaths] = useState(false)
  const [sortState, setSortState] = useState(DEFAULT_SORT)
  const [manualOrder, setManualOrder] = useState(null)
  const [expandedPaths, setExpandedPaths] = useState([])
  const [pathErrorMap, setPathErrorMap] = useState({})
  const [pathErrorLoading, setPathErrorLoading] = useState({})
  const [sampleModal, setSampleModal] = useState({
    open: false,
    samples: [],
  })

  const requestParams = useMemo(() => {
    return {
      configNo,
      startTime: timeRange?.[0]?.format(TIME_FORMAT),
      endTime: timeRange?.[1]?.format(TIME_FORMAT),
    }
  }, [configNo, timeRange])

  const syncUrl = useCallback(
    (range) => {
      if (!goto || !configNo) {
        return
      }
      goto(
        `/business-contract/scene/analysis?configNo=${encodeURIComponent(configNo)}&startTime=${encodeURIComponent(
          range[0].format(TIME_FORMAT)
        )}&endTime=${encodeURIComponent(range[1].format(TIME_FORMAT))}`
      )
    },
    [configNo, goto]
  )

  const fetchAnalysisData = useCallback(async () => {
    if (!configNo || !requestParams.startTime || !requestParams.endTime) {
      return
    }
    setLoading(true)
    try {
      const [monitorRes, logCountRes] = await Promise.all([
        monitorEventCount(requestParams),
        dataLogCount(requestParams),
      ])
      if (monitorRes.code === '0') {
        setMonitorData(monitorRes.body || {})
      } else {
        message.warning(monitorRes.message || '查询事件统计失败')
      }
      if (logCountRes.code === '0') {
        setPathStats(logCountRes.body?.pathStats || [])
        setAppIdStats(logCountRes.body?.appIdStats || [])
        // 重新查询后回到默认排序，避免旧的手工顺序套到新数据上
        setManualOrder(null)
        setSortState(DEFAULT_SORT)
      } else {
        message.warning(logCountRes.message || '查询异常字段失败')
      }
    } finally {
      setLoading(false)
    }
  }, [configNo, requestParams])

  useEffect(() => {
    fetchAnalysisData()
  }, [fetchAnalysisData])

  const orderedPathStats = useMemo(() => {
    const list = [...pathStats]
    if (manualOrder?.length) {
      const orderMap = new Map(manualOrder.map((key, index) => [key, index]))
      return list.sort((a, b) => {
        const indexA = orderMap.has(a.key) ? orderMap.get(a.key) : Number.MAX_SAFE_INTEGER
        const indexB = orderMap.has(b.key) ? orderMap.get(b.key) : Number.MAX_SAFE_INTEGER
        return indexA - indexB
      })
    }
    return list.sort((a, b) => comparePathStats(a, b, sortState))
  }, [pathStats, manualOrder, sortState])

  const displayedPathStats = useMemo(() => {
    if (showAllPaths) {
      return orderedPathStats
    }
    return orderedPathStats.slice(0, DEFAULT_PATH_LIMIT)
  }, [orderedPathStats, showAllPaths])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  )

  const handleSortClick = (key) => {
    setManualOrder(null)
    setSortState((prev) => {
      if (prev.key !== key) {
        return { key, order: key === 'exceptionRate' ? 'desc' : 'asc' }
      }
      return { key, order: prev.order === 'asc' ? 'desc' : 'asc' }
    })
  }

  const resetSort = () => {
    setManualOrder(null)
    setSortState(DEFAULT_SORT)
  }

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) {
      return
    }
    const oldIndex = orderedPathStats.findIndex((item) => item.key === active.id)
    const newIndex = orderedPathStats.findIndex((item) => item.key === over.id)
    if (oldIndex < 0 || newIndex < 0) {
      return
    }
    setManualOrder(arrayMove(orderedPathStats, oldIndex, newIndex).map((item) => item.key))
  }

  const renderSortIcon = (key) => {
    if (sortState.key !== key) {
      return <CaretDownOutlined className="path-sort-icon" />
    }
    return sortState.order === 'asc' ? (
      <CaretUpOutlined className="path-sort-icon active" />
    ) : (
      <CaretDownOutlined className="path-sort-icon active" />
    )
  }

  const handleRangeChange = (values) => {
    if (!values?.[0] || !values?.[1]) {
      return
    }
    setTimeRange(values)
    setTimePreRangeOpt('')
    syncUrl(values)
  }

  const handleSearch = () => {
    if (!timeRange?.[0] || !timeRange?.[1]) {
      message.warning('请选择时间范围')
      return
    }
    setExpandedPaths([])
    setPathErrorMap({})
    fetchAnalysisData()
    syncUrl(timeRange)
  }

  const loadPathErrorDetail = async (path) => {
    if (pathErrorMap[path] || pathErrorLoading[path]) {
      return
    }
    setPathErrorLoading((prev) => ({ ...prev, [path]: true }))
    try {
      const res = await dataLogErrorDetail({
        ...requestParams,
        path,
      })
      if (res.code === '0') {
        setPathErrorMap((prev) => ({
          ...prev,
          [path]: res.body || [],
        }))
      } else {
        message.warning(res.message || '查询异常原因失败')
      }
    } finally {
      setPathErrorLoading((prev) => ({ ...prev, [path]: false }))
    }
  }

  const togglePathExpand = async (path) => {
    const isExpanded = expandedPaths.includes(path)
    if (isExpanded) {
      setExpandedPaths(expandedPaths.filter((item) => item !== path))
      return
    }
    setExpandedPaths([...expandedPaths, path])
    await loadPathErrorDetail(path)
  }

  const openSampleModal = (samples = []) => {
    setSampleModal({
      open: true,
      samples: samples || [],
    })
  }

  const closeSampleModal = () => {
    setSampleModal({
      open: false,
      samples: [],
    })
  }

  const requestComplianceRate = useMemo(() => {
    const total = Number(monitorData.totalCount)
    const failed = Number(monitorData.exceptionCount)
    if (!total || Number.isNaN(total)) {
      return null
    }
    return failed / total
  }, [monitorData.totalCount, monitorData.exceptionCount])

  const statCards = [
    {
      title: '总事件',
      value: formatCount(monitorData.totalCount),
      color: '#1f1f1f',
      icon: <LineChartOutlined style={{ color: '#8c8c8c' }} />,
    },
    {
      title: '请求校验不通过事件',
      value: formatCount(monitorData.exceptionCount),
      color: '#ff4d4f',
      icon: <WarningOutlined style={{ color: '#ff4d4f' }} />,
    },
    {
      title: '请求不规范率',
      value: formatRate(requestComplianceRate),
      color: '#ff4d4f',
      icon: <RiseOutlined style={{ color: '#ff4d4f' }} />,
    },
    {
      title: '影响调用方',
      value: formatCount(appIdStats.length),
      color: '#fa8c16',
      icon: <TeamOutlined style={{ color: '#fa8c16' }} />,
    },
  ]

  return (
    <div className="contract-scene-analysis">
      <div className="analysis-header">
        <RangePicker
          showTime
          value={timeRange}
          format={TIME_FORMAT}
          allowClear={false}
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          onChange={handleRangeChange}
          renderExtraFooter={() => (
            <div style={{ padding: '8px', display: 'flex', flexWrap: 'wrap' }}>
              {quickOptions.map((opt) => (
                <Tag.CheckableTag
                  key={opt.key}
                  checked={timePreRangeOpt === opt.key}
                  onClick={() => {
                    const range = opt.getRange()
                    setTimePreRangeOpt(opt.key)
                    setTimeRange(range)
                    setPickerOpen(false)
                    syncUrl(range)
                  }}
                  style={{
                    cursor: 'pointer',
                    border: '1px solid #d9d9d9',
                    padding: '4px 8px',
                    borderRadius: 4,
                    marginRight: 8,
                  }}>
                  {opt.label}
                </Tag.CheckableTag>
              ))}
            </div>
          )}
        />
        <Button type="primary" onClick={handleSearch}>
          查询
        </Button>
      </div>

      <h2 className="analysis-title">子契约 {configNo || '-'} 请求校验分析</h2>

      <Spin spinning={loading}>
        <div className="stat-cards">
          {statCards.map((item) => (
            <div className="stat-card" key={item.title}>
              <div className="stat-card-head">
                <span className="stat-card-title">{item.title}</span>
                <span className="stat-card-icon">{item.icon}</span>
              </div>
              <div className="stat-card-value" style={{ color: item.color }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <div className="analysis-content">
          <div className="analysis-panel path-panel">
            <div className="panel-header">
              <h3 className="panel-title">{showAllPaths ? '异常字段' : 'Top 10 异常字段'}</h3>
              <p className="panel-subtitle">异常率 = 字段校验不通过事件数 / 子契约不通过的事件数</p>
              {manualOrder && (
                <p className="path-manual-tip">
                  已按拖拽顺序展示
                  <Button type="link" size="small" onClick={resetSort}>
                    恢复默认排序
                  </Button>
                </p>
              )}
            </div>

            {displayedPathStats.length === 0 ? (
              <div className="empty-block">暂无异常字段数据</div>
            ) : (
              <>
                <div className="path-table-head">
                  <span />
                  <span>#</span>
                  <span>字段路径</span>
                  <span
                    className="path-head-sort"
                    onClick={() => handleSortClick('priority')}>
                    优先级
                    {renderSortIcon('priority')}
                  </span>
                  <span
                    className="path-head-sort"
                    onClick={() => handleSortClick('exceptionRate')}>
                    异常率
                    {renderSortIcon('exceptionRate')}
                  </span>
                  <span>异常事件</span>
                  <span />
                </div>
                <DndContext
                  sensors={sensors}
                  modifiers={[restrictToVerticalAxis]}
                  onDragEnd={handleDragEnd}>
                  <SortableContext
                    items={displayedPathStats.map((item) => item.key)}
                    strategy={verticalListSortingStrategy}>
                    {displayedPathStats.map((item, index) => {
                      const isExpanded = expandedPaths.includes(item.key)
                      const errorDetails = pathErrorMap[item.key] || []
                      const ratePercent = toPercentNumber(item.exceptionRate)
                      const priority = parsePriority(item.priority)
                      return (
                        <SortablePathItem key={item.key} id={item.key}>
                          {({ setActivatorNodeRef, dragHandleProps }) => (
                            <>
                              <div
                                className={`path-table-row ${isExpanded ? 'expanded' : ''}`}
                                onClick={() => togglePathExpand(item.key)}>
                                <span
                                  className="path-drag"
                                  ref={setActivatorNodeRef}
                                  {...dragHandleProps}
                                  onClick={(event) => event.stopPropagation()}>
                                  <HolderOutlined />
                                </span>
                                <span className="path-rank">
                                  #{String(index + 1).padStart(2, '0')}
                                </span>
                                <span className="path-key">{item.key}</span>
                                <span className="path-priority">
                                  {priority === null ? (
                                    '-'
                                  ) : (
                                    <Tag color={PRIORITY_TAG_COLOR[priority.key] || 'default'}>
                                      {priority.key}
                                    </Tag>
                                  )}
                                </span>
                                <div className="path-rate-cell">
                                  <div className="path-rate-bar">
                                    <div
                                      className="path-rate-fill"
                                      style={{ width: `${Math.min(ratePercent, 100)}%` }}
                                    />
                                  </div>
                                  <span className="path-rate-text">
                                    {Math.round(ratePercent)}%
                                  </span>
                                </div>
                                <span className="path-count">
                                  {formatCount(item.exceptionCnt ?? item.cnt)}
                                </span>
                                <span className="path-expand-icon">
                                  {isExpanded ? <CaretDownOutlined /> : <CaretRightOutlined />}
                                </span>
                              </div>
                              {isExpanded && (
                                <div className="path-detail">
                                  {pathErrorLoading[item.key] ? (
                                    <Spin size="small" />
                                  ) : errorDetails.length === 0 ? (
                                    <div className="empty-block" style={{ padding: '12px 0' }}>
                                      暂无异常原因数据
                                    </div>
                                  ) : (
                                    errorDetails.map((detail) => (
                                      <div className="error-detail-item" key={detail.key}>
                                        <div className="error-detail-left">
                                          <div className="error-detail-tags">
                                            <Tag color="error">{detail.key}</Tag>
                                          </div>
                                          <div className="error-detail-meta">
                                            占总异常 {formatRate(detail.exceptionRate)}
                                          </div>
                                        </div>
                                        <Button
                                          type="link"
                                          size="small"
                                          icon={<ExportOutlined />}
                                          onClick={(event) => {
                                            event.stopPropagation()
                                            openSampleModal(detail.samples)
                                          }}>
                                          事件抽样
                                        </Button>
                                      </div>
                                    ))
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </SortablePathItem>
                      )
                    })}
                  </SortableContext>
                </DndContext>
              </>
            )}

            {pathStats.length > DEFAULT_PATH_LIMIT && (
              <div className="panel-footer">
                <span>
                  展示前 {DEFAULT_PATH_LIMIT} 个字段（共 {pathStats.length} 个异常字段）
                </span>
                {!showAllPaths ? (
                  <Button type="link" onClick={() => setShowAllPaths(true)}>
                    查看全部 &gt;
                  </Button>
                ) : (
                  <Button type="link" onClick={() => setShowAllPaths(false)}>
                    收起
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="analysis-panel impact-panel">
            <div className="panel-header">
              <h3 className="panel-title">影响范围</h3>
              <p className="panel-subtitle">
                共 {appIdStats.length} 个调用方 · 按请求校验不通过事件占比
              </p>
            </div>
            <div className="impact-list">
              {appIdStats.length === 0 ? (
                <div className="empty-block">暂无影响范围数据</div>
              ) : (
                appIdStats.map((item, index) => {
                  const ratePercent = toPercentNumber(item.exceptionRate)
                  return (
                    <div className="impact-item" key={item.key}>
                      <div className="impact-rank">#{index + 1}</div>
                      <div className="impact-main">
                        <div className="impact-key">{item.key}</div>
                        <div className="impact-bar-wrap">
                          <div className="impact-bar">
                            <div
                              className="impact-bar-fill"
                              style={{ width: `${Math.min(ratePercent, 100)}%` }}
                            />
                          </div>
                          <span className="impact-rate">{Math.round(ratePercent)}%</span>
                        </div>
                      </div>
                      <div className="impact-count-wrap">
                        <div className="impact-count">
                          {formatCount(item.exceptionCnt ?? item.cnt)}
                        </div>
                        <div className="impact-count-label">请求校验不通过事件</div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </Spin>

      <EventSampleModal
        open={sampleModal.open}
        samples={sampleModal.samples}
        onClose={closeSampleModal}
      />
    </div>
  )
}

export default Analysis
