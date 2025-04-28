import CommonHistoryList from '@/components/CommonHistoryList'
import NewAndOr from '@/components/NewAndOr'
import RuleHitChart from '@/components/RuleHitChart'
import { platform, platformEnum } from '@/utils'
import { isCanOption } from '@/utils/member'
import ProDescriptions from '@ant-design/pro-descriptions'
import { useSetState } from 'ahooks'
import { Button, Card, Space, Tag, Empty } from 'antd'
import { useEffect, useRef } from 'react'
import ActionViewTable from '../../Components/ActionViewTable'
import { paramsToActions } from '../../utils'
const DetailsView = (props) => {
  const { goto, details, roles, ruleNo, ruleVersion } = props
  const myGraphRef = useRef()
  const actionRef = useRef()
  const getConditionExpression = () => {
    const { offlineKeyRules = [], conditionExpression = '' } = details || {}
    const conditionExpressionObj = conditionExpression ? JSON.parse(conditionExpression) : {}
    const conditionsArr = conditionExpressionObj?.conditions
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
    conditionExpressionObj.conditions = conditionsArr
    const expressObj = JSON.stringify(conditionExpressionObj)
    return expressObj
  }
  const conditionExpression = getConditionExpression()
  return (
    <div className="con-bg">
      <Card title="基础信息(深度规则)">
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
              title: '深度规则名称',
              dataIndex: 'ruleNo',
              copyable: true,
            },
            {
              title: '深度规则描述',
              dataIndex: 'ruleDesc',
              ellipsis: true,
              render: (_, record) => {
                return <span>{record.ruleDesc}</span>
              },
            },
            // {
            //   title: '规则分类',
            //   dataIndex: 'categoryCode',
            //   render: (item) => {
            //     const val = codeToVal(treeData, item, 'value', 'title')
            //     const valTag = [...val[1], val[0]]?.join('-')
            //     return val[0] && <Tag>{valTag}</Tag>
            //   },

            // },
            {
              title: '规则分类',
              dataIndex: 'categoryPath',
              render: (item) => {
                return item && <Tag>{item}</Tag>
              },
            },
            {
              title: '深度规则备注',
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
          data={conditionExpression || ''}
          mode="view"
          configNo={ruleNo}
          configVersion={ruleVersion}
          configType="deepRule"
          highlightID={[]}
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
              title: '风险分',
              dataIndex: 'riskLevel',
              valueType: 'digit',
            },
            // {
            //   title: '决策码',
            //   dataIndex: 'decisionCode',
            //   render: (item) => {
            //     return item?.map((v) => {
            //       const val = codeToVal(treeDataDecision, v, 'value', 'title')
            //       const valTag = [...val[1], val[0]]?.join('-')
            //       return val[0] && <Tag key={v}>{valTag}</Tag>
            //     })
            //   },
            // },
            {
              title: '风险码',
              dataIndex: 'decisionCodePaths',
              render: (item) => {
                return item?.map((v) => {
                  return v && <Tag key={v}>{v}</Tag>
                })
              },
            },
            // platform == platformEnum.NSE &&
            //   isCanOption(roles, ['B00000253']) && {
            //     title: '决策操作',
            //     dataIndex: 'actions',
            //     render: (item) => {
            //       const dataSource = paramsToActions(item)
            //       return (
            //         <div>
            //           <ActionViewTable dataSource={dataSource}></ActionViewTable>
            //         </div>
            //       )
            //     },
            //   },
            platform == platformEnum.NSE &&
            isCanOption(roles, ['B00000253']) && {
              title: 'Action配置编号',
              dataIndex: 'pushActionCodes',
              render: (item) => {
                return item?.map((v) => {
                  return <Tag key={v}>{v}</Tag>
                })
              },
            },
          ]}></ProDescriptions>
      </Card>
      <CommonHistoryList
        historyType="DEEP_RULE"
        ruleNo={details.ruleNo}
        editAuth={isCanOption(roles, ['nse_deep_rule:edit', 'B00000048'])}
      />
      <Card title="规则命中历史" style={{ marginBottom: '20px' }}>
        {details?.ruleHiGraph?.xaxis?.length ? (
          <RuleHitChart data={details.ruleHiGraph} />
        ) : (
          <Empty />
        )}
      </Card>

      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/strategy-manage/rule-depth')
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
