import ProTable from '@ant-design/pro-table'
import { Button, Popconfirm } from 'antd'
import React, { useRef, useState } from 'react'

import { del, getPageList } from '@/services/email'
import EditorForm from './Form'

import { MyHocPage } from '@/components/BasePage'
import LinkButton from '@/components/LinkButton'
import { PlusOutlined } from '@ant-design/icons'

function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()
  const [editModalVisit, setEditModalVisit] = useState(false)
  const [tableRowData, setTableRowData] = useState({})
  const [editRowData, setEditRowData] = useState({})
  const initColumns = [
    {
      title: '邮件组名称',
      dataIndex: 'groupName',
      // hideInSearch: true,
    },

    {
      title: '邮件组地址',
      dataIndex: 'groupEmail',
      hideInSearch: true,
    },

    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <Popconfirm
          key="delete"
          title={`确认删除吗?`}
          okText="确定"
          cancelText="取消"
          onConfirm={() => {
            onDel(record)
          }}>
          <a key="del">删除</a>
        </Popconfirm>,
      ],
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  const onDel = async (record) => {
    await del(record.userId)
    reload()
  }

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
        request={async (params, sorter) => {
          const relParams = {
            ...params,
            pageNo: params.current,
            pageSize: params.pageSize,
          }

          delete relParams.current
          const { body } = await getPageList(relParams)

          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSize: 100,
        }}
        search={{
          defaultCollapsed: false,
          // labelWidth: '120',
          labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),

            <Button
              icon={<PlusOutlined />}
              key="create"
              type="primary"
              onClick={() => {
                setEditModalVisit(true)
              }}>
              新建
            </Button>,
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

      <EditorForm
        key="EditorFormEdit"
        visible={editModalVisit}
        onVisibleChange={setEditModalVisit}
        tableRowData={editRowData}
        title={'新增'}
        reload={reload}></EditorForm>
    </>
  )
}

export default MyHocPage(TableList)
