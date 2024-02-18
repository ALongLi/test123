/*
 * @Author: Zhenwang Yang
 * @Date: 2022-09-27
 * @LastEditTime: 2022-10-08
 * @LastEditors:Zhenwang Yang
 * @Description: 数据分发策略
 */
import React, { useState, useRef } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, message, Space, Table, Modal, Tag } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
// import useUrlState from '@ahooksjs/use-url-state'
import { deleteById, getList, handleEnable } from '@/services/distributionPolicy'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { getNewEnumMap } from '@/utils/common'
// const open_status = []
// const close_status = []
const TableList = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const eventPointSelect = useSelector(({ common }) => common?.eventPointRead)
  const eventPointSelectEnum = getNewEnumMap(eventPointSelect?.readList)
  const initColumns = [
    {
      title: '接入点',
      // width: 250,
      dataIndex: 'epNos',
      render(text, { epNo, epName }) {
        return eventPointSelect.selectMap[epNo]
      },
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      valueEnum: eventPointSelectEnum,
    },
    {
      title: '存储的字段',
      dataIndex: 'filedNum',
      hideInSearch: true,
      render: (_, record) => (
        <Space>
          <Tag color={'green'}>{record?.filedNum}</Tag>
          <Tag color={'magenta'}>{record?.indexedFieldNum}</Tag>
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      hideInSearch: true,
      valueEnum: {
        true: { text: '已启用', status: 'Success' },
        false: { text: '未启用', status: 'Error' },
      },
    },
    {
      title: '最后修改人',
      dataIndex: 'updateUserId',
      hideInSearch: true,
    },
    {
      title: '最后修改时间',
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
        <a
          key="look"
          onClick={() => {
            onDelete(record)
          }}>
          删除
        </a>,
      ],
    },
  ]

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
        let res = await deleteById({
          id: record?.id,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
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
    goto(`/distributionPolicy/details?id=${record?.id}`)
  }
  // 批量启用/禁用
  const handleBatchCheck = async (enable) => {
    let res = await handleEnable({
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
        tableAlertRender={({ selectedRowKeys, selectedRows, onCleanSelected }) => {
          const open_num = selectedRows?.reduce((pre, item) => (item?.enabled ? pre + 1 : pre), 0)
          const close_num = selectedRows?.reduce((pre, item) => (!item?.enabled ? pre + 1 : pre), 0)
          return (
            <div style={{ display: 'flex' }}>
              <Space size={24} style={{ flex: 1 }}>
                <span>已选 {selectedRowKeys.length} 项</span>
                <span>{`已启用数量: ${open_num} 个`}</span>
                <span>{`未启用数量: ${close_num} 个`}</span>
              </Space>
              <Space size={24}>
                <a style={{ marginInlineStart: 8 }} onClick={onCleanSelected}>
                  取消选择
                </a>
                <a
                  style={{ marginInlineStart: 8 }}
                  disabled={close_num === 0}
                  onClick={async () => {
                    let arr = []
                    selectedRows.forEach((item) => {
                      if (!item?.enabled) {
                        arr.push(item.id)
                      }
                    })
                    setSelectedRowKeys(arr)
                    await handleBatchCheck(true)
                  }}>
                  批量启用
                </a>
                <a
                  style={{ marginInlineStart: 8 }}
                  disabled={open_num === 0}
                  onClick={async () => {
                    let arr = []
                    selectedRows.forEach((item) => {
                      if (item?.enabled) {
                        arr.push(item.id)
                      }
                    })
                    setSelectedRowKeys(arr)
                    await handleBatchCheck(false)
                  }}>
                  批量禁用
                </a>
              </Space>
            </div>
          )
        }}
        tableAlertOptionRender={false}
        request={async (params) => {
          const relParams = {
            ...params,
            epNos: params?.epNos ? [params.epNos] : [],
            pageNo: params.current,
            current: undefined,

          }
          const { body } = await getList(relParams)
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 80,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              key="add"
              type="primary"
              onClick={() => {
                goto(`/distributionPolicy/details`)
              }}>
              新建分发策略
            </Button>,
          ],
        }}
        // scroll={{ x: 1500 }}
        manualRequest={false}
        toolBarRender={false}
      />
    </>
  )
}

export default TableList
