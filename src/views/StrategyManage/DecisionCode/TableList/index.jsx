/*
 * @Author: hyhua
 * @Date: 2022-1-24
 * @LastEditTime: 2022-1-24
 * @LastEditors: hyhua
 * @Description: 决策码管理
 */
import {
  decisionCodeSave,
  decisionCodeUpdate,
  deleteDecisionCodeById,
  getDecisionCodeList,
} from '@/services/strategy-manage'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import React, { useRef, useState } from 'react'
// import { isCanOption } from '@/utils/member'
import { getDecisionCode } from '@/store/stateSlice/commonSlice'
import { connect } from 'react-redux'
import EditModal from '../Modal/EditModal'
export const getEnumMap = (enumMap = []) => {
  let newEnumMap = {}
  enumMap.forEach((item) => {
    if (item?.value) {
      newEnumMap[item?.value] = {
        text: item?.label,
      }
    }
  })
  return newEnumMap
}
const deleteChildren = (data) => {
  data.map((item) => {
    if (item?.children?.length === 0) {
      item.children = undefined
    } else {
      deleteChildren(item.children)
    }
  })
  return data
}
function TableList(props) {
  const {
    roles,
    levelOneList,
    dispatch,
    userInfo: { currentDomain },
  } = props
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [demandFormValues, setDemandFormValues] = useState({})
  const [type, setType] = useState('')
  const [expandedRowKeys, setExpandedRowKeys] = useState([])
  const [isExpanded, setisExpanded] = useState(false)
  const actionRef = useRef()
  const formRef = useRef()
  const levelOneListEnumMap = getEnumMap(levelOneList)
  const initColumns = [
    {
      title: '一级分类',
      dataIndex: 'levelOne',
      valueType: 'select',
      hideInTable: true,
      valueEnum: levelOneListEnumMap,
    },
    {
      title: '二级分类',
      dataIndex: 'levelTwo',
      hideInTable: true,
    },
    {
      title: '三级分类',
      dataIndex: 'levelThree',
      hideInTable: true,
    },
    {
      title: '决策码名称',
      dataIndex: 'name',
      hideInSearch: true,
    },
    {
      title: '决策码编码',
      dataIndex: 'code',
      hideInSearch: true,
    },
    {
      title: '决策码描述',
      dataIndex: 'desc',
      hideInSearch: true,
      ellipsis: true,
      width: 200,
    },
    {
      title: '联系人名称',
      dataIndex: 'contactName',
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
        if (isCanOption(roles, ['decision_code:edit','B00000059'])) {
          arr.push(
            <a
              className="edit"
              key="edit"
              disabled={
                !record.parentCode ||
                record.level === 1 ||
                record?.riskDomainCode !== currentDomain?.code
              }
              onClick={() => {
                onEdit(record)
              }}>
              编辑
            </a>
          )
        }

        if (isCanOption(roles, ['decision_code:delete','B00000060'])) {
          arr.push(
            <a
              className="delete"
              key="delete"
              disabled={
                !record.parentCode ||
                record.level === 1 ||
                record?.riskDomainCode !== currentDomain?.code
              }
              onClick={() => {
                onDelete(record.code)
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
   * @param {object} record
   */
  const onEdit = async (record) => {
    setType('update')
    setCreateModalVisible(true)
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
        let res = await deleteDecisionCodeById({
          code: id,
        })
        if (res.code === '0') {
          message.success('删除成功')
          actionRef.current.reload()
          await dispatch(getDecisionCode())
        }
      },
      // centered: true,
    })
  }
  /**
   * 修改保存
   */
  const onSubmit = async (values) => {
    let res
    if (type === 'update') {
      res = await decisionCodeUpdate(values)
    } else if (type === 'save') {
      res = await decisionCodeSave(values)
    }
    if (res.code === '0') {
      setCreateModalVisible(false)
      await actionRef.current.reload()
      await dispatch(getDecisionCode())
      message.success('保存成功')
    }
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="code"
        actionRef={actionRef}
        formRef={formRef}
        request={(params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          delete relParams.current
          return getDecisionCodeList(relParams)
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              id="addDesionCode"
              icon={<PlusOutlined />}
              key="submit"
              type="primary"
              disabled={!isCanOption(roles, ['decision_code:edit','B00000059'])}
              onClick={() => {
                setDemandFormValues({})
                setType('save')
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
          rowExpandable: (record) => record.children?.length > 0,
          childrenColumnName: 'children',
          defaultExpandAllRows: true,
          expandedRowKeys,
          onExpandedRowsChange: (expandedRows) => {
            setExpandedRowKeys(expandedRows)
          },
        }}
        postData={(data) => {
          if (isExpanded) {
            setExpandedRowKeys(() => {
              let arr = []
              data.forEach((item) => {
                arr.push(item.code)
                if (item.children.length > 0) {
                  item.children.forEach((item) => {
                    arr.push(item.code)
                  })
                }
              })
              return arr
            })
          }
          setisExpanded(true)
          return deleteChildren(data)
        }}></ProTable>
      <EditModal
        createModalVisible={createModalVisible}
        demandFormValues={demandFormValues}
        setCreateModalVisible={setCreateModalVisible}
        onSubmit={onSubmit}
        type={type}
        onCancel={() => {
          setDemandFormValues({})
          setCreateModalVisible(false)
        }}></EditModal>
    </>
  )
}
function mapStateToProps(state) {
  const {
    decisionCodeList: { levelOneList },
    userInfo,
  } = state.common
  return { levelOneList, userInfo }
}
export default connect(mapStateToProps)(TableList)
