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
import { getEnumMap } from '@/utils/common'

import { isTeant, platform, platformEnum, getNewEnumMap } from '@/utils'
import AuthWrapper from '@/components/AuthWrapper/index'
// const open_status = []
// const close_status = []
const TableList = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectedRows, setSelectedRows] = useState([])
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  // CP列表--读取
  const eventPointReadSelect = useSelector(({ common }) => {
    return common?.eventPointRead
  })
  const eventPointReadEnum = getNewEnumMap(eventPointReadSelect?.readList)
  const initColumns = [
    {
      title: '接入点',
      // width: 250,
      dataIndex: 'epNos',
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      hideInTable: true,
      valueEnum: eventPointReadEnum,
    },
    {
      title: '接入点',
      // width: 250,
      dataIndex: 'epNo',
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      render: (text, record) => (
        <Space>
          {text}
          {record.core && <Tag color="#cd201f">核心</Tag>}
        </Space>
      ),
      hideInSearch: true,
      valueEnum: eventPointSelectEnum,
    },
    {
      title: '存储的字段',
      dataIndex: 'filedNum',
      hideInSearch: true,
      render: (_, record) => (
        <Space>
          <Tag style={{ width: 50, textAlign: 'center' }} color={'#096dd9'}>
            {record?.filedNum}
          </Tag>
          <Tag style={{ width: 50, textAlign: 'center' }} color={'#ff4d4f'}>
            {record?.indexedFieldNum}
          </Tag>
        </Space>
      ),
    },
    {
      title: '启用状态',
      dataIndex: 'enabled',
      render: (_, record) => {
        return record?.enabled ? <Tag color={'green'}>启用</Tag> : <Tag color={'magenta'}>禁用</Tag>
      },
      hideInSearch: true,
    },
    {
      title: '存储周期',
      dataIndex: 'storageDays',
      render: (_, record) => {
        return `${record?.storageDays}天`
      },
      hideInSearch: true,
      hideInTable: platform != platformEnum.NSE,
    },
    {
      title: '核心',
      dataIndex: 'core',
      fieldProps: {
        allowClear: true,
      },
      hideInTable: true,
      hideInSearch: !isTeant,
      valueEnum: {
        true: { text: '是' },
        false: { text: '否 ' },
      },
    },
    {
      title: '混合扫描',
      dataIndex: 'mixScan',
      fieldProps: {
        allowClear: true,
      },
      hideInSearch: true,
      hideInTable: !isTeant,
      valueEnum: {
        true: { text: '是' },
        false: { text: '否 ' },
      },
      render: (_, record) => (
        <Space>
          {record?.mixScan ? <Tag color={'green'}>是</Tag> : <Tag color={'magenta'}>否</Tag>}
        </Space>
      ),
    },
    {
      title: '索引类型',
      dataIndex: 'indexType',
      fieldProps: {
        allowClear: true,
      },
      hideInTable: !isTeant,
      hideInSearch: !isTeant,
      valueEnum: {
        1: { text: '按月分区' },
        2: { text: '滚动索引' },
        3: { text: '混合索引' },
      },
      render: (_, record) => (
        <Space>
          {record?.indexType === '按月分区' ? <Tag color={'#3a87ad'}>按月分区</Tag> : null}
          {record?.indexType === '滚动索引' ? <Tag color={'#468847'}>滚动索引</Tag> : null}
          {record?.indexType === '混合索引' ? <Tag color={'#d151d3'}>混合索引</Tag> : null}
        </Space>
      ),
    },
  ]
  initColumns.push(
    ...[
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
          <AuthWrapper auth={['B00000004', 'FP31484']} key="edit">
            <a
              onClick={() => {
                onEdit(record)
              }}>
              编辑
            </a>
          </AuthWrapper>,
          <AuthWrapper auth={['B00000004', 'FP31481']} key="del">
            <a
              key="look"
              onClick={() => {
                onDelete(record)
              }}>
              删除
            </a>
          </AuthWrapper>,
        ],
      },
    ]
  )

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
    window.open(`/distributionPolicy/details?id=${record?.id}`)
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
          onChange: (selectedRowKeys, selectedRows) => {
            setSelectedRowKeys(selectedRowKeys)
            setSelectedRows(selectedRows)
          },
          defaultSelectedRowKeys: [],
        }}
        tableAlertRender={({ onCleanSelected }) => {
          const open_num = selectedRows.reduce((pre, item) =>
            (item?.enabled ? pre + 1 : pre), 0)
          const close_num = selectedRows.reduce((pre, item) =>
            (!item?.enabled ? pre + 1 : pre), 0)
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
                <AuthWrapper auth={['B00000004', 'FP31480']} key="del">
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
                </AuthWrapper>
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
            isTeant ? null : (
              <AuthWrapper auth={['B00000004']} key="add">
                <Button
                  key="add"
                  type="primary"
                  onClick={() => {
                    window.open(`/distributionPolicy/details`)
                  }}>
                  新建分发策略
                </Button>
              </AuthWrapper>
            ),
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
