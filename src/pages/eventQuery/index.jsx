import React, { useState, useRef, useCallback, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'

import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils/common'
import { useLocalStorageState } from 'ahooks'
import moment from 'moment'

import DecisionScore from './components/DecisionScore'
import AuthWrapper from '@/components/AuthWrapper'
import { getCPQuery, getPageList } from '@/services/eventQuery'
// import { resultCode } from '@/components/flow/config'
import useUrlState from '@/hooks/useUrlState'

// import useUrlState from '@ahooksjs/use-url-state'

export default function Index() {
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  //   const riskDomainSelect = useSelector(({ common }) => common?.enumList?.riskDomainSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  // 批量案件库
  const [cpQuery, setCPQuery] = useState([])

  const [urlState, setUrlState] = useUrlState({})
  const [columnsStateMap, setColumnsStateMap] = useLocalStorageState('customDecisionColumnsState', {
    name: {
      show: false,
    },
  })
  // 批量上下线 --end
  const staticColumns = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          const { body } = await getCPQuery(value)
          setCPQuery(body)
          console.log(value)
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
      initialValue: urlState?.eventPoint,

      valueEnum: eventPointSelectEnum,
      hideInTable: true,
    },
    {
      title: '规则引擎',
      dataIndex: 'async',
      fieldProps: {
        showSearch: true,
        onChange: (value) => {
          console.log(value)
        },
      },
      valueEnum: {
        0: '正式',
        1: '观察',
      },
      initialValue: urlState?.async,
      hideInTable: true,
    },
    {
      title: '决策结果',
      dataIndex: 'decisionResult',
      initialValue: urlState?.decisionResult,

      valueType: 'select',
      fieldProps: {
        options: [
          {
            label: '通过',
            value: 'pass',
          },
          {
            label: '拒绝',

            value: 'refuse',
          },
          {
            label: '事中审核',
            value: 'review',
          },
          {
            label: '核身',
            value: 'authentic',
          },
        ],
      },
      // valueEnum: resultCode
    },
    {
      title: '决策分',
      dataIndex: 'risklevel',
      initialValue: urlState?.risklevel,

      renderFormItem: () => {
        return <DecisionScore />
      },
    },
    {
      title: '决策码',
      dataIndex: 'decisionCode',
      initialValue: urlState?.decisionCode,
    },
    {
      title: '运行类型',
      dataIndex: 'bypass',
      valueType: 'radioButton',
      initialValue: urlState?.bypass || '0',
      width: 150,
      hideInTable: true,
      valueEnum: {
        // all: { text: '全部', status: 'Default' },
        0: '正式',
        1: '旁路',
        2: '场景迁移',
      },
    },
    {
      title: '时间',
      dataIndex: 'dateRange',
      // width: 120,
      valueType: 'dateRange',
      hideInTable: true,

      // formItemProps: {
      //   rules: [
      //     {
      //       required: true,
      //       message: '此项为必填项',
      //     },
      //   ],
      // },

      initialValue: [moment(urlState?.dateRange?.[0]), moment(urlState?.dateRange?.[1])],
    },
  ]

  const lastColumns = [
    // {
    //   title: '案件标记',
    //   dataIndex: '案件标记',
    //   hideInSearch: true,
    // },
    // {
    //   title: '案件分类',
    //   dataIndex: '案件分类',
    //   hideInSearch: true,
    // },

    // {
    //   title: '案件来源',
    //   dataIndex: '案件来源',
    //   hideInSearch: true,
    // },
    {
      title: '请求时间',
      dataIndex: 'requestReceive',
      hideInSearch: true,
    },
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
        //   <AuthWrapper key="view" auth={['risk_event:view']}>
        //   <a
        //     onClick={() => {
        //       onTotalViewPath(record)
        //     }}>
        //     事件快照
        //   </a>
        // </AuthWrapper>,
        // <AuthWrapper key="view" auth={['risk_event:view']}>
        //   <a
        //     onClick={() => {
        //       onViewPath(record)
        //     }}>
        //     稽核路径
        //   </a>
        // </AuthWrapper>,
      ],
    },
  ]
  const queryColumns = cpQuery?.map(({ key, value, label }) => ({
    title: value,
    dataIndex: key,
    initialValue: urlState?.[key],
    hideInTable: true,
  }))

  const tableColumns = cpQuery?.map(({ key, value, label }) => ({
    title: label ? `${value} (${label})` : value,
    dataIndex: key,
    initialValue: urlState?.[key],
    hideInSearch: true,
    render: (_, record) => record['dataColumn'][value] || '-',
  }))
  // const queryColumns=[]
  const initColumns = [...staticColumns, ...queryColumns, ...tableColumns, ...lastColumns]

  useEffect(() => {
    ;(async () => {
      if (urlState?.eventPoint) {
        const { body } = await getCPQuery(urlState?.eventPoint)
        setCPQuery(body)
      }
    })()
  }, [])
  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    window.open(`event-query/detailsView?eventId=${record.eventId}`)
  }

  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="code"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        request={async (params, sorter) => {
          if (params.eventPoint) {
            const relParams = {
              ...params,
              pageReq: {
                pageNo: params.current,
                pageSize: params.pageSize,
              },
              bypass: params.bypass == '1' ? true : false,
              minLevel: params?.risklevel?.[0],
              maxLevel: params?.risklevel?.[1] || '',
              startDate: params?.dateRange?.[0],
              endDate: params?.dateRange?.[1],
            }
            if (params.bypass == '2') {
              //选了场景切流多传个字段
              relParams.switchTest = true
            }

            const dataColumn = cpQuery.reduce((pre, next) => {
              pre[next.key] = params?.[next.key] || ''
              return pre
            }, {})
            delete relParams.current
            delete relParams.dateRange
            delete relParams.risklevel
            relParams.dataColumn = dataColumn
            console.log(relParams, 'relParams')
            const { body } = await getPageList(relParams)
            // setParams(params)
            // globalParam = params
            setUrlState(params)
            // const newurl= location.origin + location.pathname + '?' +stringify({ ...params });
            //

            // history.pushState(null, '', newurl)
            // setCount(count + 1)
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
          // labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
        }}
        columnsState={{
          value: columnsStateMap,
          onChange: setColumnsStateMap,
        }}
        manualRequest={true}
        scroll={{
          x: 1500,
        }}
        // rowSelection={{
        //   selectedRowKeys,
        //   onChange: onSelectChange,
        // }}
        tableAlertRender={false}
        // toolBarRender={() => [
        //   <AuthWrapper key="del" auth={['custom_decision:del']}>
        //     <Button disabled={selectedRowKeys.length === 0} onClick={onMark}>
        //       案件标记
        //     </Button>
        //   </AuthWrapper>,
        // ]}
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
}
