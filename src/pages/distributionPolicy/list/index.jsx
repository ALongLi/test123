/*
 * @Author: Zhenwang Yang
 * @Date: 2022-09-27
 * @LastEditTime: 2022-09-27
 * @LastEditors:Zhenwang Yang
 * @Description: 数据分发策略
 */
import React, { useState, useRef } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, message, Space, Table, Modal } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
// import useUrlState from '@ahooksjs/use-url-state'
import { deleteById, query } from '@/services/distributionPolicy'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils/common'
const open_status = []
const close_status = []
const TableList = () => {
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const navigate = useNavigate()
  let uselocation = useLocation()
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const initColumns = [
    {
      title: '接入点',
      width: 200,
      dataIndex: 'eventPoint',
      fieldProps: {
        showSearch: true,
        allowClear: false,
      },
      valueEnum: eventPointSelectEnum,
    },
    {
      title: '存储的字段',
      dataIndex: 'remark',
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'create_time',
      hideInSearch: true,
    },
    {
      title: '最后修改人',
      dataIndex: 'create_time',
      hideInSearch: true,
    },
    {
      title: '最后修改时间',
      dataIndex: 'create_time',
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
          className={record.status == '上线' || record.status == '上线' ? 'disabled' : ''}>
          <a
            onClick={() => {
              record.modalType = 'edit'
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
          id: record,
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
    navigate(`/details`)
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="sourceNo"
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
          const open_num = selectedRows?.reduce(
            (pre, item) => (open_status.includes(item.worksheetStatus) ? pre + 1 : pre),
            0
          )
          const close_num = selectedRows?.reduce(
            (pre, item) => (close_status.includes(item.worksheetStatus) ? pre + 1 : pre),
            0
          )
          return (
            <div style={{ display: 'flex' }}>
              <Space size={24} style={{ flex: 1 }}>
                <span>已选 {selectedRowKeys.length} 项</span>
                <span>{`已启用数量: ${open_num} 个`}</span>
                <span>{`已禁用数量: ${close_num} 个`}</span>
              </Space>
              <Space size={24}>
                <a style={{ marginInlineStart: 8 }} onClick={onCleanSelected}>
                  取消选择
                </a>
                <a
                  style={{ marginInlineStart: 8 }}
                  disabled={open_num === 0}
                  onClick={() => {
                    let arr = []
                    selectedRows.forEach((item) => {
                      if (open_status.includes(item.worksheetStatus)) {
                        arr.push(item.worksheetNo)
                      }
                    })
                    setSelectedRowKeys(arr)
                  }}>
                  批量启用
                </a>
                <a
                  style={{ marginInlineStart: 8 }}
                  disabled={close_num === 0}
                  onClick={() => {
                    let arr = []
                    selectedRows.forEach((item) => {
                      if (close_status.includes(item.worksheetStatus)) {
                        arr.push(item.worksheetNo)
                      }
                    })
                    setSelectedRowKeys(arr)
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
            pageNo: params.current,
          }
          const body = {}
          // const { body, code, message: msg } = await query(relParams)
          // if (code != 0) {
          //   message.error(msg)
          // }
          return {
            data: body?.dtoList || [],
            success: true,
            total: body?.total || 0,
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
                navigate('../details')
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
