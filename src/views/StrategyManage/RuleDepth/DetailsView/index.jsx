import React, { useRef } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, Tag } from 'antd'
import CommonHistoryList from '@/components/CommonHistoryList'
import GraphView from '@/components/Graph2'
import { isCanOption } from '@/utils/member'
import ActionViewTable from '../../Components/ActionViewTable'
import { actionsMap } from '@/views/config/dataType'
import { paramsToActions } from '../../utils'
const DetailsView = (props) => {
  const { goto, details, roles } = props
  const myGraphRef = useRef()
  const actionRef = useRef()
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
          graphData={details?.conditionExpression || ''}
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
            {
              title: '决策操作',
              dataIndex: 'actions',
              render: (item) => {
                const dataSource = paramsToActions(item)
                // const title = item.map((i) => {
                //   const name = actionsMap[i.action]
                //   return  <Tag key={i}>{name}</Tag>
                // })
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
        <div className="details_footer_left"></div>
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
