import ProTable from '@ant-design/pro-table'
import { useRef, useState } from 'react'

import AuthWrapper from '@/components/AuthWrapper'
import { MyHocPage } from '@/components/BasePage'
import { getPageList } from '@/services/tenant/fx'
import { useAsyncEffect } from 'ahooks'
import { getFcModuleEnum } from '@/services/tenant/common'

function TableList({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()
  const [fxModuleList, setFxModuleList] = useState([])

  useAsyncEffect(async () => {
    const { body } = await getFcModuleEnum()
    debugger
    setFxModuleList(body)
  }, [])

  const initColumns = [
    {
      title: '功能模块',
      dataIndex: 'functionModule',
      valueType: 'select',
      fieldProps: {
        options: fxModuleList,
        fieldNames: {
          label: 'desc',
          value: 'name',
        },
      },
    },

    {
      title: '菜单功能',
      dataIndex: 'menuModuleDescList',
      render: (menus) => {
        return menus.join(',')
      },
      hideInSearch: true,
    },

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
              const fxModuleName = fxModuleList.filter(
                (item) => item.name === record.functionModule
              )[0]?.desc
              goto(
                `/tenant/function/module/detail?fxModuleName=${fxModuleName}&moduleCode=${record.functionModule}`
              )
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
          optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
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
