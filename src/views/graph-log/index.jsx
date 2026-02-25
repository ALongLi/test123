
import LinkButton from '@/components/LinkButton'
import {  queryLog } from '@/services/graph-log'

import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Input, Select, Space, Tag, Tooltip, message, Modal} from 'antd'
import ProTable from '@ant-design/pro-table'
import React, { useCallback, useRef, useState, useEffect } from 'react'

export default function Index(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()


  const initColumns = [
    {
      title: '图配置服务编号',
      dataIndex: 'id',
      width: 200,
      ellipsis: true,
      hideInSearch: true,
    },
    {
      title: '日志类型',
      dataIndex: 'module',
      width: 150,
      hideInSearch: false,
      valueType: 'select',
      valueEnum: {
        GRAPH_CONFIG: { text: '图配置' },
      },
    },
    {
      title: '操作类型',
      dataIndex: 'operateType',
      width: 120,
      hideInSearch: false,
      valueType: 'select',
      valueEnum: {
        INSERT: { text: '新增', status: 'Success' },
        QUERY: { text: '查询', status: 'Success' },
        IMPORT: { text: '导入', status: 'Success' },
        UPDATE: { text: '更新', status: 'Processing' },
        DELETE: { text: '删除', status: 'Error' },
        ENABLE: { text: '启用', status: 'Success' },
        DISABLE: { text: '禁用', status: 'Warning' },
        EXECUTE: { text: '发布', status: 'Processing' },
      },
    },
    {
      title: '操作时间',
      dataIndex: 'createdAt',
      width: 180,
      valueType: 'dateTime',
      hideInSearch: false,
      sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    },
    {
      title: '操作人',
      dataIndex: 'createdByUserName',
      width: 150,
      hideInSearch: true,
    },
    {
      title: '操作内容',
      dataIndex: 'desc',
      ellipsis: true,
      hideInSearch: true,
    },
  ]

 

  

  return (
    <>
      <ProTable
        headerTitle="操作日志"
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          console.log('params',params)
          const relParams = {
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          console.log('relParams',relParams)
          const { body } = await queryLog(relParams)
       
          return {
            data: body?.rows || [],
            success: true,
            total: body?.totalResults || 0,
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            return arr
          },
        }}
        manualRequest={false}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          return arr
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: true,
        }}></ProTable>
    </>
  )
}
