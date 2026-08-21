import {
  dataLogCount,
  dataLogErrorDetail,
  monitorEventCount,
} from '@/services/business-contract/bizScene'
import {
  CaretDownOutlined,
  CaretRightOutlined,
  ExportOutlined,
  LineChartOutlined,
  RiseOutlined,
  TeamOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { Button, DatePicker, Modal, Spin, Tag, message } from 'antd'
import dayjs from 'dayjs'
import { useCallback, useEffect, useMemo, useState } from 'react'
import './index.scss'

const { RangePicker } = DatePicker
const TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss'
const DEFAULT_PATH_LIMIT = 10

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
  const [expandedPaths, setExpandedPaths] = useState([])
  const [pathErrorMap, setPathErrorMap] = useState({})
  const [pathErrorLoading, setPathErrorLoading] = useState({})
  const [sampleModal, setSampleModal] = useState({
    open: false,
    title: '',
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

  const displayedPathStats = useMemo(() => {
    if (showAllPaths) {
      return pathStats
    }
    return pathStats.slice(0, DEFAULT_PATH_LIMIT)
  }, [pathStats, showAllPaths])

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

  const openSampleModal = (title, samples = []) => {
    setSampleModal({
      open: true,
      title,
      samples: samples || [],
    })
  }

  const statCards = [
    {
      title: '总事件',
      value: formatCount(monitorData.totalCount),
      color: '#1f1f1f',
      icon: <LineChartOutlined style={{ color: '#8c8c8c' }} />,
    },
    {
      title: '异常事件',
      value: formatCount(monitorData.exceptionCount),
      color: '#ff4d4f',
      icon: <WarningOutlined style={{ color: '#ff4d4f' }} />,
    },
    {
      title: '异常率',
      value: formatRate(monitorData.exceptionRate),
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
                  onChange={(checked) => {
                    if (checked) {
                      const range = opt.getRange()
                      setTimePreRangeOpt(opt.key)
                      setTimeRange(range)
                      setPickerOpen(false)
                      syncUrl(range)
                    }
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

      <h2 className="analysis-title">子契约 {configNo || '-'} 异常分析</h2>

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
            </div>

            {displayedPathStats.length === 0 ? (
              <div className="empty-block">暂无异常字段数据</div>
            ) : (
              <>
                <div className="path-table-head">
                  <span>#</span>
                  <span>字段路径</span>
                  <span>异常率</span>
                  <span>异常事件</span>
                  <span />
                </div>
                {displayedPathStats.map((item, index) => {
                  const isExpanded = expandedPaths.includes(item.key)
                  const errorDetails = pathErrorMap[item.key] || []
                  const ratePercent = toPercentNumber(item.exceptionRate)
                  return (
                    <div key={item.key}>
                      <div
                        className={`path-table-row ${isExpanded ? 'expanded' : ''}`}
                        onClick={() => togglePathExpand(item.key)}>
                        <span className="path-rank">#{String(index + 1).padStart(2, '0')}</span>
                        <span className="path-key">{item.key}</span>
                        <div className="path-rate-cell">
                          <div className="path-rate-bar">
                            <div
                              className="path-rate-fill"
                              style={{ width: `${Math.min(ratePercent, 100)}%` }}
                            />
                          </div>
                          <span className="path-rate-text">{Math.round(ratePercent)}%</span>
                        </div>
                        <span className="path-count">{formatCount(item.exceptionCnt ?? item.cnt)}</span>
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
                                    openSampleModal(`${item.key} - ${detail.key}`, detail.samples)
                                  }}>
                                  查看全部样本
                                </Button>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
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
                共 {appIdStats.length} 个调用方 · 按异常事件占比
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
                        <div className="impact-count-label">异常事件</div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </Spin>

      <Modal
        title="样本事件"
        open={sampleModal.open}
        footer={null}
        width={760}
        onCancel={() => setSampleModal({ open: false, title: '', samples: [] })}>
        <div className="sample-list">
          {sampleModal.samples.length === 0 ? (
            <div className="empty-block">暂无样本数据</div>
          ) : (
            sampleModal.samples.map((sample, index) => (
              <div className="sample-item" key={`${sample}-${index}`}>
                <a
                  href={`/event-query/detailsView?eventId=${encodeURIComponent(sample)}`}
                  target="_blank"
                  rel="noreferrer">
                  {sample}
                </a>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  )
}

export default Analysis
