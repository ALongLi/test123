import { withNavigation } from '@/components/BasePage'
import { resultCode } from '@/components/flow/config'
import { getQConfig } from '@/services/common'
import { getDetailByEpNo, view } from '@/services/event-query'
import { getFatEnv, platform, platformEnum } from '@/utils'
import { isCanOption } from '@/utils/member'
import { useAsyncEffect } from 'ahooks'
import { LoadingOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Empty, Modal, Table, Tabs, Tag, Typography, Spin } from 'antd'
import { lazy, Suspense, startTransition, useEffect, useMemo, useRef, useState } from 'react'
// 性能优化(1a)：非默认 Tab 的子组件按需加载，减少详情页首屏 JS 体积
const ReactJson = lazy(() => import('react-json-view'))
const Attribute = lazy(() => import('./components/Attributes'))
const EventPath = lazy(() => import('./components/EventPath'))
const Feature = lazy(() => import('./components/Feature'))
const RuleDetail = lazy(() => import('./components/RuleDetail'))
const AsynclogDetails = lazy(() => import('./components/RunlogDetails/async'))
const SynclogDetails = lazy(() => import('./components/RunlogDetails/sync'))
const DataAssistant = lazy(() => import('./components/DataAssistant'))
const EventSplit = lazy(() => import('./components/EventSplit'))
const NewAndOr = lazy(() => import('@/components/NewAndOr'))
const { Paragraph } = Typography
// const { TabPane } = Tabs
import * as clogging from '@/utils/clogging'
import { useSelector } from 'react-redux'
import { serializeRiskFactAuditFields } from './utils/serializeRiskFactAudit'
// import './details.ctc.css'
import './index.scss'

/** qconfig logLimit.json 未配置 eventR-limit 时，按约 15KB 折算（与旧硬编码阈值一致） */
const DEFAULT_EVENT_REQUEST_LIMIT_MB = 15 / 1024

/** 「全部展开」弹窗确认阈值（写死 100KB；折叠判定用 QConfig eventR-limit） */
const JSON_EXPAND_CONFIRM_LIMIT = 100 * 1024

/** 仅估算 eventBody + ext 的字符长度，用于判断是否为大报文 */
function estimateRequestJsonSize(riskFact) {
  if (!riskFact) return 0
  let size = 0
  if (riskFact.eventBody !== undefined) {
    try {
      size += JSON.stringify(riskFact.eventBody).length
    } catch {
      /* 不可序列化字段跳过 */
    }
  }
  if (riskFact.ext !== undefined) {
    try {
      size += JSON.stringify(riskFact.ext).length
    } catch {
      /* 不可序列化字段跳过 */
    }
  }
  return size
}

/** 懒加载 Tab 内容：配合 destroyInactiveTabPane，仅激活 Tab 才下载对应 chunk */
function LazyTabPane({ children }) {
  return (
    <Suspense fallback={<div style={{ padding: 16, color: '#999' }}>加载中...</div>}>
      {children}
    </Suspense>
  )
}

function formatRuntimeValue(value) {
  if (value === undefined || value === null || value === '') return '-'
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value)
    } catch {
      return String(value)
    }
  }
  return String(value)
}

function buildExecConditionExpression(conditionStr, highlightID, testParameters) {
  if (!conditionStr) return ''
  try {
    const conditionObj = JSON.parse(conditionStr)
    conditionObj.conditions?.forEach((item) => {
      item.conditions?.forEach((item2) => {
        const { id, leftValue } = item2
        if (highlightID && highlightID[id] != undefined) {
          item2.runtimeValue = formatRuntimeValue(testParameters?.[leftValue])
        }
      })
    })
    return JSON.stringify(conditionObj)
  } catch {
    return conditionStr
  }
}

function hasUnauthorizedConditionContent(condition) {
  if (condition == null || condition === '') return false
  let conditionStr = condition
  if (typeof condition !== 'string') {
    try {
      conditionStr = JSON.stringify(condition)
    } catch {
      return false
    }
  }
  try {
    const conditionObj = JSON.parse(conditionStr)
    const groups = conditionObj?.conditions
    if (!Array.isArray(groups) || groups.length === 0) return false
    return groups.some(
      (group) =>
        Array.isArray(group?.conditions) &&
        group.conditions.some((item) => item?.leftValue || item?.operator || item?.rightValue)
    )
  } catch {
    return false
  }
}

function isDisplayableUnauthorizedRule(rule) {
  if (rule?.errorMessage) return true
  return hasUnauthorizedConditionContent(rule?.condition)
}

export const frontSiteType = () => {
  const hostname = location.hostname.split('.')
  return hostname[0]
}
export const frontSite = frontSiteType()
export default withNavigation(({ query, roles, tenantDomain }) => {
  const { rsk_tenant_id } = tenantDomain
  function callback(key) {
    setTabKey(key)
  }

  // risklabel默认actionKey设置为7
  const { eventId, actionKey = rsk_tenant_id === 'risklabel' ? '7' : '1' } = query || {}

  const oldLink = `http://configs.infosec.ctripcorp.com/event/${eventId}`

  const [notice, setNotice] = useState({})

  const [tabKey, setTabKey] = useState(actionKey)
  const [details, setDetails] = useState({})
  const [evenType, setEvenType] = useState('')
  const [decisionResult, setDecisionResult] = useState(resultCode || [])
  const [showChat, setShowChat] = useState(false)
  const [contractValidationTab, setContractValidationTab] = useState('request')

  // 日志 Tab 折叠阈值（logLimit.json → up-limit）
  const [logContentCollapseLimit, setLogContentCollapseLimit] = useState()
  // 接入请求大报文阈值（logLimit.json → eventR-limit，单位 MB）
  const [eventRequestLimitMb, setEventRequestLimitMb] = useState(DEFAULT_EVENT_REQUEST_LIMIT_MB)
  // 大报文下「全部展开 / 全部折叠」；切换 eventId 时重置
  const [requestJsonExpandedAll, setRequestJsonExpandedAll] = useState(false)
  const [requestExpandConfirmOpen, setRequestExpandConfirmOpen] = useState(false)
  const [requestExpandConfirmLoading, setRequestExpandConfirmLoading] = useState(false)
  const userInfo = useSelector((state) => state.common?.userInfo)

  const [detailFetchDone, setDetailFetchDone] = useState(false)
  // 性能优化(1d)：标记当前 eventId 下决策结果大字段是否已 stringify
  const auditFieldsSerializedRef = useRef(false)
  const detailExpired = detailFetchDone && !details?.riskFact
  const detailRetentionDays =
    details?.detailStorageDays || details?.retainDays || details?.eventDetailRetainDays || '--'

  // 性能优化(1d)：切换 eventId 时重置，新事件需重新 stringify
  useEffect(() => {
    auditFieldsSerializedRef.current = false
    setRequestJsonExpandedAll(false)
  }, [eventId])

  // 性能优化(1d)：仅打开稽核 Tab（5/6）时再 stringify，配合 1b 去掉首屏 stringify
  useEffect(() => {
    if (!detailFetchDone) return
    if (tabKey !== '5' && tabKey !== '6') return
    if (!details?.riskFact || auditFieldsSerializedRef.current) return

    const riskFact = { ...details.riskFact }
    if (!serializeRiskFactAuditFields(riskFact)) {
      auditFieldsSerializedRef.current = true
      return
    }

    auditFieldsSerializedRef.current = true
    startTransition(() => {
      setDetails((prev) => ({ ...prev, riskFact }))
    })
  }, [tabKey, details, detailFetchDone])

  useAsyncEffect(async () => {
    try {
      const { eventId } = query || {}
      let details = {}

      // 性能优化(1b)：日志配置与详情接口并行，缩短首屏等待
      const [limitResult, detailResult] = await Promise.all([
        getQConfig('logLimit').catch(() => ({ data: {} })),
        view(eventId),
      ])
      const logLimitConfig = limitResult?.data || {}
      setLogContentCollapseLimit(Number(logLimitConfig['up-limit']) || 0.03)
      // eventR-limit：接入请求大报文阈值（MB），未配置时使用 DEFAULT_EVENT_REQUEST_LIMIT_MB
      const eventRLimitMb = Number(logLimitConfig['eventR-limit'])
      setEventRequestLimitMb(
        Number.isFinite(eventRLimitMb) && eventRLimitMb > 0
          ? eventRLimitMb
          : DEFAULT_EVENT_REQUEST_LIMIT_MB
      )

      const { body } = detailResult
      // 不在此处 stringify finalResult 等字段，由 1d 在稽核 Tab 打开时处理
      body.riskFact = body.riskFact || {}
      body.decisionFlowIndicators = body?.decisionFlowIndicators?.sort(
        (a, b) => b.indicators.length - a.indicators.length
      )
      details = body
      
      const ext = details.riskFact?.ext || {}
      const { nse_switch_async_request, syncEngineByPass } = ext
      const { eventPoint = '' } = details?.riskFact || {}

      if (nse_switch_async_request) {
        setEvenType('(场景迁移)')
      } else if (syncEngineByPass) {
        setEvenType('(旁路)')
      } else {
        setEvenType('(正式)')
      }

      setDetails(details)

      // 性能优化(1b)：决策枚举不阻塞详情主数据渲染
      if (eventPoint) {
        getDetailByEpNo(eventPoint).then((res) => {
          if (res.code == '0' && res?.body?.descriptions) {
            setDecisionResult(
              res.body.descriptions.map((item) => ({
                value: item.code,
                label: item.name,
              }))
            )
          }
        })
      }

      if (actionKey != '1') {
        callback(actionKey)
      }
    } finally {
      setDetailFetchDone(true)
    }
  }, [])

  const genRequestInfo = () => {
    const riskFact = details.riskFact || {}
    const data = {
      eventPoint: riskFact.eventPoint,
      eventId: riskFact.eventId,
      appId: riskFact.appId,
      eventBody: riskFact.eventBody,
      ext: riskFact.ext,
      requestTime: riskFact.requestTime,
      requestReceive: riskFact.requestReceive,
    }

    return data
  }

  const [loading, setLoading] = useState(true) //接入请求的loading
  const [requestInfo, setRequestInfo] = useState({})

  // 监听details的变化,数据加载完成后更新状态
  useEffect(() => {
    if (!detailFetchDone) {
      setLoading(true)
      return
    }
    // 详情已返回但 riskFact 为空：不再转圈，展示空对象即可
    if (!details?.riskFact) {
      setRequestInfo({})
      setLoading(false)
      return
    }

    setLoading(true) //开始处理数据前显示loading

    const data = genRequestInfo()
    setRequestInfo(data)

    setLoading(false)
  }, [details, detailFetchDone])

  const genRequestAndProp = () => {
    const { riskFact = {} } = details
    const data = {
      eventPoint: riskFact.eventPoint,
      eventId: riskFact.eventId,
      appId: riskFact.appId,
      eventBody: riskFact.eventBody,
      ext: riskFact.ext,
      requestTime: riskFact.requestTime,
      requestReceive: riskFact.requestReceive,
      properties: riskFact.properties,
    }

    return data
  }

  // 复制报文：text 传函数，点击时才 stringify（避免大报文每次渲染都序列化）。
  // 须用 copyable.text，勿用 onCopy + clipboard——未设 text 时 antd 只会复制「复制报文」字样。
  const getRequestText = () => JSON.stringify(genRequestInfo())
  const getRequestWithPropsText = () => JSON.stringify(genRequestAndProp())

  const requestJsonSize = useMemo(
    () => estimateRequestJsonSize(details?.riskFact),
    [details]
  )
  const isLargeRequestJson = requestJsonSize > eventRequestLimitMb * 1024 * 1024

  const handleToggleRequestJsonExpand = () => {
    if (requestJsonExpandedAll) {
      setRequestJsonExpandedAll(false)
      return
    }
    // 超过 100KB 才弹窗；介于 eventR-limit 与 100KB 之间可直接展开
    if (requestJsonSize > JSON_EXPAND_CONFIRM_LIMIT) {
      setRequestExpandConfirmLoading(false)
      setRequestExpandConfirmOpen(true)
      return
    }
    setRequestJsonExpandedAll(true)
  }

  const handleConfirmRequestJsonExpand = () => {
    if (requestExpandConfirmLoading) return
    setRequestExpandConfirmLoading(true)
    setTimeout(() => {
      setRequestJsonExpandedAll(true)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setRequestExpandConfirmOpen(false)
        })
      })
    }, 50)
  }

  const handleCancelRequestJsonExpand = () => {
    if (requestExpandConfirmLoading) return
    setRequestExpandConfirmOpen(false)
  }

  const renderValidationSection = (title, list, type) => {
    const sectionData = list || []
    return (
      <Card title={title} variant="borderless" style={{ marginBottom: '20px' }}>
        {sectionData.length > 0 ? (
          sectionData.map((contract, contractIndex) => (
            <Card
              key={`${type}-${contractIndex}`}
              title={`${contract.scene || '-'}`}
              size="small"
              style={{ marginBottom: '16px' }}
              type="inner">
              <Table
                dataSource={contract.itemResults || []}
                pagination={false}
                rowKey={(record, index) => `${contract.scene}-${type}-${index}`}
                size="small"
                columns={[
                  {
                    title: '字段路径',
                    dataIndex: 'path',
                    width: '40%',
                    sorter: (a, b) => (a?.path || '').localeCompare(b?.path || ''),
                    render: (text) => <span style={{ fontFamily: 'monospace' }}>{text}</span>,
                  },
                  {
                    title: '校验结果',
                    dataIndex: 'result',
                    width: '20%',
                    sorter: (a, b) => {
                      if (a.result === b.result) {
                        return (a?.path || '').localeCompare(b?.path || '')
                      }
                      return a.result ? 1 : -1
                    },
                    defaultSortOrder: 'ascend',
                    render: (result) => (
                      <Tag color={result ? 'green' : 'red'}>{result ? '通过' : '拒绝'}</Tag>
                    ),
                  },
                  {
                    title: '错误描述',
                    dataIndex: 'errorMessage',
                    width: '40%',
                    render: (text) => text || '-',
                  },
                ]}
              />
            </Card>
          ))
        ) : (
          <Empty description={`暂无${title}数据`} />
        )}
      </Card>
    )
  }

  const normalizeUnauthorizedResults = (raw) => {
    if (!raw) return []
    if (Array.isArray(raw)) return raw
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed : []
      } catch {
        return []
      }
    }
    return []
  }

  const normalizeConditionData = (condition) => {
    if (condition == null || condition === '') return ''
    if (typeof condition === 'string') return condition
    try {
      return JSON.stringify(condition)
    } catch {
      return ''
    }
  }

  const renderUnauthorizedSection = (list) => {
    const sectionData = Array.isArray(list) ? list : []
    const epNo = details?.riskFact?.eventPoint
    const rules = []

    sectionData.forEach((item, idx) => {
      const results = normalizeUnauthorizedResults(item?.unauthorizedResults)
      results.forEach((rule, ruleIdx) => {
        if (!isDisplayableUnauthorizedRule(rule)) return
        const highlightID = rule?.result?.conditionResults || {}
        const unauthorizedCondition = normalizeConditionData(rule?.condition)
        rules.push({
          key: `${item.scene || idx}-${ruleIdx}`,
          scene: item.scene,
          desc: rule?.desc,
          conditionExpression: buildExecConditionExpression(
            unauthorizedCondition,
            highlightID,
            rule?.testParameters
          ),
          configNo: item.configNo || rule?.configNo,
          result: rule?.result?.finalResult,
          highlightID,
          errorMessage: rule?.errorMessage,
        })
      })
    })

    if (!rules.length) {
      return (
        <Card title="越权校验" variant="borderless" style={{ marginBottom: '20px' }}>
          <Empty description="暂无越权校验数据" />
        </Card>
      )
    }

    const sceneMap = rules.reduce((acc, rule) => {
      const sceneKey = rule.scene || '-'
      if (!acc[sceneKey]) {
        acc[sceneKey] = []
      }
      acc[sceneKey].push(rule)
      return acc
    }, {})

    return (
      <Card title="越权校验" variant="borderless" style={{ marginBottom: '20px' }}>
        <Suspense fallback={<div style={{ padding: 16, color: '#999' }}>加载中...</div>}>
          {Object.entries(sceneMap).map(([scene, sceneRules]) => (
            <Card
              key={scene}
              title={scene}
              size="small"
              style={{ marginBottom: '16px' }}
              type="inner">
              {sceneRules.map((rule, index) => (
                <Card
                  key={rule.key}
                  size="small"
                  type="inner"
                  style={{ marginBottom: index === sceneRules.length - 1 ? 0 : 16 }}
                  title={
                    <>
                      <span>{rule.desc || `越权规则 ${index + 1}`}</span>
                      {rule.result !== undefined && rule.result !== null ? (
                        <Tag
                          color={rule.result ? 'green' : 'red'}
                          style={{ marginLeft: 8 }}>
                          {rule.result ? '通过' : '拒绝'}
                        </Tag>
                      ) : null}
                    </>
                  }>
                  {rule.errorMessage ? (
                    <div style={{ marginBottom: 8, color: '#ff4d4f' }}>{rule.errorMessage}</div>
                  ) : null}
                  <NewAndOr
                    data={rule.conditionExpression}
                    mode="exec"
                    epNo={epNo}
                    configNo={rule.configNo}
                    configVersion=""
                    configType="BIZ_SCENE_CONTRACT"
                    highlightID={rule.highlightID}
                    showTips={false}
                    readOnlyDisplay
                  />
                </Card>
              ))}
            </Card>
          ))}
        </Suspense>
      </Card>
    )
  }

  const items = [
    {
      label: '接入请求',
      key: '1',
      destroyInactiveTabPane: true,
      children: (
        <>
          <div className="inline-block mt10">
            <Paragraph
              className="mr10 font-size-14 font-bold"
              style={{ color: '#0909e1' }}
              copyable={{
                tooltips: ['复制', '复制成功'],
                text: getRequestText,
              }}>
              复制报文
            </Paragraph>
            <Paragraph
              className="mr10  font-size-14 font-bold"
              style={{ color: '#0909e1' }}
              copyable={{
                tooltips: ['复制', '复制成功'],
                text: getRequestWithPropsText,
              }}>
              复制报文(含属性和特征)
            </Paragraph>
            {isLargeRequestJson && (
              <Button type="primary" size="small" onClick={handleToggleRequestJsonExpand}>
                {requestJsonExpandedAll ? '全部折叠' : '全部展开'}
              </Button>
            )}
            <Modal
              open={requestExpandConfirmOpen}
              title="报文较大，可能导致页面卡顿"
              okText={requestExpandConfirmLoading ? <LoadingOutlined spin /> : '继续展开'}
              cancelText="取消"
              onOk={handleConfirmRequestJsonExpand}
              onCancel={handleCancelRequestJsonExpand}
              afterClose={() => setRequestExpandConfirmLoading(false)}
              maskClosable={!requestExpandConfirmLoading}
              keyboard={!requestExpandConfirmLoading}
              closable={!requestExpandConfirmLoading}
              cancelButtonProps={{ disabled: requestExpandConfirmLoading }}
              okButtonProps={{ disabled: requestExpandConfirmLoading }}
            />
          </div>
          <Spin spinning={loading}>
            {!loading && (
              <Suspense
                fallback={<div style={{ padding: 16, color: '#999' }}>加载 JSON 查看器…</div>}>
                <ReactJson
                  key={isLargeRequestJson ? (requestJsonExpandedAll ? 'expanded' : 'collapsed') : 'normal'}
                  src={requestInfo}
                  name={false}
                  style={{ wordBreak: 'break-all' }}
                  {...(isLargeRequestJson
                    ? {
                        collapsed: requestJsonExpandedAll ? false : 1,
                        collapseStringsAfterLength: requestJsonExpandedAll ? false : 256,
                        groupArraysAfterLength: requestJsonExpandedAll ? 1000000 : 100,
                        shouldCollapse: requestJsonExpandedAll
                          ? false
                          : (field) => field.name === 'eventBody' || field.name === 'ext',
                      }
                    : {})}
                />
              </Suspense>
            )}
          </Spin>
        </>
      ),
    },
    {
      label: '属性列表',
      key: '2',
      destroyInactiveTabPane: true,

      children: (
        <LazyTabPane>
          <Attribute tenantDomain={tenantDomain} query={query} details={details} />
        </LazyTabPane>
      ),
    },
    // 后端说这个权限是sc的，直接去掉
    // isCanOption(roles, ['risk_event_feature:view']) && {
    {
      label: '特征列表',
      key: '3',
      destroyInactiveTabPane: true,

      children: (
        <LazyTabPane>
          <Feature query={query} tenantDomain={tenantDomain} details={details} />
        </LazyTabPane>
      ),
    },
    rsk_tenant_id == 'finance'
      ? {
          label: '指标列表',
          key: '4',
          destroyInactiveTabPane: true,

          children: (
            <>
              {(details?.decisionFlowIndicators || []).map((item) => {
                return (
                  <Card
                    title={item.flowId + '(' + (item.async ? '观察' : '正式') + ')'}
                    key={item.flowId}
                    variant="borderless"
                    style={{
                      marginTop: '20px',
                    }}>
                    <Table
                      dataSource={item.indicators}
                      pagination={false}
                      rowKey="name"
                      bordered
                      columns={[
                        {
                          title: '指标名称',
                          dataIndex: 'name',
                          copyable: true,
                          width: '20%',
                        },
                        {
                          title: '指标描述',
                          dataIndex: 'desc',
                          valueType: 'select',
                          width: '15%',
                        },
                        {
                          title: '指标值',
                          dataIndex: 'value',
                          width: '35%',
                          render: (text) => text?.toString(),
                        },
                        {
                          title: '是否为默认值',
                          dataIndex: 'isDefaultValue',
                          render: (text) => text.toString(),
                        },
                      ]}
                    />
                  </Card>
                )
              })}
            </>
          ),
        }
      : null,
    {
      label: '稽核路径',
      key: '5',
      destroyInactiveTabPane: true,

      children: (
        <LazyTabPane>
          {tabKey == 5 && (
            <Spin spinning={loading}>
              <RuleDetail
                tabKey={tabKey}
                dataSource={details}
                sync={0}
                oldLink={oldLink}
                decisionResult={decisionResult}
                roles={roles}></RuleDetail>
            </Spin>
          )}
        </LazyTabPane>
      ),
    },

    details.hasSplitEvent
      ? {
          label: '拆分事件结果',
          key: 'hasSplitEvent',
          destroyInactiveTabPane: true,

          children: (
            <LazyTabPane>
              <EventSplit eventId={eventId} />
            </LazyTabPane>
          ),
        }
      : null,

    isCanOption(roles, ['system_tools_d:view', 'B00000235'])
      ? {
          label: '稽核路径（开发版）',
          key: '6',
          destroyInactiveTabPane: true,

          children: (
            <LazyTabPane>
              <EventPath
                tabKey={tabKey}
                oldLink={oldLink}
                dataSource={details}
                sync={0}
                decisionResult={decisionResult}
                roles={roles}
              />
            </LazyTabPane>
          ),
        }
      : null,
    {
      label: '同步日志详情',
      key: '7',
      destroyInactiveTabPane: true,

      children: (
        <LazyTabPane>
          {tabKey == 7 && (
            <>
              {notice.eventNotice && (
                <Alert
                  type="warning"
                  showIcon
                  style={{ marginBottom: 12 }}
                  message={notice.eventNotice}
                />
              )}
              <SynclogDetails
                attributeAndFeature={{
                  ...details?.riskFact?.attributes,
                  ...details?.riskFact?.features,
                }}
                requestReceive={details?.riskFact?.requestReceive}
                roles={roles}
                collapseLimit={logContentCollapseLimit}
                showChat={showChat}
              />
            </>
          )}
        </LazyTabPane>
      ),
    },
    {
      label: '异步日志详情',
      key: '8',
      destroyInactiveTabPane: true,

      children: (
        <LazyTabPane>
          {tabKey == 8 && (
            <>
              {notice.eventNotice && (
                <Alert
                  type="warning"
                  showIcon
                  style={{ marginBottom: 12 }}
                  message={notice.eventNotice}
                />
              )}
              <AsynclogDetails
                attributeAndFeature={{
                  ...details?.riskFact?.attributes,
                  ...details?.riskFact?.features,
                }}
                requestReceive={details?.riskFact?.requestReceive}
                roles={roles}
                collapseLimit={logContentCollapseLimit}
                showChat={showChat}
              />
            </>
          )}
        </LazyTabPane>
      ),
    },
    {
      label: '契约校验',
      key: '9',
      destroyInactiveTabPane: true,

      children: (
        <>
          <Tabs
            activeKey={contractValidationTab}
            onChange={setContractValidationTab}
            items={[
              {
                key: 'request',
                label: '入参校验',
                children: renderValidationSection(
                  '入参校验',
                  details?.contractValidationResults?.request,
                  'request'
                ),
              },
              {
                key: 'result',
                label: '出参校验',
                children: renderValidationSection(
                  '出参校验',
                  details?.contractValidationResults?.result,
                  'result'
                ),
              },
              {
                key: 'unauthorized',
                label: '越权校验',
                forceRender: true,
                children: renderUnauthorizedSection(details?.contractValidationResults?.request),
              },
              {
                key: 'attribute',
                label: '属性校验',
                children: renderValidationSection(
                  '属性校验',
                  details?.contractValidationResults?.attribute,
                  'attribute'
                ),
              },
            ]}
          />
        </>
      ),
    },
    isCanOption(roles, ['M00000137'])
      ? {
          label: '数据分析助手',
          key: 'dataAssistant',
          destroyInactiveTabPane: false,
          children: (
            <LazyTabPane>
              <DataAssistant eventId={eventId} tabKey={tabKey} />
            </LazyTabPane>
          ),
        }
      : null,
  ].filter(Boolean)
  useEffect(() => {
    const isAllow = async () => {
      try {
        const { data: allowList } = await getQConfig('attrbuteApprover')
        const aiChatAllowList = allowList.aiChatAllowList
        const isAiAuth = aiChatAllowList.includes(userInfo.employeeNo)
        setShowChat(isAiAuth)
      } catch (error) {
        console.error('检查用户权限时出错:', error)
        clogging.custom({
          type: 'error',
          title: '检查用户权限出错',
          message: error.message,
        })
        return false
      }
    }
    isAllow()
  }, [])

  useAsyncEffect(async () => {
    const { code, data } = await getQConfig('notice')

    setNotice(data)
  }, [])

  return (
    <>
      <div className="main-con">
        <h3
          className="main-title"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            paddingRight: '24px',
            fontSize: '16px',
          }}>
          <div>
            事件查询详情
            <span
              style={{
                color: 'red',
                display: 'inline-block',
                marginLeft: '5px',
              }}>
              {evenType}
            </span>
            <span style={{ marginLeft: '5px' }}>
              {details.tags?.map((item, i) => {
                return (
                  <Tag key={i} color={item.colorCode}>
                    {item.desc}
                  </Tag>
                )
              })}
            </span>
          </div>
          <div>
            {details.riskFact?.ext?.timeout && (
              <Tag
                style={{
                  height: '24px',
                  lineHeight: '24px',
                  fontSize: '14px',
                }}
                key="timeout"
                color={'#d6261d'}>
                超时事件
              </Tag>
            )}

            {platformEnum.NSE == platform && rsk_tenant_id == 'finance' && (
              <>
                {details.originEventId && (
                  <Button
                    type="primary"
                    size="small"
                    style={{
                      marginRight: '12px',
                      backgroundColor: 'rgb(195,57,1)',
                      borderColor: 'rgb(195,57,1)',
                    }}
                    onClick={() => {
                      if (frontSite === platformEnum.AML) {
                        window.parent.postMessage(
                          {
                            type: 'openPage',
                            url: `detailsView?eventId=${details.originEventId}&label=${details.originEventId}`,
                          },
                          '*'
                        )
                      } else {
                        window.open(`detailsView?eventId=${details.originEventId}`)
                      }
                    }}>
                    命中缓存
                  </Button>
                )}

                <Button
                  type="primary"
                  size="small"
                  onClick={() => {
                    const fatEnv = getFatEnv()
                    if (fatEnv) {
                      window.open(
                        `http://configs.infosec.${fatEnv}.qa.nt.ctripcorp.com/event/${eventId}`
                      )
                    } else {
                      window.open(`http://configs.infosec.ctripcorp.com/event/${eventId}`)
                    }
                  }}>
                  查看旧版
                </Button>
              </>
            )}
          </div>
        </h3>
        <div className="con-bg event-detail">
          {detailExpired && (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 12 }}
              message={`当前事件详情存储时长为 ${detailRetentionDays} 天，已过期`}
            />
          )}
          <Tabs
            defaultActiveKey={actionKey}
            onChange={callback}
            items={items}
            // destroyInactiveTabPane
            // destroyOnHidden={true}
            // destroyOnClose={true}
          ></Tabs>
        </div>
      </div>
      {/* {showChat && <ChatContent />} */}
    </>
  )
})
