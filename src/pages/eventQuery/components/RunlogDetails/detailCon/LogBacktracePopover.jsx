import { logLogBacktrace } from '@/services/script'
import { platform, platformEnum } from '@/utils'
import { useSelector } from 'react-redux'
import { message, Popover, Spin, Table } from 'antd'
import { useCallback, useMemo, useState } from 'react'

/** 从日志前几行解析版本号：v：1773731391460 / v: / version: */
function parseTraceLogVersion(traceLoggerData) {
  if (!Array.isArray(traceLoggerData) || traceLoggerData.length === 0) return null
  const head = traceLoggerData.slice(0, 8).join('\n')
  const m = head.match(/v\s*[:：]\s*(\d+)/i) || head.match(/version\s*:\s*(\d+)/i)
  return m ? Number(m[1]) : null
}

function parseConfigNoAndSceneType(logPrefix) {
  const nodePattern = /^([^\[]+)\[([^\]]+)\]$/
  const match = logPrefix?.trim()?.match(nodePattern)
  if (!match) return null
  const typeLabel = match[1].trim()
  if (typeLabel === '特征') {
    return { configNo: match[2].trim(), scriptSceneType: 'Feature' }
  }
  if (typeLabel === '属性') {
    return { configNo: match[2].trim(), scriptSceneType: 'Attribute' }
  }
  return null
}

function flattenLocalVariables(localVariables) {
  const rows = []
  ;(localVariables || []).forEach((scope, index) => {
    if (scope && typeof scope === 'object') {
      Object.keys(scope).forEach((key) => {
        const info = scope[key]
        const val = info?.value
        rows.push({
          key: `${index}_${key}`,
          name: key,
          type: info?.typeName ?? '',
          value: typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val ?? ''),
        })
      })
    }
  })
  return rows
}

function resolveTestPlatform(webSiteList) {
  if (platformEnum.NSE === platform && Array.isArray(webSiteList) && webSiteList.length > 0) {
    return webSiteList[0].value
  }
  return 'CTRIP'
}

export default function LogBacktracePopover({
  eventId,
  logPrefix,
  traceLoggerData,
  isSyncTraceLogger,
}) {
  const { webSite } = useSelector(({ common }) => ({ webSite: common.webSite }))
  const testPlatform = useMemo(
    () => resolveTestPlatform(webSite?.list),
    [webSite?.list]
  )

  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [rows, setRows] = useState([])

  const fetchBacktrace = useCallback(async () => {
    const parsed = parseConfigNoAndSceneType(logPrefix)
    if (!parsed) {
      message.warning('无法解析特征/属性节点')
      return
    }
    const version = parseTraceLogVersion(traceLoggerData)
    if (version == null || Number.isNaN(version)) {
      message.warning('未在日志中解析到版本号（v: 或 version:）')
      return
    }
    if (!eventId) {
      message.warning('缺少 eventId')
      return
    }
    setLoading(true)
    try {
      const res = await logLogBacktrace({
        configNo: parsed.configNo,
        eventId,
        scriptSceneType: parsed.scriptSceneType,
        isSyncTraceLogger,
        testPlatform,
        version,
      })
      const ok = res.code === '0' || res.code === 0
      if (!ok) {
        message.error(res.message || '日志回溯请求失败')
        setRows([])
        return
      }
      const payload = res.body ?? res.data
      const localVariables = payload?.localVariables
      setRows(flattenLocalVariables(localVariables))
    } catch (e) {
      message.error(e?.message || '日志回溯请求异常')
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [eventId, logPrefix, traceLoggerData, isSyncTraceLogger, testPlatform])

  const onOpenChange = (next) => {
    setOpen(next)
    if (next) {
      fetchBacktrace()
    }
  }

  const columns = [
    { title: '变量名', dataIndex: 'name', width: 120, ellipsis: true },
    { title: '变量类型', dataIndex: 'type', width: 100, ellipsis: true },
    { title: '变量值', dataIndex: 'value', ellipsis: true },
  ]

  const content = (
    <div className="log-backtrace-popover">
      {loading ? (
        <div style={{ padding: 24, textAlign: 'center' }}>
          <Spin />
        </div>
      ) : rows.length === 0 ? (
        <div style={{ padding: 12, minWidth: 200 }}>无可回溯内容</div>
      ) : (
        <Table
          size="small"
          pagination={false}
          scroll={{ y: 280 }}
          columns={columns}
          dataSource={rows}
        />
      )}
    </div>
  )

  return (
    <Popover
      open={open}
      onOpenChange={onOpenChange}
      title="本地变量"
      trigger="click"
      placement="bottomLeft"
      overlayClassName="log-backtrace-popover-overlay"
      content={content}>
      <span className="contentCollapse log-backtrace-trigger" onClick={(e) => e.stopPropagation()}>
        [日志回溯]
      </span>
    </Popover>
  )
}
