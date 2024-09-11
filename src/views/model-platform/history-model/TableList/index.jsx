import React, { useState, useRef, useEffect, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined, downloadMultFiles } from '@ant-design/icons'
import { Button, message, Modal, TreeSelect } from 'antd'
import {
  getHistoryModelList,
  downloadFile
} from '@/services/model-platform'
import { isCanOption } from '@/utils/member'
import LinkButton from '@/components/LinkButton'

function TableList(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectedRows, setSelectedRows] = useState([])
  const initColumns = [
    {
      title: '文件名',
      dataIndex: 'fileName',
    },
    {
      title: '文件名Id',
      dataIndex: 'fileId',
      hideInTable: true,
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => new Date(a.updateAt).getTime() - new Date(b.updateAt).getTime(),
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['nse_old_model_file:download','B00000100'])) {
          arr.push(
            <LinkButton key="download" onClick={() => downloadFile([record])}>
              下载
            </LinkButton>
          )
        }
        return arr
      },
    },
  ]

  const onSelectChange = (selectedRowKeys, selectedRows) => {
    setSelectedRowKeys(selectedRowKeys)
    setSelectedRows(selectedRows)
  }

  // 批量下载
  const downloadMultFiles = () => {
    downloadFile(selectedRows)
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="fileId"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return getHistoryModelList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_old_model_file:download','B00000100'])) {
            arr.push(
              <Button onClick={downloadMultFiles} key="multFiles" disabled={selectedRowKeys.length == 0 ? true : false}>
                批量下载
              </Button>
            )
          }
          return arr
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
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
export default TableList
