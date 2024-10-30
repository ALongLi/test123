import ProTable from '@ant-design/pro-table'
import { Button, message, Popconfirm, Space, Tag } from 'antd'
import React, { useRef, useState } from 'react'
import { getAccessLog

} from '@/services/userGroup'

import { MyHocPage } from '@/components/BasePage'


function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()

  const initColumns = [
    {
      title: '用户名',
      dataIndex: 'createUserId',
      hideInTable:true
    },
    {
      title: '用户名',
      dataIndex: 'createUserId',
      width: 100,

      hideInSearch:true
    },
    {
      title: '中文姓名',
      dataIndex: 'createUserName',
      width: 100,
      hideInSearch: true
    },
    {
      title: '操作时间',
      dataIndex: 'createTime',
      width: 100,
      hideInSearch: true
    },
    {
      title: '操作内容',
      dataIndex: 'data',
      hideInSearch: true,
      width: '60%',
      render: (_, record) => {
         // 否则，允许文本换行展示  
         return <div style={{ whiteSpace: 'pre-wrap',wordBreak: 'break-all' }}>{record?.data}</div>;  
      }
    },
  
  ]

 

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="userId"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        request={async (params) => {
          const relParams = {
            ...params,
            
            pageNo: params.current,
            pageSize: params.pageSize,
            createUserId: params.createUserId ? params.createUserId : undefined,
          }
          delete relParams.current

          const { body } = await getAccessLog(relParams)

          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        // pagination={{
        //   pageSize: 200,
        // }}
        search={{
          defaultCollapsed: false,
          // labelWidth: '120',
          labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
          ],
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
}

export default MyHocPage(TableList)
