import React, { useRef,useEffect } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, Tag } from 'antd'
import { useAsyncEffect, useSetState, useUpdateEffect } from 'ahooks'
import CommonHistoryList from '@/components/CommonHistoryList'
import GraphView from '@/components/Graph2'
import { isCanOption } from '@/utils/member'
import ActionViewTable from '../../Components/ActionViewTable'
import { actionsMap } from '@/views/config/dataType'
import { paramsToActions } from '../../utils'
import { platformEnum,platform } from '@/utils'
const DetailsView = (props) => {
  const { goto, details, roles } = props
  const myGraphRef = useRef()
  const actionRef = useRef()
  const [state, setState] = useSetState({
    details: [],
   
 })
 
 
  useEffect(() => {
    console.log("details--",details)
    const {offlineKeyRules,conditionExpression} = details || {}
    const  conditionExpressionObj = JSON.parse(conditionExpression)
    const conditionsArr = conditionExpressionObj?.conditions;

    console.log("offlineKeyRules---",offlineKeyRules)
    console.log("条件数组--",conditionsArr)
    // 循环遍历 offlineKeyRules 数组
    offlineKeyRules?.forEach((rule) => {
      // 在 conditionsArr 下的 conditions 数组中查找匹配条件的对象
      console.log("rule--",rule)
      conditionsArr?.forEach((conditionGroup) => {
        conditionGroup?.conditions?.forEach((condition) => {
          console.log("condition循环---",condition)
          if (rule?.ruleNo === condition?.leftValue && rule?.ruleType === condition?.leftType) {
            // 匹配成功，给条件对象添加 flagStatus 属性
            condition.flagStatus = "light";
          }
        });
      });
    });
    console.log("新的codintions---",conditionsArr)
    conditionExpressionObj.conditions = conditionsArr;
    details.conditionExpression = JSON.stringify(conditionExpressionObj)
    
    console.log("detail详情输出--",details)
    setState({
      details
    })
  }, [])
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
        <GraphView
          ref={myGraphRef}
          graphRef={myGraphRef}
          id="graph-strategy"
          graphData={state.details?.conditionExpression || ''}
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
              title: '决策分',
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
              title: '决策码',
              dataIndex: 'decisionCodePaths',
              render: (item) => {
                return item?.map((v) => {
                  return v && <Tag key={v}>{v}</Tag>
                })
              },
            },
            platform==platformEnum.NSE && {
              title: '决策操作',
              dataIndex: 'actions',
              render: (item) => {
                const dataSource = paramsToActions(item)
                return (
                  <div>
                    <ActionViewTable dataSource={dataSource}></ActionViewTable>
                  </div>
                )
              },
            },
          ]}></ProDescriptions>
      </Card>
      <CommonHistoryList
        historyType="DEEP_RULE"
        ruleNo={details.ruleNo}
        editAuth={isCanOption(roles, ['nse_deep_rule:edit'])}
      />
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
