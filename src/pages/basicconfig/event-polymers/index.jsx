import LinkButton from '@/components/LinkButton'
import { PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, Popconfirm } from 'antd'
import React, { useCallback, useRef } from 'react'

import { isCanOption } from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import { del, getList } from '@/services/aggregate'
import { useSelector } from 'react-redux'

function Index(props) {
  const { goto } = props
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const actionRef = useRef()
  const formRef = useRef()

  // 批量上下线
  // 批量上下线 --end
  const initColumns = [
    {
      title: '名称',
      dataIndex: 'processName',
    },
    {
      title: '配置编码',
      dataIndex: 'processCode',
    },
    {
      title: '描述',
      dataIndex: 'desc',
      hideInSearch: true,
    },

    {
      title: '状态',
      dataIndex: 'enabled',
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
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '操作',
      key: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        // if (isCanOption(roles, ['nse_feature_function:view'])) {
        //   arr.push(
        //     <LinkButton
        //       id="btnDetail"
        //       onClick={async () => {
        //         // TODO  状态更改

        //         await edit({
        //           ...record,
        //           enabled: !record.enabled,
        //         })
        //         reload()
        //       }}>
        //       {record.enabled ? '禁用' : '启用'}
        //     </LinkButton>
        //   )
        // }
        if (isCanOption(roles, ['agg_query:config','B00000005'])) {
          arr.push(
            ...[
              <LinkButton
                id="btnCopy"
                key="copy"
                href={`/basicconfig/event/polymers/details?type=edit&id=${record.id}`}
                goto={goto}>
                修改
              </LinkButton>,

              <Popconfirm
                key="delete"
                title={`确认删除吗?`}
                okText="确定"
                cancelText="取消"
                onConfirm={async () => {
                  const { code } = await del(record.id)
                  reload()
                }}>
                <a>删除</a>
              </Popconfirm>,
            ]
          )
        }
        return arr
      },
    },
  ]

  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          delete relParams.current

          const { body } = await getList(params)
          // setUrlState(params)

          return {
            data: body || [],
            success: true,
            total: body?.length || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = []
            if (isCanOption(roles, ['agg_query:config','B00000005'])) {
              arr.push(
                ...[
                  ...dom.reverse(),
                  <Button
                    id="btnAdd"
                    icon={<PlusOutlined />}
                    key="add"
                    type="primary"
                    disabled={!isCanOption(roles, ['nse_feature_function:edit','B00000179'])}
                    onClick={() => {
                      goto(`/basicconfig/event/polymers/details?type=add`)
                    }}>
                    新建
                  </Button>,
                ]
              )
              return arr
            }
            return [...dom.reverse()]
          },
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
        }}></ProTable>
    </>
  )
}

export default withNavigation(Index)
