import React, { useState, useRef, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal } from 'antd'
import {
  queryActionPageList,
  editAction,
  deleteById,
  getActions,
} from '@/services/strategy-manage/action'
import { isCanOption } from '@/utils/member'
import EditAction from '../Modal/EditAction'
// import { connect } from 'react-redux'
const expandedRowRender = (record) => {
  const columns = [
    {
      title: '参数名称',
      dataIndex: 'paramName',
      // ellipsis: true,
    },
    {
      title: '描述',
      dataIndex: 'desc',
      // ellipsis: true,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      // ellipsis: true,
    },
  ]
  const data = record?.params || []
  return (
    <ProTable
      columns={columns}
      rowKey={(_, i) => i.toString()}
      headerTitle={false}
      search={false}
      options={false}
      dataSource={data}
      pagination={false}
    />
  )
}
const getEnumList = (map) => {
  let list = []
  for (const key in map) {
    const element = map[key]
    list.push({
      key: key,
      name: element,
    })
  }
  return list
}
function TableList(props) {
  const { roles } = props
  // 编辑action
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [demandFormValues, setDemandFormValues] = useState({})
  const [type, setType] = useState('edit')
  const [actionsList, setActionsList] = useState([])
  // 编辑action--end
  const actionRef = useRef()
  const formRef = useRef()
  useEffect(() => {
    getActionsList()
  }, [])
  const getActionsList = async () => {
    const res = await getActions()
    if (res.code === '0') {
      const list = getEnumList(res?.body || {})
      setActionsList(list)
    }
  }
  const initColumns = [
    {
      title: 'Action名称',
      dataIndex: 'actionName',
      hideInSearch: true,
      ellipsis: true,
    },
    // {
    //   title: '参数名称',
    //   dataIndex: 'paramName',
    //   hideInTable: true,
    // },
    {
      title: '描述',
      dataIndex: 'desc',
      ellipsis: true,
    },

    {
      title: '关联租户',
      dataIndex: 'relatedTenantIds',
      render: (_, { relatedTenantIds }) => {
        return relatedTenantIds.join(',')
      },
      ellipsis: true,

      hideInSearch: true,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      // ellipsis: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '操作',
      key: 'option',
      width: 140,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['FP35404', 'B00000072'])) {
          arr.push(
            <a
              key="edit"
              onClick={() => {
                onEdit(record)
              }}>
              修改
            </a>
          )
        }
        if (isCanOption(roles, ['FP35405', 'B00000071'])) {
          arr.push(
            <a
              key="delete"
              onClick={() => {
                onDelete(record.id)
              }}>
              删除
            </a>
          )
        }

        return arr
      },
    },
  ]

  /**
   * 编辑
   * @param {*} record
   */
  const onEdit = async (record) => {
    setCreateModalVisible(true)
    setType('edit')
    setDemandFormValues(record)
  }
  const onDelete = (id) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await deleteById({
          id,
        })
        if (res.code === '0') {
          message.success('删除成功')
          actionRef.current?.reload()
        }
      },
    })
  }
  /**
   * 修改保存
   */
  const onSubmit = async (values) => {
    const hide = message.loading('正在处理中')
    const res = await editAction({
      ...values,
      id: type === 'edit' ? demandFormValues?.id : undefined,
    })
    hide()
    if (res.code === '0') {
      setCreateModalVisible(false)
      actionRef.current?.reload()
      message.success('保存成功')
    }
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={(params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          delete relParams.current
          return queryActionPageList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="add"
              type="primary"
              disabled={!isCanOption(roles, ['FP35404', 'B00000072'])}
              onClick={() => {
                setDemandFormValues({})
                setType('add')
                setCreateModalVisible(true)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
        // scroll={{
        //   x: 1300,
        // }}
        expandable={{
          expandedRowRender: (record) => {
            return expandedRowRender(record)
          },
          rowExpandable: (record) => record.params?.length > 0,
        }}
      />

      <EditAction
        type={type}
        createModalVisible={createModalVisible}
        setCreateModalVisible={setCreateModalVisible}
        actionsList={actionsList}
        demandFormValues={demandFormValues}
        onSubmit={onSubmit}
        onCancel={() => {
          setCreateModalVisible(false)
          // setDemandFormValues({})
        }}
      />
    </>
  )
}
// function mapStateToProps(state) {
//   const {
//     enumList: { attributeDataTypeSelect, attributeCategorySelect },
//   } = state
//   return { attributeDataTypeSelect, attributeCategorySelect }
// }
// export default connect(mapStateToProps)(TableList)
export default TableList
