import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import moment from 'moment'
import { Button, message, Modal, Tag, Tooltip } from 'antd'
import { hisList } from '@/services/list-rule'
import LinkButton from '@/components/LinkButton'
function Index(props) {
  const { goto, roles, userInfo, eventPoint } = props
  const actionRef = useRef()
  const formRef = useRef()

  const initColumns = [
    {
      title: '配置编号',
      dataIndex: 'ruleNo',
      render: (val, record) => {
        return (
          <LinkButton goto={goto} href={`/list-rule/detailsView?ruleNo=${record.ruleNo}`}>
            { val}
          </LinkButton>
        )
      },
    },
    {
      title: '规则版本',
      dataIndex: 'version',
      hideInSearch: true,
    },
    {
      title: '规则描述',
      dataIndex: 'ruleDesc',
      hideInSearch: true,
    },
    {
      title: '名单库编号',
      dataIndex: 'listNo',
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInSearch: true,
      render: (val, record) => {
        return <span>{val == '1' ? '启用' : '禁用'}</span>
      },
    },
    {
      title: '操作人',
      dataIndex: 'userName',
    },
    {
      title: '操作时间',
      dataIndex: 'time',
      // width: 120,
      valueType: 'dateRange',
      initialValue: [moment().add(-1, 'days'), moment()],
      render: (val, record) => {
        return <span>{record.time}</span>
      },
    },
  ]

  const getData = async (values = {}) => {
    const relParams = {
      ...values,
      startTime: values.time[0],
      endTime: values.time[1],
      pageNo: values.current,
      pageSize: 20,
    }
    const res = await hisList(relParams)
    if (res.code === '0') {
      return {
        data: res.body || [],
        success: true,
        total:
          res.body?.length < 20 ? values.current * 20 + res.body.length : values.current * 20 + 20,
      }
    }
    return {
      data: [],
      success: true,
      total: 0,
    }
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          const res = await getData(params)
          return res
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
        }}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}></ProTable>
    </>
  )
}

export default Index
