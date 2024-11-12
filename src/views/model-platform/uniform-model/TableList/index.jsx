import React, { useState, useRef, useEffect, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined, downloadMultFiles } from '@ant-design/icons'
import { Button, message, Modal, TreeSelect } from 'antd'
import moment from 'moment'
import {
  getModelUniformList,
  downloadUniformModel
} from '@/services/model-platform'
import { isCanOption } from '@/utils/member'
import LinkButton from '@/components/LinkButton'

function TableList(props) {
  const { goto, roles, query } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRows, setSelectedRows] = useState([])
  const initColumns = [
    {
      title: '模型名',
      dataIndex: 'modelName',
      initialValue: query.modelName
    },
    {
      title: '模型版本',
      dataIndex: 'ruleVersion',
      hideInSearch: true
    },
    {
      title: '归一化文件名',
      dataIndex: 'fileName',
      hideInSearch: true
    },
    {
      title: '归一化文件版本',
      dataIndex: 'fileVersion',
      hideInSearch: true
    },
    {
      title: '来源',
      dataIndex: 'sourceDesc',
      hideInSearch: true
    },
    {
      title: '时间',
      dataIndex: 'dateRange',
      valueType: 'dateTimeRange',
      //initialValue:[moment('00:00:00', 'HH:mm:ss'), moment('11:59:59', 'HH:mm:ss')],
      hideInTable: true,
      fieldProps: {
        showTime: {
          defaultValue: [moment('00:00:00', 'HH:mm:ss'), moment('23:59:59', 'HH:mm:ss')],
        },
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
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
        arr.push(
          <LinkButton key="download" onClick={() => downloadUniformModel([record])}>
            下载
          </LinkButton>
        )
        return arr
      },
    },
  ]
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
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
            modelName: params.modelName,
            createAtStart: params.dateRange?.[0],
            createAtEnd: params.dateRange?.[1],
          }
          delete relParams.current
          return getModelUniformList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          //labelWidth: '120',
          labelWidth: 'auto',
          collapseRender: false,
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}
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
