import React, { useRef } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, Table } from 'antd'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
const columns = [
  {
    title: '深度规则名称',
    dataIndex: 'ruleNo',
  },
  {
    title: '深度规则描述',
    dataIndex: 'ruleDesc',
  },
  {
    title: '风险分',
    dataIndex: 'riskLevel',
  },
  {
    title: '风险码',
    dataIndex: 'decisionCodePaths',
    render: (_) => {
      return (
        <>
          {Array.isArray(_)
            ? _.map((item) => (
                <div color="blue" key={item}>
                  {item}
                </div>
              ))
            : _}
        </>
      )
    },
  },
  {
    title: '操作',
    key: 'option',
    render: (_, record) => {
      return [
        <>
          <a
            key="edit"
            href={`/strategy-manage/rule-depth/detailsView?ruleNo=${record.ruleNo}`}
            target="_blank"
            rel="noreferrer">
            查看
          </a>
        </>,
      ]
    },
  },
]
const DetailsView = (props) => {
  const { goto, details, roles } = props
  const actionRef = useRef()
  return (
    <div className="con-bg">
      <Card title="基础信息(深度规则集)">
        <ProDescriptions
          actionRef={actionRef}
          title=""
          dataSource={details}
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          column={1}
          columns={[
            {
              title: '深度规则集名称',
              dataIndex: 'ruleSetNo',
              copyable: true,
            },
            {
              title: '深度规则集描述',
              dataIndex: 'ruleSetDesc',
              ellipsis: true,
              render:(_,record)=>{
                return <span>{record.ruleSetDesc}</span>
              }
            },
            {
              title: '深度规则集备注',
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
        <Table dataSource={details?.deepRules} pagination={false} columns={columns}></Table>
      </Card>
      <CommonHistoryList
        historyType="DEEP_RULE_SET"
        ruleNo={details.ruleSetNo}
        editAuth={isCanOption(roles, ['nse_deep_rule_set:edit','B00000044'])}
      />

      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/strategy-manage/rule-depths')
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
