import ProTable from '@ant-design/pro-table'
import { Button, message, Popconfirm, Table } from 'antd'
import React, { useRef, useState } from 'react'

import EditorForm from './Form'

import { MyHocPage } from '@/components/BasePage'
import { PlusOutlined } from '@ant-design/icons'
import { delTenant, enableTenant, getPageList } from '@/services/tenant/user'
import AuthWrapper from '@/components/AuthWrapper'
import { delRiskDomain, getRiskDomain } from '@/services/common'

function TableList() {
  const actionRef = useRef()
  const formRef = useRef()
  const categoryRef = useRef([])
  const [editModalVisit, setEditModalVisit] = useState(false)
  const [editRowData, setEditRowData] = useState({})
  const initColumns = [
    {
      title: '风险域分类',
      dataIndex: 'domainCategoryName',
      hideInSearch: true,
    },

    {
      title: '风险域分类说明',
      dataIndex: 'desc',
      hideInSearch: true,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      //   render: (sites) => {
      //     return sites.join(',')
      //   },
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper key="edit" auth={['B00000239', 'administrator']}>
          <a
            onClick={() => {
              record.modalType = 'edit'
              record.level = '1'
              setEditRowData(record)
              setEditModalVisit(true)
              // onEdit(record)
            }}>
            编辑
          </a>
        </AuthWrapper>,

        <AuthWrapper key="delete" auth={['B00000240', 'administrator']}>
          {!record.subRiskDomains && (
            <Popconfirm
              key="delete"
              title={`确认删除吗?`}
              okText="确定"
              cancelText="取消"
              onConfirm={() => {
                onDel(record)
              }}>
              <a key="del">删除</a>
            </Popconfirm>
          )}
        </AuthWrapper>,
      ],
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  const onDel = async ({ domainCategoryId }) => {
    await delRiskDomain([domainCategoryId])
    reload()
  }
  const expandedRowRender = (record) => {
    const columns = [
      {
        title: '',
        dataIndex: 'riskDomainId',
        key: 'riskDomainId',
        width: 60,
        render: (text, record) => <div></div>,
      },
      { title: '风险域名称', dataIndex: 'riskDomainName', key: 'date', width: 200 },
      { title: '风险域英文', dataIndex: 'riskDomainCode', key: 'name' },
    ]

    return <Table columns={columns} dataSource={record.subRiskDomains} pagination={false} />
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="domainCategoryId"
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
          const { body } = await getRiskDomain(relParams)
          categoryRef.current = body

          return {
            data: body || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        search={false}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        pagination={false}
        tableAlertRender={false}
        toolBarRender={() => [
          <AuthWrapper key="enableTenant" auth={['B00000239', 'administrator']}>
            <Button
              type="primary"
              id="btnBatchOnline"
              key="show"
              icon={<PlusOutlined />}
              onClick={async () => {
                setEditRowData({
                  level: '1',
                })
                setEditModalVisit(true)
              }}>
              新建
            </Button>
          </AuthWrapper>,
        ]}
        expandable={{
          rowExpandable: (record) => record.subRiskDomains?.length > 0,
          expandedRowRender,
          defaultExpandAllRows: true,
          //   expandedRowKeys,
          //   onExpandedRowsChange: (expandedRows) => {
          //     setExpandedRowKeys(expandedRows)
          //   },
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: true,
        }}></ProTable>

      <EditorForm
        key="EditorFormEdit"
        visible={editModalVisit}
        onVisibleChange={setEditModalVisit}
        tableRowData={editRowData}
        categoryList={categoryRef.current}
        reload={reload}></EditorForm>
    </>
  )
}

export default MyHocPage(TableList)
