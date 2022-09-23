import ProDescriptions from '@ant-design/pro-descriptions'
import { Card } from 'antd'
import DecisionPath from '../DecisionPath'

import { resultCode } from '@/components/flow/config'
import FastRule from '../FastRule'
import './index.scss'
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
  const { dataSource, sync } = props


  const riskFact = dataSource?.riskFact || {}
  const decisionFlowResults = riskFact?.decisionFlowResults || {}

  let columns = syncColumns
  if (sync) {
    columns = asyncColumns
  }



  return (
    <>
      {sync != 1 && (
        <>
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

   
      <FastRule {...props} />
      <Card
        title="深度识别"
        bordered={false}
        style={{
          marginTop: '20px',
        }}>
        

        {/* { eventQueryRiskDetailMap && Object.keys(eventQueryRiskDetailMap).length > 0 && ( 
          <EventPath goto={props.goto}  oldLink={props.oldLink} eventQueryRiskDetailMap = {eventQueryRiskDetailMap}/>
        )} */}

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
