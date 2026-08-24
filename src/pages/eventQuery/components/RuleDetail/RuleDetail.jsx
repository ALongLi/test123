import React, { useState, useEffect } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Card, Table } from 'antd'
import DecisionPath from '../DecisionPath'
import { resultCode } from '@/views/config/dataType'
import FastRule from '../FastRule'
import DeepRule from '../DeepRule'
import queryString from 'query-string'

import './index.scss'
import { platform, platformEnum } from '@/utils'

// jsonCode 列类型只会格式化「字符串」，若直接传入对象/数组会被当作 React child 渲染而报错
// （Objects are not valid as a React child），因此统一把非字符串的值 JSON.stringify 成字符串
const jsonText = (val) => (val == null || typeof val === 'string' ? val : JSON.stringify(val, null, 2))

const asyncColumns = [
  {
    title: '执行结果',
    dataIndex: 'finalResult4Async',
    valueType: 'jsonCode',
    renderText: jsonText,
  },
  {
    title: '执行结果(场景)',
    dataIndex: 'finalResultGroupByScene4Async',
    valueType: 'jsonCode',
    renderText: jsonText,
  },
]
/**
 * @description 规则详情，同步异步展示组件
 * @param {*} props
 * @returns
 */
export default function Ruledetail(props) {
  const query=queryString.parse(location.search)
  const { dataSource, sync, tabKey, decisionResult } = props

  const syncColumns = [
    {
      title: '执行结果',
      dataIndex: 'finalResult',
      valueType: 'jsonCode',
      renderText: jsonText,
      width: 200,
    },
    {
      title: '执行结果(场景)',
      dataIndex: 'finalResultGroupByScene',
      valueType: 'jsonCode',
      renderText: jsonText,
    },
    {
      title: '执行结果(风险域)',
      dataIndex: 'finalResultByRiskDomain',
      render: () => (
        <Table
          showHeader={false}
          columns={[
            {
              title: '风险域',
              dataIndex: 'risk',
              valueType: 'indexBorder',
              width: '30%',
            },
            {
              title: '执行结果',
              dataIndex: 'riskContent',
              render: (text) => (
                <ProDescriptions column={1} bordered={false} className="showWithoutLabel">
                  <ProDescriptions.Item label={null} valueType="jsonCode">
                    {text}
                  </ProDescriptions.Item>
                </ProDescriptions>
              ),
            },
          ]}
          dataSource={RiskDomainDataSource}
          pagination={false}
        />
      ),
    },
    {
      title: '执行结果(风险域场景)',
      dataIndex: 'finalResultByRiskDomainScene',
      render: () => (
        <Table
          showHeader={false}
          columns={[
            {
              title: '风险域场景',
              dataIndex: 'riskScene',
              valueType: 'indexBorder',
              width: '30%',
            },
            {
              title: '执行结果',
              dataIndex: 'riskSceneContent',
              render: (text) => (
                <ProDescriptions column={1} bordered={false} className="showWithoutLabel">
                  <ProDescriptions.Item label={null} valueType="jsonCode">
                    {text}
                  </ProDescriptions.Item>
                </ProDescriptions>
              ),
            },
          ]}
          dataSource={RiskDomainSceneDataSource}
          pagination={false}
        />
      ),
    },
  ]

  const riskFact = dataSource?.riskFact || {}
  const decisionFlowResults = riskFact?.decisionFlowResults || {}
  const [baseData, setBaseData] = useState({ columns: [], data: {} })

  const RiskDomainDataSource = []
  Object.keys(riskFact?.finalResultByRiskDomain || {}).map((item) =>
    RiskDomainDataSource.push({
      key: item,
      risk: item,
      riskContent: JSON.stringify(riskFact?.finalResultByRiskDomain?.[item]),
    })
  )
  const RiskDomainSceneDataSource = []
  Object.keys(riskFact?.judgementResults || {}).map((item) =>
    RiskDomainSceneDataSource.push({
      key: item,
      riskScene: riskFact.judgementResults[item].riskDomain,
      riskSceneContent: JSON.stringify(riskFact?.judgementResults?.[item]?.resultsByScene),
    })
  )
  let columns = syncColumns
  if (sync) {
    columns = asyncColumns
  }

  useEffect(() => {
    const baseColumns = [
      {
        title: '接入点',
        dataIndex: 'eventPoint',
        width: 200,
      },
      {
        title:
          platformEnum.NSE != platform
            ? 'eventId'
            : `eventId(${riskFact.ext?.riskDecision == 'SIN' ? 'TRIP环境' : 'CTRIP环境'})`,
        dataIndex: 'eventId',
        width: 200,
      },
    ]
    const data = {
      eventPoint: riskFact.eventPoint,
      eventId: riskFact.eventId,
      refere_eventId: riskFact.ext?.referenceEventId,
      intent: `${riskFact.ext?.CORP}/${riskFact.ext?.APP_ID}/${riskFact.ext?.CHANNEL}`,
      timeList: [riskFact.requestTime, riskFact.requestReceive, riskFact.responseTime],
    }
    if (riskFact.ext?.referenceEventId) {
      baseColumns.push({
        title: `refere_eventId(${riskFact.ext?.riskDecision == 'SIN' ? 'CTRIP环境' : 'TRIP环境'})`,
        dataIndex: 'refere_eventId',
      })
    }
    if (platformEnum.NSE == platform) {
      baseColumns.push({
        title: '接入方式',
        dataIndex: 'intent',
      })
    }
    baseColumns.push({
      title: '时间戳',
      dataIndex: 'timeList',
      render: (val) => {
        return (
          <div>
            <span>request：{val[0]}</span>，<span>receive：{val[1]}</span>，
            <span>response：{val[2]}</span>
          </div>
        )
      },
    })
    setBaseData({ columns: baseColumns, data })
    // 依赖 dataSource：后端大数据返回较慢，dataSource 到达前组件已挂载，
    // mount 时 riskFact 为空会算出一堆 undefined；数据到达后需重新计算请求信息，
    // 否则空依赖数组会导致请求信息一直停留在 mount 时的空值
  }, [dataSource])


  return (
    <>
      {sync != 1 && (
        <>
          <Card title="请求信息" variant="borderless">
            <ProDescriptions
              column={1}
              dataSource={baseData.data}
              columns={baseData.columns}
              styles={{
                label: { justifyContent: 'flex-end', width: 200, color: '#000000d9' },
              }}></ProDescriptions>
          </Card>
          <Card
            title="决策信息"
            variant="borderless"
            style={{
              marginTop: '20px',
            }}>
            <ProDescriptions
              styles={{
                label: { width: '120px', justifyContent: 'flex-end', color: '#000000d9' },
              }}
              dataSource={dataSource?.decisionInfo?.[sync]}
              columns={[
                {
                  title: '决策结果',
                  dataIndex: 'decisionResult',
                  valueType: 'select',
                  valueEnum: decisionResult?.reduce(
                    (obj, next) => ((obj[next.value] = next.label), obj),
                    {}
                  ),

                  // fieldProps: {
                  //   options: resultCode
                  // },
                },
                {
                  title: '决策分',
                  dataIndex: 'risklevel',
                  ellipsis: true,
                },
                {
                  title: '决策码',
                  dataIndex: 'decisionCode',
                },
              ]}></ProDescriptions>
          </Card>
          <Card
            title="自定义决策信息"
            variant="borderless"
            style={{
              marginTop: '20px',
            }}>
            <ProDescriptions
              labelStyle={{
                width: '120px',
                justifyContent: 'flex-end',
              }}
              dataSource={dataSource?.riskFact}
              column={1}
              columns={columns}></ProDescriptions>
          </Card>
        </>
      )}

      <FastRule key={tabKey} tabKey={tabKey} {...props} />
      {
        query.simId && <DeepRule/>
      }
      <Card
        title="深度识别"
        variant="borderless"
        style={{
          marginTop: '20px',
        }}>
        {decisionFlowResults && Object.keys(decisionFlowResults).length > 0 && (
          <DecisionPath
            goto={props.goto}
            details={decisionFlowResults}
            riskFact={dataSource?.riskFact}
            properties={dataSource?.riskFact?.properties}
            decisionFlowIndicators={dataSource?.decisionFlowIndicators}
            oldLink={props.oldLink}
            decisionResult={decisionResult}
            finalRiskDomain={dataSource?.finalRiskDomain}
            configToExperimentMap={dataSource?.configToExperimentMap}
          />
        )}
      </Card>
    </>
  )
}
