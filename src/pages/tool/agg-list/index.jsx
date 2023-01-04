import ProTable from '@ant-design/pro-table'
import React, { useRef, useState } from 'react'
import { message } from 'antd'
import { getEnumMap } from '@/utils/common'
import { useAsyncEffect, useLocalStorageState } from 'ahooks'
import { useSelector } from 'react-redux'

import AuthWrapper from '@/components/AuthWrapper'
import { getQuery, getPageList } from '@/services/agg-list'

import { withNavigation } from '@/components/BasePage'

export default withNavigation(({ query }) => {
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  // 批量案件库
  const [cpQuery, setCPQuery] = useState([])

  const [columnsStateMap, setColumnsStateMap] = useLocalStorageState('customDecisionColumnsState', {
    name: {
      show: false,
    },
  })
  const staticColumns = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          const { body, code, message: msg } = await getQuery(value)
          if (code == -1) {
            message.error(msg)
          }
          setCPQuery(body || [])
        },
      },
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      valueEnum: eventPointSelectEnum,
      //   hideInTable: true,
    },
    {
      title: '时间',
      dataIndex: 'dateRange',
      valueType: 'dateRange',
      ellipsis:true
      //   hideInTable: true,
    },
    {
      title: '内容',
      dataIndex: 'content',
      hideInSearch: true,
      width:'50%',
      ellipsis:true
    },
    {
      title: '分值',
      dataIndex: 'risklevel',
      hideInSearch: true,
      ellipsis:true
    },
  ]

  const lastColumns = [
    {
      title: '操作',
      key: 'option',
      width: 100,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => [
        <AuthWrapper key="view" auth={['risk_event:view']}>
          <a
            onClick={() => {
              onView(record)
            }}>
            查看详情
          </a>
        </AuthWrapper>,
      ],
    },
  ]
  const queryColumns = cpQuery?.map(({ key, value }) => ({
    title: value,
    dataIndex: key,
    hideInTable: true,
  }))

  const tableColumns = cpQuery?.map(({ key, value, label }) => ({
    title: label ? `${value} (${label})` : value,
    dataIndex: key,
    hideInSearch: true,
    render: (_, record) => record['dataColumn'][value] || '-',
  }))
  const initColumns = [...staticColumns, ...queryColumns, ...tableColumns, ...lastColumns]

  useAsyncEffect(async () => {
    if (query?.eventPoint) {
      const { body, code, message: msg } = await getQuery(query?.eventPoint)
      if (code == -1) {
        message.error(msg)
      }
      setCPQuery(body || [])
    }
  }, [])

  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    window.open(`event-query/detailsView?eventId=${record.eventId}`)
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="code"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
          syncToUrl: true,
          isKeyPressSubmit: true,
        }}
        request={async (params) => {
          if (params.eventPoint) {
            const relParams = {
              ...params,
              pageReq: {
                pageNo: params.current,
                pageSize: params.pageSize,
              },
              startDate: params?.dateRange?.[0],
              endDate: params?.dateRange?.[1],
              current: undefined,
              dateRange: undefined,
            }
            const dataColumn = cpQuery.reduce((pre, next) => {
              pre[next.key] = params?.[next.key] || ''
              return pre
            }, {})
            // delete relParams.current
            // delete relParams.dateRange
            relParams.dataColumn = dataColumn
            const { body } = await getPageList(relParams)
            return {
              data: body?.eventQueryList || [],
              success: true,
              total: body?.totalCount || 0,
            }
          } else {
            setCPQuery([])
            return {
              data: [],
              success: true,
              total: 0,
            }
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '120',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
        }}
        columnsState={{
          value: columnsStateMap,
          onChange: setColumnsStateMap,
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
    </>
  )
})
