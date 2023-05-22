import React, { useRef, useState, useEffect } from 'react'
import { Table } from 'antd'
import ProDescriptions from '@ant-design/pro-descriptions'
import { getValidList } from '@/services/counter'
import ModalTable from '../../Modal/VerityTable'
import './index.scss'
// import { useSetState } from 'ahooks'

const Index = (props) => {
  const { details } = props
  const actionRef = useRef()
  const [data, setData] = useState([])
  const [list, setList] = useState({ columns: [], dataSource: [] })
  const [isModalVisible, setIsModalVisible] = useState(false)
  useEffect(() => {
    ;(async () => {
      let res = await getValidList({
        dataFlowNo: '',
      })
      if (res.code === '0') {
        setData(res.body)
      }
    })()
  }, [])
  const columns = [
    {
      dataIndex: 'actionKey',
      title: '统计项',
    },
    {
      dataIndex: 'startTime',
      title: '请求时间',
    },
    {
      dataIndex: 'principal',
      title: '统计主体',
    },
    {
      dataIndex: '',
      title: '数据行数',
    },
    {
      title: '明细(最新20条)',
      key: 'operation',
      fixed: 'right',
      width: 200,
      render: (record) => (
        <a
          onClick={() => {
            setIsModalVisible(false)
            setList({
              columns: [],
              dataSource: [],
            })
          }}>
          查看
        </a>
      ),
    },
  ]
  return (
    <div className="con-bg">
      <ProDescriptions
        actionRef={actionRef}
        labelStyle={{
          width: '100px',
          justifyContent: 'flex-end',
        }}
        column={3}
        title=""
        dataSource={details}
        columns={[
          {
            title: '流量名称',
            dataIndex: 'flowName',
            copyable: true,
          },
          {
            title: '流量描述',
            dataIndex: 'flowDesc',
            ellipsis: true,
          },
          {
            title: '备注信息',
            dataIndex: 'remark',
          },
        ]}></ProDescriptions>
      <div>
        <Table columns={columns} dataSource={data}></Table>
        <ModalTable visible={isModalVisible} setIsModalVisible={setIsModalVisible} data={list} />
      </div>
    </div>
  )
}

export default Index
