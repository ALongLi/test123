/*
 * @Author: Zhenwang Yang
 * @Date: 2022-12-30
 * @LastEditTime: 2022-12-30
 * @LastEditors:Zhenwang Yang
 * @Description: 后置路由
 */
import React, { useState, useRef } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, message, Space, Modal, Tag } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { deleteById, getList } from '@/services/post-routing'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils/common'
const TableList = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const initColumns = [
    {
      title: '接入点',
      // width: 250,
      dataIndex: 'epNo',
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
        <div key="edit">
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
    })
  }
  /**
   * 编辑
   */
  const onEdit = async (record) => {
    goto(`/post-routing/details?id=${record?.id}`)
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        columns={initColumns}
        actionRef={actionRef}
        formRef={formRef}
        tableAlertOptionRender={false}
        request={async (params) => {
          const relParams = {
            ...params,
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
                goto(`/post-routing/details`)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
        toolBarRender={false}
      />
    </>
  )
}

export default TableList
