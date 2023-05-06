import React, { useState, useEffect } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Card } from 'antd'
import DecisionPath from '../DecisionPath'

import { resultCode } from '@/views/config/dataType'
import FastRule from '../FastRule'
import './index.scss'
import { platform, platformEnum } from '@/utils'
const syncColumns = [
  {
    title: '执行结果',
    dataIndex: 'finalResult',
    valueType: 'jsonCode',
  },
  {
    title: '执行结果(场景)',
    dataIndex: 'finalResultGroupByScene',
    valueType: 'jsonCode',
  },
]

const asyncColumns = [
  {
    title: '执行结果',
    dataIndex: 'finalResult4Async',
    valueType: 'jsonCode',
  },
  {
    title: '执行结果(场景)',
    dataIndex: 'finalResultGroupByScene4Async',
    valueType: 'jsonCode',
  },
]
/**
 * @description 规则详情，同步异步展示组件
 * @param {*} props
 * @returns
 */
export default function Ruledetail(props) {
  const { dataSource, sync, tabKey } = props

  const riskFact = dataSource?.riskFact || {}
  const decisionFlowResults = riskFact?.decisionFlowResults || {}
  const [baseData, setBaseData] = useState({ columns: [], data: {} })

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
        title:platformEnum.NSE!=platform?'eventId':`eventId(${riskFact.ext?.riskDecision == 'SIN' ? 'TRIP环境' : 'CTRIP环境'})`,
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
      baseColumns.push(
        {
          title: '接入方式',
          dataIndex: 'intent',
        })
    }
    baseColumns.push(
      {
        title: '时间戳',
        dataIndex: 'timeList',
        render: (val) => {
          return (
            <div>
              <span>request：{val[0]}</span>，
              <span>receive：{val[1]}</span>，
              <span>response：{val[2]}</span>
            </div>
          )
        },
      }
    )
    setBaseData({ columns: baseColumns, data })
  }, [])

  return (
    <>
      {sync != 1 && (
        <>
          <Card title="请求信息" bordered={false}>
            <ProDescriptions
              column={1}
              dataSource={baseData.data}
              columns={baseData.columns}
              labelStyle={{
                justifyContent: 'flex-end',
                width: 200,
              }}></ProDescriptions>
          </Card>
          <Card
            title="决策信息"
            bordered={false}
            style={{
              marginTop: '20px',
            }}>
            <ProDescriptions
              labelStyle={{
                width: '120px',
                justifyContent: 'flex-end',
              }}
              dataSource={dataSource?.decisionInfo?.[sync]}
              columns={[
                {
                  title: '决策结果',
                  dataIndex: 'decisionResult',
                  valueType: 'select',
                  valueEnum: resultCode.reduce(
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
            bordered={false}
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
      <Card
        title="深度识别"
        bordered={false}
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
          />
        )}
      </Card>
    </>
  )
}
