import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Card, Space, Table } from 'antd'
import React, { useRef } from 'react'
import styles from './index.module.scss'
import RenderTitle from '../component/RenderTitle'

const isRiskLabelTenant = window.tenantAndDomain?.rsk_tenant_id === 'risklabel'

export default function DetailsView(props) {
  const { goto, details, roles, ruleVersion } = props
  const actionRef = useRef()
  const validTypeEnum = {
    NEVER: '永久有效',
    CUSTOMIZE: '自定义有效期',
  }

  const validFieldEnum = {
    SYSTEM: '默认',
    CUSTOMIZE: '自定义',
  }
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
              title: '实时宽表名称',
              dataIndex: 'name',
              copyable: true,
            },
            {
              title: '实时宽表描述',
              dataIndex: 'desc',
              ellipsis: true,
            },
            ...(isRiskLabelTenant
              ? [
                  {
                    title: '是否对外',
                    dataIndex: 'external',
                    render: (val) => (val ? '是' : '否'),
                  },
                ]
              : []),
            {
              title: '备注信息',
              dataIndex: 'remark',
            },
          ]}
        />
      </Card>
      <Card
        title={
          <RenderTitle
            title="实时宽表配置"
            text="查看数据"
            goto={goto}
            link={
              '/wide-table/data-config?ruleNo=' + details?.name + '&ruleVersion=' + details?.version
            }
          />
        }
        variant="borderless">
        <Card title="入参信息" variant="borderless">
          <Table
            dataSource={details?.inputParams}
            pagination={{
              pageSize: 20,
            }}
            columns={[
              {
                title: '参数名',
                dataIndex: 'fieldName',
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

        <Card title="出参信息" variant="borderless">
          <Table
            dataSource={details?.outputParams}
            pagination={{
              pageSize: 20,
            }}
            columns={[
              {
                title: '参数名',
                dataIndex: 'fieldName',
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
      <Card title="有效期设置">
        <ProDescriptions
          actionRef={actionRef}
          labelStyle={{
            justifyContent: 'flex-start',
          }}
          dataSource={details}
          column={1}
          columns={
            details?.evictionPolicy === 'NEVER'
              ? [
                  {
                    title: '有效期类型',
                    dataIndex: 'evictionPolicy',
                    render: (val, record) => {
                      return <span>{validTypeEnum[val]}</span>
                    },
                  },
                ]
              : details?.validField === 'CUSTOMIZE'
              ? [
                  {
                    title: '有效期类型',
                    dataIndex: 'evictionPolicy',
                    render: (val, record) => {
                      return <span>{validTypeEnum[val]}</span>
                    },
                  },
                  {
                    title: '有效期（天数）',
                    dataIndex: 'validPeriods',
                  },

                  {
                    title: '有效期计算字段',
                    dataIndex: 'validField',
                    render: (val, record) => {
                      return <span>{validFieldEnum[val]}</span>
                    },
                  },
                  {
                    title: '表定义字段',
                    dataIndex: 'customField',
                  },
                ]
              : [
                  {
                    title: '有效期类型',
                    dataIndex: 'evictionPolicy',
                    render: (val, record) => {
                      return <span>{validTypeEnum[val]}</span>
                    },
                  },
                  {
                    title: '有效期（天数）',
                    dataIndex: 'validPeriods',
                  },

                  {
                    title: '有效期计算字段',
                    dataIndex: 'validField',
                    render: (val, record) => {
                      return <span>{validFieldEnum[val]}</span>
                    },
                  },
                ]
          }
        />
      </Card>
      <CommonHistoryList
        historyType="WIDE_TABLE"
        ruleNo={details.name}
        editAuth={isCanOption(roles, ['B00000262'])}
      />

      {/* 跳转列表页 */}
      <div className={styles?.fmDetails_footer}>
        <div className={styles?.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/wide-table')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
