/*
 * @Author: zhenwangYang
 * @Date: 2023-1-20
 * @LastEditTime: 2023-4-19
 * @LastEditors: zhenwangYang
 * @Description: 契约管理-契约属性概览查看
 */
import CommonHistoryList from '@/components/CommonHistoryList'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import { isCanOption } from '@/utils/member'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Card } from 'antd'
import { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import EditTableContractFeature from './EditTableContractFeature/index'
// import './index.scss'
import { withNavigation } from '@/components/BasePage'
import NewAndOr from '@/components/NewAndOr'
import { getCompletionRuleDetail } from '@/services/rule-completion'
import { useAsyncEffect } from 'ahooks'
import {
  SimulationEventQueryExpireTip,
  useSimulationEventQueryExpireDaysFromQConfig,
} from '@/pages/strategy-manage/completion-rule/simulationEventQueryHint'

const EXECUTE_PLATFORM_LABEL = {
  SIMULATION: '仿真平台',
  NSE: 'nse',
}

const VALID_UNIT_LABEL = { HOUR: '时', DAY: '天', MONTH: '月' }
const COMPACT_TO_VALID_UNIT = { hour: 'HOUR', day: 'DAY', month: 'MONTH' }

function displayValidTimeExpr(expr, fallbackValidHours) {
  if (expr != null && expr !== '') {
    if (typeof expr === 'object' && expr.duration != null && expr.unit && VALID_UNIT_LABEL[expr.unit]) {
      return `${expr.duration} ${VALID_UNIT_LABEL[expr.unit]}`
    }
    if (typeof expr === 'string') {
      const s = expr.trim()
      const m = s.match(/^(\d+)(hour|day|month)$/i)
      if (m) {
        const d = m[1]
        const u = COMPACT_TO_VALID_UNIT[m[2].toLowerCase()]
        if (u && VALID_UNIT_LABEL[u]) return `${d} ${VALID_UNIT_LABEL[u]}`
      }
      try {
        const o = JSON.parse(s)
        if (o?.duration != null && o?.unit && VALID_UNIT_LABEL[o.unit]) {
          return `${o.duration} ${VALID_UNIT_LABEL[o.unit]}`
        }
      } catch {
        /* ignore */
      }
    }
  }
  if (fallbackValidHours != null) return `${fallbackValidHours} 小时`
  return '-'
}

const Details = (props) => {
  const {
    query: { ruleNo, ruleVersion },
  } = props
  const andOrRef = useRef()

  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const [scenes, setScenes] = useState({})
  const [details, setDetails] = useState({})
  const simulationEventQueryExpireDays = useSimulationEventQueryExpireDaysFromQConfig()

  const featureAsyncRef = useRef()
  // const [featureAsync, setFeatureAsync] = useState({ feature: [], scenes: {} })

  // useEffect(() => {
  //   ;(async () => {
  //     let scenes = { scenesListEnum: {}, defaultValue: [] }
  //     if (details.epNo) {
  //       scenes = await getAllScenesInCpFun(details.epNo)
  //     }
  //     setFeatureAsync({ feature: details.features || {}, scenes })
  //   })()
  // }, [])
  const getAllScenesInCpFun = async (epNo) => {
    let res = await getAllScenesInCp({
      epNo,
    })
    let scenesListEnum = {}
    let defaultValue = []
    if (res.code === '0') {
      res.body?.forEach((item) => {
        scenesListEnum[item?.key] = {
          text: `${item?.key}-${item?.value}`,
          disabled: item?.extra?.isDefault,
        }
        item?.extra?.isDefault && defaultValue.push(item?.key)
      })
    }
    return {
      scenesListEnum,
      defaultValue,
    }
  }
  useAsyncEffect(async () => {
    if (ruleNo) {
      const { body } = await getCompletionRuleDetail({
        ruleNo,
        ruleVersion,
      })

      const { epNo } = body
      const scenesRes = await getAllScenesInCpFun(epNo)
      setScenes(scenesRes)
      setDetails(body)
    }
  }, [])
  return (
    <div className="cpDetails">
      <Card title="基本信息">
        <ProDescriptions
          //   actionRef={actionRef}
          title=""
          dataSource={details}
          labelStyle={{
            width: '100px',
            justifyContent: 'flex-end',
          }}
          column={1}
          columns={[
            {
              title: '接入点',
              dataIndex: 'epNos',
            },
            {
              title: '场景',
              dataIndex: 'sceneCodes',
              render: (value) => {
                return <span>{Array.isArray(value) ? value.join(',') : value || ''}</span>
              },
            },
            {
              title: '描述',
              dataIndex: 'desc',
            },
            {
              title: '备注',
              dataIndex: 'remark',
            },
            {
              title: '执行平台',
              dataIndex: 'executePlatform',
              render: (_, entity) =>
                EXECUTE_PLATFORM_LABEL[entity.executePlatform] || entity.executePlatform || '-',
            },
            {
              title: '任务有效期',
              dataIndex: 'validHours',
              render: (_, entity) =>
                entity.executePlatform === 'SIMULATION' ? (
                  <div>
                    <div>
                      {displayValidTimeExpr(entity.validTimeExpr, entity.validHours)}
                    </div>
                    <SimulationEventQueryExpireTip
                      days={simulationEventQueryExpireDays}
                      marginTop={6}
                    />
                  </div>
                ) : (
                  '-'
                ),
            },
          ]}></ProDescriptions>
      </Card>

      <Card
        title="配置信息"
        style={{
          marginTop: '20px',
        }}>
        <NewAndOr
          andOrRef={andOrRef}
          data={details?.conditionExpression || ''}
          configNo={ruleNo}
          configVersion={ruleVersion}
          configType="COMPLETION_RULE"
          highlightID={[]}
          mode='view'
        />
      </Card>
      <EditTableContractFeature
        title="特征属性补齐"
        type="look"
        tableRef={featureAsyncRef}
        dataSource={details?.rules}
        featureInfos={details?.rules || []}
        scenesList={scenes}
      />
      <div>
        <CommonHistoryList
          historyType="COMPLETION_RULE"
          ruleNo={details?.ruleNo}
          editAuth={isCanOption(roles, ['B00000268'])}
        />
      </div>
    </div>
  )
}

export default withNavigation(Details)
