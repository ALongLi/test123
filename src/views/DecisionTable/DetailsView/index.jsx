import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Card, Space, Table } from 'antd'
import React, { useRef } from 'react'
import styles from './index.module.scss'

import { getAuthDomainKey } from '@/utils'
import { getCookie } from '@ctrip/nfes-util'
import RenderTitle from '../component/RenderTitle'
export default function DetailsView(props) {
  const { goto, details, roles, ruleVersion } = props
  const actionRef = useRef()
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code

  return (
    <div className="con-bg">
      <Card title="基本信息" variant="borderless">
        <ProDescriptions
          actionRef={actionRef}
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '决策表名称',
              dataIndex: 'decisionName',
              copyable: true,
            },
            {
              title: '决策表描述',
              dataIndex: 'desc',
              ellipsis: true,
            },

            {
              title: '备注信息',
              dataIndex: 'remark',
            },
            // {
            //   title: '变更描述',
            //   dataIndex: 'comment',
            // },
          ]}
        />
      </Card>
      <Card
        title={
          <RenderTitle
            title="决策表配置"
            text="查看数据"
            goto={goto}
            link={
              '/decision-table/data-config?ruleNo=' +
              details.decisionName +
              '&ruleVersion=' +
              ruleVersion
            }
          />
        }
        variant="borderless"
        style={{
          marginTop: '20px',
        }}>
        <Card title="入参信息" variant="borderless">
          <Table
            dataSource={details?.params}
            pagination={false}
            columns={[
              {
                title: '参数名',
                dataIndex: 'name',
              },
              {
                title: '参数描述',
                dataIndex: 'desc',
              },
              {
                title: '参数类型',
                dataIndex: 'paramType',
                render: (text) => {
                  let title = ''
                  if (text === 'SINGLE') {
                    title = '单值'
                  } else if (text == 'REGION') {
                    title = '区间'
                  } else if (text == 'REGEX') {
                    title = '正则'
                  }
                  return title
                },
                ellipsis: true,
              },
            ]}
          />
        </Card>

        <Card title="出参信息" variant="borderless">
          <Table
            dataSource={details?.fields}
            pagination={false}
            columns={[
              {
                title: '参数名',
                dataIndex: 'name',
              },
              {
                title: '参数描述',
                dataIndex: 'desc',
              },
              {
                title: '参数类型',
                dataIndex: 'dataType',
                ellipsis: true,
              },
            ]}
          />
        </Card>
      </Card>

      <CommonHistoryList
        historyType="DECISION_TABLE"
        ruleNo={details.decisionName}
        editAuth={isCanOption(roles, ['nse_decision_table:edit', 'B00000102'])}
      />
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/decision-table')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
