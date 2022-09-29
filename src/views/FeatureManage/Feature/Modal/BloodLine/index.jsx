import React, { useState, useEffect } from 'react'
import { Modal, Form, Select, Button } from 'antd'
import ProTable from '@ant-design/pro-table'
import { Link } from 'react-router-dom'
import { ruleTypeEnum } from '@/utils/common'
import { getDetailLink } from '@/utils/common'

function BloodLine(props) {
  const { bloodVisible, setBloodVisible, fname = '' } = props

  const [inVos, setInVos] = useState([])
  const [outVos, setOutVos] = useState([])
  const [newInVos, setNewInVos] = useState([])
  const [newOutVos, setNewOutVos] = useState([])
  const [typeEnum, setTypeEnum] = useState({})

  useEffect(() => {
    if (fname) {
      getBloodLine(fname).then((res) => {
        let newInVos = res?.body?.inVos || []
        let newOutVos = res?.body?.outVos || []
        setInVos(newInVos)
        setOutVos(newOutVos)
        setNewInVos(newInVos)
        setNewOutVos(newOutVos)
        // let newTypeEnum = {}
        // newInVos.map((obj) => (newTypeEnum[obj.type] = newTypeEnum[obj.type] || { text: obj.typeDesc }))
        // newOutVos.map((obj) => (newTypeEnum[obj.type] = newTypeEnum[obj.type] || { text: obj.typeDesc }))
        // 枚举无法刷新
        // setTypeEnum(newTypeEnum)
      })
    }
  }, [fname])

  const serachType = (params, vos, setVos) => {
    if (params?.type && params?.type?.length > 0) {
      let newVos = vos.filter((vo) => params.type.includes(vo.type))
      setVos(newVos)
    } else {
      setVos(vos)
    }
  }

  const columns = [
    {
      title: '类别',
      dataIndex: 'type',
      valueType: 'select',
      valueEnum: ruleTypeEnum,
      fieldProps: {
        showSearch: true,
        mode: 'multiple',
      },
    },
    {
      title: '名称',
      dataIndex: 'name',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      hideInSearch: true,
      render: (_, record) => {
        let arr = [
          <Link key="view" href={getDetailLink(record.type, fname)}>
            查看
          </Link>,
        ]
        return arr
      },
    },
  ]

  return (
    <Modal
      title={`血缘关系 - ${fname}`}
      visible={bloodVisible}
      footer={null}
      width={1000}
      onCancel={() => {
        setBloodVisible(false)
      }}>
      <ProTable
        headerTitle="依赖"
        columns={columns}
        dataSource={newInVos}
        rowKey="name"
        pagination={{
          pageSize: 10,
        }}
        search={{
          filterType: 'light',
        }}
        onSubmit={(params) => serachType(params, inVos, setNewInVos)}
        options={{ setting: true, reload: false, density: false }}
      />
      <ProTable
        headerTitle="被依赖"
        columns={columns}
        rowKey="name"
        dataSource={newOutVos}
        pagination={{
          pageSize: 10,
        }}
        search={{
          filterType: 'light',
        }}
        onSubmit={(params) => serachType(params, outVos, setNewOutVos)}
        options={{ setting: true, reload: false, density: false }}
      />
    </Modal>
  )
}
export default BloodLine
