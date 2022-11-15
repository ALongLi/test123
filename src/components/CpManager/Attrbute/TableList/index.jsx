import React, { useState, useRef } from 'react'
import { setAttr } from '@/store/stateSlice/commonSlice'
// import { querystring } from '@ctrip/nfes-util'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal } from 'antd'
import {
  queryAttributeDictPageList,
  saveAttributeDict,
  addCategory,
  deleteById,
} from '@/services/cp-manager'
import { getEnumMap } from '@/utils'
import { isCanOption } from '@/utils/member'
// import { getEnumAction } from '@/redux/actions'
import { connect } from 'react-redux'
import EditUser from '../Modal/EditAttrBute'
import AddUser from '../Modal/AddAttrBute'
function TableList(props) {
  const {
    attributeDataTypeSelect,
    attributeCategorySelect,
    // attributeTypeSelect,
    ruleNo,
    dispatch,
    roles,
  } = props
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [attrVisible, setAttrVisible] = useState(false)
  const [demandFormValues, setDemandFormValues] = useState({})
  const [type, setType] = useState('edit')
  const actionRef = useRef()
  const formRef = useRef()
  const attributeDataTypeEnum = getEnumMap(attributeDataTypeSelect)
  const attributeCategoryEnum = getEnumMap(attributeCategorySelect)
  // const attributeTypeSelectEnum = getEnumMap(attributeTypeSelect)
  const initColumns = [
    {
      title: '属性分类',
      dataIndex: 'categoryCode',
      valueType: 'select',
      valueEnum: attributeCategoryEnum,
    },
    {
      title: '属性编码',
      dataIndex: 'code',
      initialValue: ruleNo,
      // hideInSearch: true,
    },
    {
      title: '属性名称',
      dataIndex: 'name',
    },
    {
      title: '属性类型',
      dataIndex: 'dataType',
      hideInSearch: true,
      valueEnum: attributeDataTypeEnum,
    },
    {
      title: '属性备注',
      dataIndex: 'remark',
      hideInSearch: true,
      ellipsis: true,
      width: 200,
    },
    // {
    //   title: '方法体',
    //   dataIndex: 'valueMethod',
    //   hideInSearch: true,
    // },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 140,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => {
        if (isCanOption(roles, ['attribute_dict:edit'])) {
          return [
            <a
              class="edit"
              key="edit"
              onClick={() => {
                onEdit(record)
              }}>
              修改
            </a>,
            <a
              class="view"
              key="view"
              onClick={() => {
                onView(record)
              }}>
              查看
            </a>,
            <a
              class="delete"
              key="delete"
              onClick={() => {
                onDelete(record.id)
              }}>
              删除
            </a>,
          ]
        }
        return null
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
    // const res = await findById({
    //   id: record.id,
    // })
    // if (res.code === '0') {
    //   setCreateModalVisible(true)
    //   setDemandFormValues(res.body)
    // }
  }
  /**
   * 查看
   * @param {} record
   */
  const onView = async (record) => {
    setCreateModalVisible(true)
    setType('view')
    setDemandFormValues(record)
    // const res = await findById({
    //   id: record.id,
    // })
    // if (res.code === '0') {
    //   setCreateModalVisible(true)
    //   setDemandFormValues(res.body)
    // }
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
          actionRef.current.reload()
        } else {
          message.error(res.message || '删除失败,请重试!!!')
        }
      },
      // centered: true,
    })
  }
  /**
   * 修改保存
   */
  const onSubmit = async (values) => {
    const res = await saveAttributeDict(values)
    if (res.code === '0') {
      setCreateModalVisible(false)
      actionRef.current.reload()
      message.success('保存成功')
    } else {
      message.error(res.message)
    }
  }
  /**
   * 添加属性
   */
  const handleAdd = async (values) => {
    const res = await addCategory(values)
    if (res.code === '0') {
      setAttrVisible(false)
      // dispatch({
      //   type: 'common/SET_ATTR',
      //   attributeCategorySelect: {
      //     key: values?.categoryCode,
      //     value: values?.categoryName,
      //   },
      // })
      dispatch(
        setAttr({
          key: values?.categoryCode,
          value: values?.categoryName,
        })
      )
      message.success('添加成功')
    } else {
      message.error(res.message)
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
          return queryAttributeDictPageList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              id="add"
              icon={<PlusOutlined />}
              key="add"
              type="primary"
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
      ></ProTable>
      <EditUser
        type={type}
        createModalVisible={createModalVisible}
        setAttrVisible={setAttrVisible}
        demandFormValues={demandFormValues}
        setCreateModalVisible={setCreateModalVisible}
        onSubmit={onSubmit}
        onCancel={() => {
          setCreateModalVisible(false)
          setDemandFormValues({})
        }}></EditUser>
      <AddUser
        attrVisible={attrVisible}
        setAttrVisible={setAttrVisible}
        onSubmit={handleAdd}
        onCancel={() => {
          setAttrVisible(false)
        }}></AddUser>
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect, attributeCategorySelect },
  } = state.common
  return { attributeDataTypeSelect, attributeCategorySelect }
}
export default connect(mapStateToProps)(TableList)
