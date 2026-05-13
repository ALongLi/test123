import { withNavigation } from '@/components/BasePage'
import { resultCode } from '@/components/flow/config'
import { getQConfig } from '@/services/common'
import { getDetailByEpNo, view } from '@/services/event-query'
import { getFatEnv, platform, platformEnum } from '@/utils'
import { isCanOption } from '@/utils/member'
import { useAsyncEffect } from 'ahooks'
import { Button, Card, Empty, Table, Tabs, Tag, Typography, Spin, Alert } from 'antd'
import { useEffect, useState } from 'react'
import ReactJson from 'react-json-view'
import Attribute from './components/Attributes'
import EventPath from './components/EventPath'
import Feature from './components/Feature'
import RuleDetail from './components/RuleDetail'
import AsynclogDetails from './components/RunlogDetails/async'
import SynclogDetails from './components/RunlogDetails/sync'
const { Paragraph } = Typography
// const { TabPane } = Tabs
import * as clogging from '@/utils/clogging'
import { useSelector } from 'react-redux'
import DataAssistant from './components/DataAssistant'
import EventSplit from './components/EventSplit'
// import './details.ctc.css'
import './index.scss'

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
  const { eventId, actionKey = rsk_tenant_id === 'risklabel' ? '7' : '1', simId } = query || {}

  const oldLink = `http://configs.infosec.ctripcorp.com/event/${eventId}`

  const [notice, setNotice] = useState({})

  const [tabKey, setTabKey] = useState(actionKey)
  const [details, setDetails] = useState({})
  const [evenType, setEvenType] = useState('')
  const [decisionResult, setDecisionResult] = useState(resultCode || [])
  const [showChat, setShowChat] = useState(false)

  //日志大文件上限
  const [logContentCollapseLimit, setLogContentCollapseLimit] = useState()
  const userInfo = useSelector((state) => state.common?.userInfo)

  const [detailFetchDone, setDetailFetchDone] = useState(false)

  useAsyncEffect(async () => {
    try {
      // qconfig请求日志折叠的上限
      const { code: limitCode, data: limitData } = await getQConfig('logLimit')
      setLogContentCollapseLimit(Number(limitData['up-limit']) || 0.03)

      const { eventId } = query || {}
      let details = {}
      // const eventId ="b9493e74-d817-4b3f-ade0-7a55fd201db4"
      const { body } = await view(eventId)
      if (body?.riskFact) {
        body.riskFact.finalResult = JSON.stringify(body.riskFact.finalResult)
        body.riskFact.finalResultGroupByScene = JSON.stringify(
          body.riskFact.finalResultGroupByScene
        )
        body.riskFact.finalResult4Async = JSON.stringify(body.riskFact.finalResult4Async)
        body.riskFact.finalResultGroupByScene4Async = JSON.stringify(
          body.riskFact.finalResultGroupByScene4Async
        )
      }
      body.riskFact = body.riskFact || {}
      body.decisionFlowIndicators = body?.decisionFlowIndicators?.sort(
        (a, b) => b.indicators.length - a.indicators.length
      )
      details = body
      const ext = details.riskFact?.ext || {}
      const { nse_switch_async_request, syncEngineByPass } = ext
      const { eventPoint = '' } = details?.riskFact || {}
      const res = await getDetailByEpNo(eventPoint)
      if (res.code == '0') {
        console.log(res?.body?.descriptions)
        const decisionList = res?.body?.descriptions.map((item) => ({
          value: item.code,
          label: item.name,
        }))
        setDecisionResult(decisionList)
      }
      if (nse_switch_async_request) {
        // 场景迁移
        setEvenType('(场景迁移)')
      } else if (syncEngineByPass) {
        // 旁路
        setEvenType('(旁路)')
      } else {
        // 正式
        setEvenType('(正式)')
      }

      setDetails(details)

      // const celldata = cellMergeOpt(filteredPropertyList, filteredFeatureList, 'all')
      // setMergeCell({ ...celldata })

      if (actionKey != '1') {
        //如果跳过来是其它选项卡，手动触发下切换事件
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
              copyable={{ text: JSON.stringify(genRequestInfo()) }}>
              复制报文
            </Paragraph>
            <Paragraph
              className="mr10  font-size-14 font-bold"
              style={{ color: '#0909e1' }}
              copyable={{ text: JSON.stringify(genRequestAndProp()) }}>
              复制报文(含属性和特征)
            </Paragraph>
          </div>
          {/* <ReactJson src={genRequestInfo()} style={{ wordBreak: 'break-all' }} /> */}
          <Spin spinning={loading}>
            <ReactJson src={requestInfo} style={{ wordBreak: 'break-all' }} />
          </Spin>
        </>
      ),
    },
    {
      label: '属性列表',
      key: '2',
      destroyInactiveTabPane: true,

      children: (
        <>
          <Attribute tenantDomain={tenantDomain} query={query} details={details} />
        </>
      ),
    },
    // 后端说这个权限是sc的，直接去掉
    // isCanOption(roles, ['risk_event_feature:view']) && {
    {
      label: '特征列表',
      key: '3',
      destroyInactiveTabPane: true,

      children: (
        <>
          <Feature query={query} tenantDomain={tenantDomain} details={details} />
        </>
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
                          render: (text) => {
                            return text ? text.toString() : ''
                          },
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
        <>
          {tabKey == 5 && (
            <RuleDetail
              tabKey={tabKey}
              dataSource={details}
              sync={0}
              oldLink={oldLink}
              decisionResult={decisionResult}
              roles={roles}></RuleDetail>
          )}
        </>
      ),
    },

    details.hasSplitEvent
      ? {
          label: '拆分事件结果',
          key: 'hasSplitEvent',
          destroyInactiveTabPane: true,

          children: (
            <>
              <EventSplit eventId={eventId} />
            </>
          ),
        }
      : null,

    isCanOption(roles, ['system_tools_d:view', 'B00000235'])
      ? {
          label: '稽核路径（开发版）',
          key: '6',
          destroyInactiveTabPane: true,

          children: (
            <>
              <EventPath
                tabKey={tabKey}
                oldLink={oldLink}
                dataSource={details}
                sync={0}
                decisionResult={decisionResult}
                roles={roles}
              />
            </>
          ),
        }
      : null,
    {
      label: '同步日志详情',
      key: '7',
      destroyInactiveTabPane: true,

      children: (
        <>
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
        </>
      ),
    },
    {
      label: '异步日志详情',
      key: '8',
      destroyInactiveTabPane: true,

      children: (
        <>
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
        </>
      ),
    },
    {
      label: '契约校验',
      key: '9',
      destroyInactiveTabPane: true,

      children: (
        <>
          {/* 请求校验 */}
          <Card title="请求校验" variant="borderless" style={{ marginBottom: '20px' }}>
            {details?.riskFact?.contractValidationResults?.request?.length > 0 ? (
              details.riskFact.contractValidationResults.request.map((contract, contractIndex) => (
                <Card
                  key={contractIndex}
                  title={`${contract.scene}`}
                  size="small"
                  style={{ marginBottom: '16px' }}
                  type="inner">
                  <Table
                    dataSource={contract.itemResults || []}
                    pagination={false}
                    rowKey={(record, index) => `${contract.scene}-request-${index}`}
                    size="small"
                    columns={[
                      {
                        title: '字段路径',
                        dataIndex: 'path',
                        width: '40%',
                        sorter: (a, b) => a.path.localeCompare(b.path),
                        render: (text) => <span style={{ fontFamily: 'monospace' }}>{text}</span>,
                      },
                      {
                        title: '校验结果',
                        dataIndex: 'result',
                        width: '20%',
                        sorter: (a, b) => {
                          // false排在true前面（错误在前）
                          if (a.result === b.result) return a?.path?.localeCompare(b?.path)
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
              <Empty description="暂无请求校验数据" />
            )}
          </Card>

          {/* 结果校验 */}
          <Card title="结果校验" variant="borderless">
            {details?.riskFact?.contractValidationResults?.result?.length > 0 ? (
              details.riskFact.contractValidationResults.result.map((contract, contractIndex) => (
                <Card
                  key={contractIndex}
                  title={`${contract.scene}`}
                  size="small"
                  style={{ marginBottom: '16px' }}
                  type="inner">
                  <Table
                    dataSource={contract.itemResults || []}
                    pagination={false}
                    rowKey={(record, index) => `${contract.scene}-result-${index}`}
                    size="small"
                    columns={[
                      {
                        title: '字段路径',
                        dataIndex: 'path',
                        width: '40%',
                        sorter: (a, b) => a.path.localeCompare(b.path),
                        render: (text) => <span style={{ fontFamily: 'monospace' }}>{text}</span>,
                      },
                      {
                        title: '校验结果',
                        dataIndex: 'result',
                        width: '20%',
                        sorter: (a, b) => {
                          // false排在true前面（错误在前）
                          if (a.result === b.result) return a.path.localeCompare(b.path)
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
              <Empty description="暂无结果校验数据" />
            )}
          </Card>
        </>
      ),
    },
    isCanOption(roles, ['M00000137'])
      ? {
          label: '数据分析助手',
          key: 'dataAssistant',
          destroyInactiveTabPane: false,
          children: <DataAssistant eventId={eventId} />,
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
