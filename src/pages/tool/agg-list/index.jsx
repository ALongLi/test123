import ProTable from '@ant-design/pro-table'
import React, { useRef, useState, useEffect } from 'react'
// import { message } from 'antd'
import moment from 'moment'
import { getEnumMap } from '@/utils/common'
import { useAsyncEffect, useLocalStorageState } from 'ahooks'
import { useSelector } from 'react-redux'

import AuthWrapper from '@/components/AuthWrapper'
import { getQuery, getPageList, getAggProcesses } from '@/services/agg-list'

import { withNavigation } from '@/components/BasePage'

import {Tag} from 'antd'

let bypassEnum = {}
export default withNavigation(({ query, roles }) => {
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const [cpQuery, setCPQuery] = useState([])
  // 聚合查询配置
  const [aggProcessesEnum, setAggProcessesEnum] = useState({})
  const [columnsStateMap, setColumnsStateMap] = useLocalStorageState('customDecisionColumnsState', {
    name: {
      show: false,
    },
  })
  if (roles.includes('agg_query:view')) {
    bypassEnum[false]='正式'
  }
  if (roles.includes('agg_query_bypass:view')) {
    bypassEnum[true]='旁路'
  }
  const staticColumns = [
    {
      title: '接入点',
      dataIndex: 'epNo',
      valueEnum: eventPointSelectEnum,
      hideInSearch: true,
      render: (_, record) => {
        return record?.isNewEngine ? (
          <div>
            {eventPointSelectEnum[record?.epNo]}
            <Tag color="blue">新引擎</Tag>
          </div>
        ) : (
          eventPointSelectEnum[record?.epNo]
        )
      }
    },
    {
      title: '聚合查询配置',
      dataIndex: 'processCode',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          const { body, code } = await getQuery(value)
          if (code === '0') {
            setCPQuery(body || [])
          }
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
      valueEnum: aggProcessesEnum,
      hideInTable: true,
    },
    {
      title: '时间',
      dataIndex: 'date',
      valueType: 'dateRange',
      ellipsis: true,
      //   fieldProps: {
      //     allowEmpty: [true, true],
      //   },
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      initialValue: [moment().add(-1, 'days'), moment()],
      render: (_, record) => {
        return record?.date ? moment(record?.date).format('YYYY-MM-DD HH:mm:ss') : '-'
      },
      //   hideInTable: true,
    },
    {
      title: '运行类型',
      dataIndex: 'isBypass',
      hideInTable: true,
      valueEnum: bypassEnum,
      ellipsis: true,
      fieldProps: {
        allowClear: false,
      },
    },
    {
      title: '内容',
      dataIndex: 'content',
      hideInSearch: true,
      width: '60%',
      ellipsis: true,
    },
    {
      title: '分值',
      dataIndex: 'riskLevel',
      hideInSearch: true,
      ellipsis: true,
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
        <a
          key="view"
          onClick={() => {
            onView(record)
          }}>
          查看详情
        </a>,
      ],
    },
  ]
  const queryColumns = cpQuery?.map((item) => ({
    title: item,
    dataIndex: item,
    hideInTable: true,
  }))
  const initColumns = [...staticColumns, ...queryColumns, ...lastColumns]

  useAsyncEffect(async () => {
    let res = await getAggProcesses()
    if (res.code === '0') {
      let listMap = getEnumMap(res?.body)
      setAggProcessesEnum(listMap)
    }
  }, [])
  useEffect(() => {
    if (query?.processCode) {
      ;(async () => {
        const { body, code } = await getQuery(query?.processCode)
        if (code === '0') {
          setCPQuery(body || [])
        }
      })()
    }
  }, [])

  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    window.open(`/event-query/detailsView?eventId=${record?.eventId}`)
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="eventId"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
          // syncToUrl: true,
          // isKeyPressSubmit: true,
        }}
        request={async (params) => {
          if (params.processCode) {
            const relParams = {
              //   ...params,
              startDate: params?.date?.[0] || undefined,
              endDate: params?.date?.[1] || undefined,
              processCode: params?.processCode,
              bypass: params.isBypass,
              //   current: undefined,
              //   date: undefined,
              //   pageSize: undefined,
            }
            const dataColumn = cpQuery.reduce((pre, next) => {
              pre[next] = params?.[next] || ''
              return pre
            }, {})
            relParams.keyWordMap = dataColumn
            const { body } = await getPageList(relParams)
            return {
              data: body || [],
              success: true,
              total: body?.length || 0,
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
