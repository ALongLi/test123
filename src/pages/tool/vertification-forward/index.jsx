/*
 * @Author: Zhenwang Yang
 * @Date: 2022-09-27
 * @LastEditTime: 2022-10-08
 * @LastEditors:Zhenwang Yang
 * @Description: 数据分发策略
 */
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Table } from 'antd'
import { useRef, useState } from 'react'
// import useUrlState from '@ahooksjs/use-url-state'
import { withNavigation } from '@/components/BasePage'
import { forwardDel, forwardEnable, forwardList } from '@/services/vertification-forward'
import { isCanOption } from '@/utils/member'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
// const open_status = []
// const close_status = []
const TableList = ({ eventPointRead }) => {
  // const { goto, query } = props
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])

  const goto = useNavigate()
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  // const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const initColumns = [
    {
      title: '接入点',
      // width: 250,
      dataIndex: 'epNo',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        // options: eventPointRead?.readList,
        // fieldNames: { label: 'epName', value: 'epNo' },
      },
      // hideInTable: true,
      valueEnum: eventPointRead.selectMap,
    },

    {
      title: '状态',
      dataIndex: 'enable',
      fieldProps: {
        allowClear: true,
      },
      hideInSearch: true,
      valueEnum: {
        true: { text: '启用' },
        false: { text: '禁用' },
      },
    },

    {
      title: '创建人',
      dataIndex: 'createUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <a
          key="look"
          onClick={() => {
            window.open(`/tool/vertification-forward/details?id=${record?.id}&type=view`)
          }}>
          查看
        </a>,
        <div
          key="edit"
          // className={record.enabled ? 'disabled' : ''}
        >
          <a
            onClick={() => {
              onEdit(record)
            }}>
            编辑
          </a>
        </div>,
        // <a
        //   key="del"
        //   onClick={() => {
        //     onDelete(record)
        //   }}>
        //   删除
        // </a>,
      ],
    },
  ]

  const otherColumn = []

  const reload = () => {
    actionRef.current.reload()
  }

  /**
   * 删除
   */
  const onDelete = async (record) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await forwardDel({
          nos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          setSelectedRowKeys([])
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  /**
   * 编辑
   */
  const onEdit = async (record) => {
    window.open(`/tool/vertification-forward/details?id=${record?.id}`)
  }
  // 批量启用/禁用
  const handleBatchCheck = async (enable) => {
    let res = await forwardEnable({
      comment: '',
      enable,
      nos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success('操作成功')
      setSelectedRowKeys([])
      actionRef.current?.reload?.()
    }
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        columns={initColumns}
        actionRef={actionRef}
        formRef={formRef}
        rowSelection={{
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
          selectedRowKeys,
          onChange: setSelectedRowKeys,
          defaultSelectedRowKeys: [],
        }}
        // tableAlertRender={({ selectedRowKeys, selectedRows, onCleanSelected }) => {
        //   const open_num = selectedRows?.reduce((pre, item) => (item?.enabled ? pre + 1 : pre), 0)
        //   const close_num = selectedRows?.reduce((pre, item) => (!item?.enabled ? pre + 1 : pre), 0)
        //   return (
        //     <div style={{ display: 'flex' }}>
        //       <Space size={24} style={{ flex: 1 }}>
        //         <span>已选 {selectedRowKeys.length} 项</span>
        //         <span>{`已启用数量: ${open_num} 个`}</span>
        //         <span>{`未启用数量: ${close_num} 个`}</span>
        //       </Space>
        //       <Space size={24}>
        //         <a style={{ marginInlineStart: 8 }} onClick={onCleanSelected}>
        //           取消选择
        //         </a>
        //         <a
        //           style={{ marginInlineStart: 8 }}
        //           disabled={close_num === 0}
        //           onClick={async () => {
        //             let arr = []
        //             selectedRows.forEach((item) => {
        //               if (!item?.enabled) {
        //                 arr.push(item.id)
        //               }
        //             })
        //             setSelectedRowKeys(arr)
        //             await handleBatchCheck(true)
        //           }}>
        //           批量启用
        //         </a>
        //         <a
        //           style={{ marginInlineStart: 8 }}
        //           disabled={open_num === 0}
        //           onClick={async () => {
        //             let arr = []
        //             selectedRows.forEach((item) => {
        //               if (item?.enabled) {
        //                 arr.push(item.id)
        //               }
        //             })
        //             setSelectedRowKeys(arr)
        //             await handleBatchCheck(false)
        //           }}>
        //           批量禁用
        //         </a>
        //       </Space>
        //     </div>
        //   )
        // }}
        tableAlertRender={false}
        tableAlertOptionRender={false}
        request={async (params) => {
          const relParams = {
            ...params,
            // epNos: params?.epNos ? [params.epNos] : [],
            pageNo: params.current,
            current: undefined,
          }
          const { body } = await forwardList(relParams)
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              key="add"
              type="primary"
              onClick={() => {
                window.open(`/tool/vertification-forward/details`)
              }}>
              新建
            </Button>,
          ],
        }}
        // scroll={{ x: 1500 }}
        manualRequest={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_feature_function:edit', 'B00000179'])) {
            arr.push(
              ...[
                <Button
                  id="btnBatchOnline"
                  key="show"
                  disabled={selectedRowKeys.length === 0}
                  onClick={async () => {
                    await handleBatchCheck(true)
                  }}>
                  批量启用
                </Button>,
                <Button
                  id="btnBatchOffline"
                  key="out"
                  disabled={selectedRowKeys.length === 0}
                  onClick={async () => {
                    await handleBatchCheck(false)
                  }}>
                  批量禁用
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_feature_function:delete', 'B00000180'])) {
            arr.push(
              <Button
                id="btnBatchDel"
                key="del"
                disabled={selectedRowKeys.length === 0}
                onClick={onDelete}>
                批量删除
              </Button>
            )
          }
          return arr
        }}
      />
    </>
  )
}

export default withNavigation(TableList)
