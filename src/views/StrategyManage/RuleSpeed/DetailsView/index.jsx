import React, { useRef, useEffect, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import RuleHitChart from '@/components/RuleHitChart'
import { Button, Space, Card, Tag, Empty } from 'antd'
import { useAsyncEffect, useSetState, useUpdateEffect } from 'ahooks'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import ActionViewTable from '../../Components/ActionViewTable'
import NewAndOr from '@/components/NewAndOr'
import { actionsMap } from '@/views/config/dataType'
import { paramsToActions } from '../../utils'
import { platformEnum, platform } from '@/utils'
import { getDetailByEpNo } from '@/services/strategy-manage/rule-speed'
// import { codeToVal } from '@/utils'
// import { connect } from 'react-redux'
// import styles from './index.module.scss'
// import { useSetState } from 'ahooks'
const DetailsView = (props) => {
  const { goto, details, roles, ruleNo, ruleVersion } = props
  const actionRef = useRef()
  const [state, setState] = useSetState({
    details: [],
  })
  const [decisionTable, setDecisionTable] = useState([])
  const [decisionEnum, setDecisionEnum] = useState({})
  useEffect(() => {
    if (details) {
      const { offlineKeyRules = [], conditionExpression = '' } = details || {}

      const conditionExpressionObj = conditionExpression ? JSON.parse(conditionExpression) : {}
      const conditionsArr = conditionExpressionObj ? conditionExpressionObj?.conditions : []
      if (offlineKeyRules && offlineKeyRules?.length > 0) {
        // 循环遍历 offlineKeyRules 数组
        offlineKeyRules?.forEach((rule) => {
          // 在 conditionsArr 下的 conditions 数组中查找匹配条件的对象

          conditionsArr?.forEach((conditionGroup) => {
            conditionGroup?.conditions?.forEach((condition) => {
              if (rule?.ruleNo === condition?.leftValue && rule?.ruleType === condition?.leftType) {
                // 匹配成功，给条件对象添加 flagStatus 属性
                condition.flagStatus = 'light'
              }
            })
          })
        })
      }
      if (conditionExpressionObj) {
        conditionExpressionObj.conditions = conditionsArr
        details.conditionExpression = JSON.stringify(conditionExpressionObj)
      }

      setState({
        details,
      })
    }
  }, [])
  useEffect(() => {
    ;(async () => {
      if (details && details?.epNos && details?.epNos?.length > 0) {
        const res = await getDetailByEpNo({ epNo: details?.epNos[0] })
        const { code, body, message } = res || { code: '', body: {} }

        if (code == '0') {
          const { id, descriptions } = body || { id: '', descriptions: [] }

          setDecisionTable(descriptions)

          const decisionTypeEnum = descriptions?.reduce((acc, item) => {
            acc[item.code] = item.name
            return acc
          }, {})
          setDecisionEnum(decisionTypeEnum)
        }
      }
    })()
  }, [details])
  return (
    <div className="con-bg">
      <Card title="基础信息">
        <ProDescriptions
          actionRef={actionRef}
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
              render: (item, { epNos = [] }) => {
                return epNos?.map((v) => {
                  return <Tag key={v}>{v}</Tag>
                })
              },
            },
            {
              title: '场景',
              dataIndex: 'scenes',
              render: (item, { scenes = [] }) => {
                return scenes?.map((v) => {
                  return <Tag key={v}>{v}</Tag>
                })
              },
            },
            {
              title: '规则名称',
              dataIndex: 'ruleNo',
              copyable: true,
            },
            {
              title: '规则描述',
              dataIndex: 'ruleDesc',
              ellipsis: true,
            },
            {
              title: '规则分类',
              dataIndex: 'categoryPath',
              render: (item) => {
                return item && <Tag>{item}</Tag>
              },
            },
            {
              title: '规则备注',
              dataIndex: 'remark',
            },
            // {
            //   title: '变更描述',
            //   dataIndex: 'comment',
            // },
          ]}></ProDescriptions>
      </Card>
      <Card
        title="配置信息"
        style={{
          marginTop: '20px',
        }}>
        <NewAndOr
          data={state.details?.conditionExpression || ''}
          mode="view"
          configNo={ruleNo}
          configVersion={ruleVersion}
          configType="fastRule"
          highlightID={[]}
          isRuleFlag
        />
      </Card>
      <Card
        title="决策信息"
        style={{
          margin: '20px 0',
        }}>
        <ProDescriptions
          title=""
          dataSource={details}
          column={1}
          columns={[
            {
              title: '决策结果',
              dataIndex: 'decisionType',
              valueEnum: decisionEnum,
            },
            {
              title: '决策分',
              dataIndex: 'riskLevel',
              valueType: 'digit',
            },
            {
              title: '决策码',
              dataIndex: 'decisionCodePaths',
              render: (item, { decisionCodePaths = [] }) => {
                return decisionCodePaths?.map((v) => {
                  return v && <Tag key={v}>{v}</Tag>
                })
              },
            },
            // platform == platformEnum.NSE &&
            //   isCanOption(roles, ['B00000251']) && {
            //     title: '决策操作',
            //     dataIndex: 'actions',
            //     render: (item = []) => {
            //       const dataSource = paramsToActions(item)
            //       return (
            //         <div>
            //           <ActionViewTable dataSource={dataSource}></ActionViewTable>
            //         </div>
            //       )
            //     },
            //   },
            platform == platformEnum.NSE &&
              isCanOption(roles, ['B00000251']) && {
                title: 'Action配置编号',
                dataIndex: 'pushActionCodes',
                render: (item, { pushActionCodes = [] }) => {
                  return pushActionCodes?.map((v) => {
                    return <Tag key={v}>{v}</Tag>
                  })
                },
              },
          ]}></ProDescriptions>
      </Card>
      <CommonHistoryList
        historyType="FAST_RULE"
        ruleNo={details.ruleNo}
        editAuth={isCanOption(roles, ['nse_fast_rule:edit', 'B00000181'])}
      />
      <Card title="规则命中历史" style={{ marginBottom: '20px' }}>
        <RuleHitChart ruleNo={ruleNo} type="fast" />
      </Card>
      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/strategy-manage/rule-speed')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
// function mapStateToProps(state) {
//   const {
//     ruleCategoryList: { treeData },
//     decisionCodeList: { treeData: treeDataDecision },
//   } = state
//   return { treeData, treeDataDecision }
// }
// export default connect(mapStateToProps)(DetailsView)
export default DetailsView
