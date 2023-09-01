import React, { useState, useRef, useCallback, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, Modal } from 'antd'
import { isCanOption } from '@/utils/member'
import { getAllScenes } from '@/services/scenes'
import { getAllScenesInCp } from '@/services/cp-manager/contract-manage'
import {queryConfigList} from '@/services/circuit-break/config'

const { confirm } = Modal
function TableList(props) {
  const { goto, roles, eventPoint, authDomains } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [sceneCodeEnum, setSceneCodeEnum] = useState([])
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      hideInTable: true,
      valueEnum: eventPoint.selectMap,
      ellipsis: true,
      fieldProps: {
        showSearch: true,
        allowClear: false
      },
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
      valueEnum: authDomains,
      ellipsis: true,
    },
    {
      title: '熔断日期',
      dataIndex: 'dateRange',
      hideInTable: true,
      valueType: 'dateRange',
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
      title: '接入点',
      dataIndex: 'epNo',
      hideInSearch: true,
    },
    {
      title: '场景',
      dataIndex: 'sceneCode',
      hideInSearch: true,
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
    },
    {
      title: '触发熔断时间',
      dataIndex: 'occuredTime',
      hideInSearch: true,
    },
    {
      title: '处理人',
      dataIndex: 'handleUserName',
      hideInSearch: true,
    },
    {
      title: '当前熔断配置',
      dataIndex: 'nseRuleCircuitBreakConfig',
      hideInSearch: true,
    },
    {
      title: '当前总数',   //不清楚
      dataIndex: 'ruleType',
      hideInSearch: true,
    },
    {
      title: '规则更新人', //不清楚
      dataIndex: 'ruleType',
      hideInSearch: true,
    },    
  ]

  useEffect(() => {
    (async () => {
      const { code, body, message: msg } = await getAllScenes()
      if (code == '0') {
        let newObj = {}
        body.forEach((item) => {
          newObj[item?.key] = { text: item?.value }
        })
        setSceneCodeEnum(newObj)
      }
    })()
  }, [])


  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          console.log(params)
          // const res=await queryConfigList({params})
          return {
            data: [],
            total: 1,
            success: true,
          }
        }}
        columns={initColumns}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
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

