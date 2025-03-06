import React, { useState, useRef, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, Modal, Tag, Tooltip } from 'antd'
import { queryLogConfigList } from '@/services/circuit-break'
import { ruleTypeEnum } from "@/config/circiutbreak"
import { useSelector } from 'react-redux'

function TableList(props) {
  const { eventPoint, authDomains, eventPointRead } = props
  const newAuthDomains = {}
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  authDomains?.map(item => {
    newAuthDomains[item?.key] = item?.key + '-' + item?.value
  })
  const actionRef = useRef()
  const formRef = useRef()
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      valueEnum: eventPointRead?.selectMap,
      ellipsis: true,
      fieldProps: {
        showSearch: true,
        allowClear: true
      },
      render: (_, { epNo }) => (
        <Tag color='cyan'>{epNo}</Tag>
      ),
    },
    {
      title: '站点',
      dataIndex: 'platform',
      valueEnum: webSite.map,
    },
    {
      title: '动作',
      dataIndex: 'action',
      hideInSearch: true,
      render: (_, { action }) => (
        <Tag color={action == 'handle' ? 'blue' : 'red'}>{action == 'handle' ? '解除熔断' : '触发熔断'}</Tag>
      ),
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
      valueEnum: newAuthDomains,
      hideInTable: true,
      fieldProps: {
        showSearch: true,
        allowClear: true
      },
    },
    {
      title: '场景',
      dataIndex: 'scenes',
      hideInSearch: true,
      width: 150,
      ellipsis: true,
      render: (_, { scenes }) => {
        const len = scenes?.length
        return (len && len > 0) ? (
          scenes?.map((item, i) => {
            return <Tooltip title={item} key={i}>{item}<br /></Tooltip>
          })
        ) : (
          <span>{'全部'}</span>
        )

      },
    },
    {
      title: '风险域',
      dataIndex: 'riskDomains',
      hideInSearch: true,
      valueEnum: newAuthDomains,
      ellipsis: true,
      render: (_, { riskDomains }) => {
        return (riskDomains && riskDomains?.length > 0) ? (

          riskDomains?.map((item, i) => {
            // return <span key={i}>{newAuthDomains?.[item]}<br/></span>
            return <Tooltip title={newAuthDomains?.[item]} key={i}>{newAuthDomains?.[item]}<br /></Tooltip>
          })
        ) : (
          <span>{'全部'}</span>
        )
      },

    },
    {
      title: '熔断日期',
      dataIndex: 'dateRange',
      hideInTable: true,
      valueType: 'dateTimeRange',
      search: {
        transform: (value) => ({
          startDate: value[0],
          endDate: value[1],
        }),
      },
    },
    {
      title: 'id',
      dataIndex: '日志id',
      hideInTable: true,
      hideInSearch: true,
    },
    {
      title: '熔断配置编号',
      dataIndex: 'configNo',
      hideInSearch: true,
      render: (_, { nseRuleCircuitBreakConfig }) => {
        return <>{nseRuleCircuitBreakConfig.configNo ? nseRuleCircuitBreakConfig?.configNo : '-'}</>
      }
    },
    {
      title: '规则编号',
      dataIndex: 'ruleNo',
      hideInSearch: true,
    },
    {
      title: '规则类型',
      dataIndex: 'ruleType',
      hideInSearch: true,
      valueEnum: ruleTypeEnum,
      render: (_, { ruleType }) => (
        <Tag color={ruleTypeEnum?.[ruleType]?.color}>{ruleTypeEnum?.[ruleType]?.text}</Tag>
      ),

    },
    {
      title: '发生时间',
      dataIndex: 'createTime',
      hideInSearch: true,
    },
    {
      title: '当前命中',   //分子
      dataIndex: 'molecule',
      hideInSearch: true,
      width: 100,
    },
    {
      title: '熔断阈值',
      dataIndex: 'perThreshold',
      hideInSearch: true,
      width: 100,
    },
    {
      title: '处理人',
      dataIndex: 'handleUserName',
      hideInSearch: true,
    },
    {
      title: '规则更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
  ]


  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          delete params.current
          delete params.pageSize
          const { data, total } = await queryLogConfigList(params)
          data?.map(item => {
            item.nseRuleCircuitBreakConfig.thresholdType == 'absolute' ?
              item.perThreshold = item.nseRuleCircuitBreakConfig.absoluteThreshold :
              item.perThreshold = item.nseRuleCircuitBreakConfig.threshold
          })
          return {
            data,
            total,
            success: true,
          }
        }}
        columns={initColumns}
        manualRequest={false}
        tableAlertRender={false}
        // pagination={{
        //   pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        // }}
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
export default TableList

