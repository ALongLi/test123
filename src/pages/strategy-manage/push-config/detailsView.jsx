import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import ActionViewTable from '@/views/StrategyManage/Components/ActionViewTable'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Card, Space } from 'antd'
import { useRef, useState } from 'react'
// import { paramsToActions } from '../../utils'
import { withNavigation } from '@/components/BasePage'
import { platform, platformEnum } from '@/utils'
import { paramsToActions } from '@/views/StrategyManage/utils'
import { useAsyncEffect } from 'ahooks'
import { getPushActionDetail, getPushConfigDetail } from '@/services/strategy-manage/push-action'

const DetailsView = (props) => {
  const { goto, roles, query } = props
  const { ruleNo = '', ruleVersion = '' } = query || {}

  const [details, setDetails] = useState({})

  console.log('detailView---', details)
  const actionRef = useRef()

  useAsyncEffect(async () => {
    if (ruleNo) {
      const { code, body } = await getPushConfigDetail({
        actionCode: ruleNo,
        ruleVersion,
      })
      if (code === '0') {
        // details = res.body
        setDetails(body)
      }
    }
  }, [])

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
              title: 'Action推送配置编号',
              dataIndex: 'actionCode',
              copyable: true,
            },
            {
              title: 'Action推送配置描述',
              dataIndex: 'actionDesc',
              ellipsis: true,
            },

            {
              title: '备注',
              dataIndex: 'remark',
            },
          ]}></ProDescriptions>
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
            platform == platformEnum.NSE && {
              title: '决策操作',
              dataIndex: 'actions',
              render: (item = []) => {
                const dataSource = paramsToActions(item)
                debugger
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
        historyType="COMMON_PUSH_ACTION"
        ruleNo={details?.actionCode}
        editAuth={isCanOption(roles, ['B00000246'])}
      />

      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/strategy-manage/push-config')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}

export default withNavigation(DetailsView)
