import ProTable from '@ant-design/pro-table'
import React, { useRef, useState } from 'react'

import { getEnumMap } from '@/utils/common'
import { useAsyncEffect, useLocalStorageState } from 'ahooks'
import { useSelector } from 'react-redux'
import moment from 'moment'
import AuthWrapper from '@/components/AuthWrapper'
import { getCPQuery, getPageList } from '@/services/eventQuery'
import DecisionScore from './components/DecisionScore'
// import { resultCode } from '@/views/config/dataType'
import { resultCode, cloudOrigin } from '@/views/config/dataType'
import { message, Tag } from 'antd'
import { withNavigation } from '@/components/BasePage'
import useUrlState from '@ahooksjs/use-url-state'
import { platform, platformEnum } from '@/utils'

export default withNavigation(({ query }) => {
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const riskDomainSelect = useSelector(({ common }) => common?.enumList?.riskDomainSelect)
  const userInfo = useSelector(({ common }) => common?.userInfo)
  const [urlState, setUrlState] = useUrlState({})
  const [riskDomain, setRiskDomain] = useState(urlState?.riskDomain || '')
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const riskDomainSelectEnum = getEnumMap(riskDomainSelect)
  // 批量案件库
  const [cpQuery, setCPQuery] = useState([])

  const [columnsStateMap, setColumnsStateMap] = useLocalStorageState('customDecisionColumnsState', {
    name: {
      show: false,
    },
  })
  const getByPassType = () => {
    let bypassEnum = {}
    if (userInfo.roles.includes('risk_event:view')) {
      bypassEnum[0] = '正式'
    }
    if (userInfo.roles.includes('risk_event_bypass:view')) {
      bypassEnum[1] = '旁路'
    }
    return bypassEnum
  }
  // 批量上下线 --end
  const staticColumns = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          const { body, code, message: msg } = await getCPQuery(value)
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
      hideInTable: true,
    },
    {
      title: '决策结果',
      dataIndex: 'decisionResult',

      valueType: 'select',
      fieldProps: {
        options: resultCode,
      },
      // valueEnum: resultCode
    },
    {
      title: '决策分',
      dataIndex: 'risklevel',

      renderFormItem: () => {
        return <DecisionScore />
      },
    },
    {
      title: '决策码',
      dataIndex: 'decisionCode',
    },
    {
      title: '运行类型',
      dataIndex: 'bypass',
      valueType: 'radioButton',
      initialValue: userInfo.roles.includes('risk_event:view') ? '0' : '1',
      width: 150,
      hideInTable: true,
      valueEnum: getByPassType(),
    },
    {
      title: '时间',
      dataIndex: 'dateRange',
      // width: 120,
      valueType: 'dateRange',
      initialValue: [moment().add(-1, 'days'), moment()],
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      hideInTable: true,
    },
  ]

  // 批量上下线 --end
  const staticColumnsNse = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          const { body, code } = await getCPQuery(value)
          if (code == '-1') {
            setCPQuery([])
          } else {
            setCPQuery(body)
          }

          // console.log(value)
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
      hideInTable: true,
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        onChange: async (value) => {
          setRiskDomain(value)
        },
      },
      formItemProps: {
        rules: [
          {
            required: false,
            message: '请选择',
          },
        ],
      },
      valueEnum: riskDomainSelectEnum,
      initialValue: urlState?.riskDomain || riskDomain,
      hideInTable: true,
    },
    {
      title: riskDomain ? '风险域决策码' : '决策码',
      dataIndex: 'decisionCode',
      initialValue: urlState?.decisionCode,
    },
    {
      title: riskDomain ? '风险域决策分' : '总决策分',
      dataIndex: 'risklevel',
      initialValue: urlState?.risklevel,
      renderFormItem: () => {
        return <DecisionScore key="risklevel" />
      },
    },
    {
      title: riskDomain ? '风险域场景决策分' : '场景决策分',
      dataIndex: 'sceneRisklevel',
      initialValue: urlState?.sceneRisklevel,
      renderFormItem: () => {
        return <DecisionScore key="sceneRisklevel" />
      },
      render: (_, record) => {
        const arr = record?.sceneRisklevel?.split(',')
        return arr?.map((item, i) => (
          <p key={i} style={{ margin: 0 }}>
            {item}
          </p>
        ))
      },
    },
    {
      title: riskDomain ? '风险域规则决策分' : '规则决策分',
      dataIndex: 'ruleRisklevel',
      initialValue: urlState?.ruleRisklevel,
      renderFormItem: () => {
        return <DecisionScore key="ruleRisklevel" />
      },
      render: (_, record) => {
        const arr = record?.ruleRisklevel?.split(',')
        return arr?.map((item, i) => (
          <p key={i} style={{ margin: 0 }}>
            {item}
          </p>
        ))
      },
    },
    {
      title: riskDomain ? '风险域决策结果' : '决策结果',
      dataIndex: 'decisionResult',
      initialValue: urlState?.decisionResult,

      valueType: 'select',
      fieldProps: {
        options: resultCode,
      },
      // valueEnum: resultCode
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
      initialValue: [moment(urlState?.dateRange?.[0]), moment(urlState?.dateRange?.[1])],
    },
    {
      title: '决策区域',
      dataIndex: 'riskDecision',
      // width: 120,
      valueType: 'select',
      hideInTable: true,
      fieldProps: {
        options: cloudOrigin,
      },
    },
    {
      title: '请求渠道',
      dataIndex: 'sourceChannel',
      // width: 120,
      valueType: 'select',
      hideInTable: true,
      fieldProps: {
        options: cloudOrigin,
      },
    },
    {
      title: '事件来源',
      dataIndex: 'natureSource',
      // width: 120,
      valueType: 'select',
      hideInTable: true,
      fieldProps: {
        options: cloudOrigin,
      },
    },
    {
      title: 'tags',
      dataIndex: 'tags',
      width: 200,
      hideInSearch: true,
      render: (_, record) => {
        const arr = record?.tags || []
        return arr.map((item, i) => (
          <Tag key={i} color="blue" style={{ marginBottom: '5px' }}>
            {item.desc}
          </Tag>
        ))
      },
    },
  ]

  const lastColumns = [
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
        <a
          key={'look'}
          onClick={() => {
            onView(record)
          }}>
          查看详情
        </a>,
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
  // const queryColumns=[]
  const initColumns =
    platform == platformEnum.NSE
      ? [...staticColumnsNse, ...queryColumns, ...tableColumns, ...lastColumns]
      : [...staticColumns, ...queryColumns, ...tableColumns, ...lastColumns]

  useAsyncEffect(async () => {
    if (query?.eventPoint) {
      const { body, code, message: msg } = await getCPQuery(query?.eventPoint)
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

  // const reload = useCallback(() => {
  //   actionRef.current?.reload()
  // }, [])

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
              bypass: params.bypass == '1' ? true : false,
              minLevel: params?.risklevel?.[0],
              maxLevel: params?.risklevel?.[1] || '',
              startDate: params?.dateRange?.[0],
              endDate: params?.dateRange?.[1],
              newConfig: true,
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
            setUrlState(params)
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
          // labelWidth: 'auto',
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
