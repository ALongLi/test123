import React, { useRef, useEffect, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import RuleHitChart from '@/components/RuleHitChart'
import { Button, Space, Card, Tag } from 'antd'
import CommonHistoryList from '@/components/CommonHistoryList'
import { getExecutionTypes } from '@/services/strategy-manage/push-action'
import NewAndOr from '@/components/NewAndOr'
import { isCanOption } from '@/utils/member'
import ActionViewTable from '../../Components/ActionViewTable'
import { paramsToActions } from '../../utils'
import { platformEnum, platform } from '@/utils'

const DetailsView = (props) => {
  const { goto, details, roles } = props
  console.log('detailView---', details)
  const myGraphRef = useRef()
  const actionRef = useRef()
  const [syncExecuteEmun, setSyncExecuteEmun] = useState([])

  const getEnumStatus = (enumMap = []) => {
    let newEnumMap = {}
    enumMap.forEach((item) => {
      item?.key ? (newEnumMap[item?.key] = item?.desc) : ''
    })
    return newEnumMap
  }
  useEffect(() => {
    ;(async () => {
      const { code, body, message: msg } = await getExecutionTypes()
      if (code == '0') {
        const pushExcute = getEnumStatus(body)
        setSyncExecuteEmun(pushExcute)
      }
    })()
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
              title: 'Action规则名称',
              dataIndex: 'actionNo',
              copyable: true,
            },
            {
              title: 'Action规则描述',
              dataIndex: 'actionDesc',
              ellipsis: true,
            },
            {
              title: 'Action配置编号',
              dataIndex: 'pushActionCodes',
              render: (item, { pushActionCodes = [] }) => {
                return pushActionCodes?.map((v) => {
                  return <Tag key={v}>{v}</Tag>
                })
              },
            },
            {
              title: '推送方式',
              dataIndex: 'syncExecute',
              render: (item) => {
                return item && <span>{syncExecuteEmun[item]}</span>
              },
            },
            {
              title: '备注',
              dataIndex: 'remark',
            },
          ]}></ProDescriptions>
      </Card>
      <Card
        title="配置信息"
        style={{
          marginTop: '20px',
        }}>
        <NewAndOr
          data={details?.conditionExpression || ''}
          highlightID={[]}
          configType="PUSH_ACTION"
          mode="view"
        />
      </Card>
      {/* <Card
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
                return (
                  <div>
                    <ActionViewTable dataSource={dataSource}></ActionViewTable>
                  </div>
                )
              },
            },
          ]}></ProDescriptions>
      </Card> */}
      <CommonHistoryList
        historyType="PUSH_ACTION"
        ruleNo={details?.actionNo}
        editAuth={isCanOption(roles, ['nse_push_action:edit', 'B00000068'])}
      />

      <Card title="规则命中历史" style={{ marginBottom: '20px' }}>
        <RuleHitChart ruleNo={details?.actionNo} type="pushAction" />
      </Card>
      <div className="details_footer">
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/strategy-manage/push-action')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
export default DetailsView
