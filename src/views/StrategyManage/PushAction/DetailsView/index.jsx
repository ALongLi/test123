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
  
  return (
    <div className="con-bg">
      <Card title="基础信息">
        <ProDescriptions
          actionRef={actionRef}
          title=""
          dataSource={details}
          labelStyle={{
            width: '200px',
            justifyContent: 'flex-end',
          }}
          column={1}
          columns={[
            {
              title: '接入点',
              dataIndex: 'epNos',
              render: (item) => {
                return item?.map((v) => {
                  return <Tag key={v}>{v}</Tag>
                })
              },
            },
            {
              title: 'Action推送配置编号',
              dataIndex: 'actionNo',
              copyable: true,
            },
            {
              title: 'Action推送配置描述',
              dataIndex: 'actionDesc',
              ellipsis: true,
            },
            {
              title: '推送方式',
              dataIndex: 'syncExecute',
              render: (item) => {
                return item && <Tag>{item}</Tag>
              },
            },
            {
              title: '备注',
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
            platform==platformEnum.NSE && {
              title: '决策操作',
              dataIndex: 'actions',
              render: (item = []) => {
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
        historyType="PUSH_ACTION"
        ruleNo={details.actionNo}
        editAuth={isCanOption(roles, ['nse_fast_rule:edit'])}
      />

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
