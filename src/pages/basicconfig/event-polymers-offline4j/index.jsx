/**
 * 聚合查询配置-offline4j 列表页
 * 路由：/basicconfig/event/polymers-offline4j
 *
 * ========== REVIEW：本次改动（offlineAgg 启停）==========
 * 背景：enableConfig Swagger 要求 query 传 id、updateUser、enableFlag。
 *
 * 1. 启用/禁用：enableConfig / disableConfig 改为传 { id, updateUser }
 *    - id 取自 record.id || record.configId
 *    - updateUser 取自 Redux common.userInfo.account || userName
 *
 * 未改：getList 仍走 aggregate-offline4j.js（分页参数待后续对 Swagger）
 * =====================================================
 */
import LinkButton from '@/components/LinkButton'
import { PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Popconfirm, Space } from 'antd'
import React, { useCallback, useRef } from 'react'

import { isCanOption } from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import { del, disableConfig, enableConfig, getList } from '@/services/aggregate-offline4j'
import { useSelector } from 'react-redux'

function Index() {
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const updateUser = useSelector(
    ({ common }) => common?.userInfo?.account || common?.userInfo?.userName || ''
  )
  const actionRef = useRef()
  const formRef = useRef()

  const reload = useCallback(() => {
    actionRef.current?.reload?.()
  }, [])

  const columns = [
    {
      title: '名称',
      dataIndex: 'processName',
    },
    {
      title: '描述',
      dataIndex: 'processDesc',
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'enableFlag',
      hideInSearch: true,
      valueEnum: {
        false: {
          text: '禁用',
          status: 'Error',
        },
        true: {
          text: '启用',
          status: 'Success',
        },
      },
    },
    {
      title: '可见员工',
      dataIndex: 'visibleUserList',
      hideInSearch: true,
      render: (_, record) => {
        const users = record?.visibleUserNameList || record?.visibleUserList || []
        return Array.isArray(users) ? users.join('，') : users || '-'
      },
    },
    {
      title: '最后修改人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '最后修改时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '操作',
      key: 'option',
      width: 240,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        if (!isCanOption(roles, ['agg_query:config', 'B00000005'])) {
          return []
        }
        const configId = record.id || record.configId
        const enabled = record.enableFlag === true || record.enableFlag === 'true' || record.enableFlag === 1
        return (
          <Space>
            <LinkButton
              id="btnEditOffline4j"
              key="edit"
              onClick={() => {
                window.open(`/basicconfig/event/polymers-offline4j/details?type=edit&id=${configId}`)
              }}>
              修改
            </LinkButton>
            <Popconfirm
              key="enable"
              title={`确认${enabled ? '禁用' : '启用'}吗?`}
              okText="确定"
              cancelText="取消"
              onConfirm={async () => {
                const { code } = enabled
                  ? await disableConfig({ id: configId, updateUser })
                  : await enableConfig({ id: configId, updateUser })
                if (code === '0') {
                  message.success('操作成功')
                  reload()
                }
              }}>
              <a>{enabled ? '禁用' : '启用'}</a>
            </Popconfirm>
            <Popconfirm
              key="delete"
              title="确认删除吗?"
              okText="确定"
              cancelText="取消"
              onConfirm={async () => {
                const { code } = await del(configId)
                if (code === '0') {
                  message.success('删除成功')
                  reload()
                }
              }}>
              <a>删除</a>
            </Popconfirm>
          </Space>
        )
      },
    },
  ]

  return (
    <ProTable
      headerTitle=""
      rowKey="id"
      actionRef={actionRef}
      formRef={formRef}
      request={async (params) => {
        const relParams = {
          processName: params.processName?.trim?.() || undefined,
          page: params.current || 1,
          pageSize: params.pageSize || 20,
          current: undefined,
        }
        const { body } = await getList(relParams)
        const data = Array.isArray(body) ? body : body?.data || body?.list || []
        return {
          data,
          success: true,
          total: body?.totalCount || body?.total || data.length,
        }
      }}
      columns={columns}
      pagination={{
        pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
      }}
      search={{
        defaultCollapsed: false,
        labelWidth: 100,
        optionRender: (searchConfig, formProps, dom) => [
          ...dom.reverse(),
          isCanOption(roles, ['agg_query:config', 'B00000005']) && (
            <Button
              id="btnAddOffline4j"
              icon={<PlusOutlined />}
              key="add"
              type="primary"
              onClick={() => {
                window.open('/basicconfig/event/polymers-offline4j/details?type=add')
              }}>
              新建
            </Button>
          ),
        ],
      }}
      manualRequest={false}
      tableAlertRender={false}
      options={{
        search: false,
        show: false,
        density: false,
        fullScreen: true,
        setting: true,
        reload: false,
      }}
    />
  )
}

export default withNavigation(Index)
