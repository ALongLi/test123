import React, { useState } from 'react'
import { Table } from 'antd'
const data = [
  {
    title1: '1',
    title2: '2',
    title3: '3',
    id: 'COMMON',
  },
  {
    title1: '1',
    title2: '2',
    title3: '3',
    id: 'ICARD',
  },
  {
    title1: '1',
    title2: '2',
    title3: '3',
    id: 3,
  },
]
export default function index(props) {
  const { value, onChange } = props
  const [dataSource, setDataSource] = useState(() => data)
  const [selectedRowKeys, setSelectedRowKeys] = useState(() => value)
  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedRowKeys) => {
      setSelectedRowKeys(selectedRowKeys)
      onChange(selectedRowKeys)
    },
    // getCheckboxProps: (record) => ({
    //   disabled: false,
    // }),
  }
  const columns = [
    {
      title: '归属团队',
      dataIndex: 'title1',
    },
    {
      title: '特征域',
      children: [
        {
          title: '一级团队',
          dataIndex: 'title2',
        },
        {
          title: '二级风险域',
          dataIndex: 'title3',
        },
      ],
    },
  ]
  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={dataSource}
      bordered
      rowSelection={rowSelection}></Table>
  )
}
