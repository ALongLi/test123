import ProTable from '@ant-design/pro-table'
import { Button, Popconfirm } from 'antd'
import React, { useRef, useState } from 'react'

import EditorForm from './Form'

import { MyHocPage } from '@/components/BasePage'
import { PlusOutlined } from '@ant-design/icons'
import { delTenant, getPageList } from '@/services/tenant/user'
import AuthWrapper from '@/components/AuthWrapper'

function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()
  const [editModalVisit, setEditModalVisit] = useState(false)
  const [editRowData, setEditRowData] = useState({})
  const initColumns = [
    {
      title: '租户码',
      dataIndex: 'code',
    },

    {
      title: '租户简称',
      dataIndex: 'abbreviation',
      hideInSearch: true,
    },
    {
      title: '租户名称',
      dataIndex: 'name',
    },
    {
      title: '管理员',
      dataIndex: 'administrator',
    },
    {
      title: '租户描述',
      dataIndex: 'desc',
      hideInSearch: true,
    },
    {
      title: '支持站点',
      dataIndex: 'sites',
      render: (sites) => {
        return sites.join(',')
      },
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'enable',
      valueEnum: {
        false: { text: '禁用', status: 'Error' },
        true: { text: '启用', status: 'Success' },
      },
    },
    // {
    //   title: '创建人',
    //   dataIndex: 'createUserName',
    //   hideInSearch: true,
    // },
    // {
    //   title: '创建时间',
    //   dataIndex: 'createAt',
    //   hideInSearch: true,
    // },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper key="edit" auth="FP29186">
          <a
            onClick={() => {
              goto(`/tenant/data/source/detail?type=edit&code=${record.code}`)
              // onEdit(record)
            }}>
            编辑
          </a>
        </AuthWrapper>,
      ],
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  const onDel = async (record) => {
    await delTenant(record.code)
    reload()
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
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

            <AuthWrapper key="add" auth="FP29183">
              <Button
                icon={<PlusOutlined />}
                key="create"
                type="primary"
                onClick={() => {
                  setEditRowData({
                    modalType: 'create',
                  })
                  setEditModalVisit(true)
                }}>
                新建
              </Button>
            </AuthWrapper>,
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
        reload={reload}></EditorForm>
    </>
  )
}

export default MyHocPage(TableList)
