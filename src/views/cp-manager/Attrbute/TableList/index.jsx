import React, { useState, useRef, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Table } from 'antd'
import {
  queryAttributeDictPageList,
  saveAttributeDict,
  addCategory,
  deleteById,
  getAttributeCategoryEnumTree
} from '@/services/cp-manager'
import { getEnumMap } from '@/utils'
import { isCanOption } from '@/utils/member'
// import { getEnumAction } from '@/redux/actions'
import { connect } from 'react-redux'
import EditUser from '../Modal/EditAttrBute'
import AddUser from '../Modal/AddAttrBute'

const convertToTreeData = (data) => {
  const processNode = (obj, level = 0) => {
    return Object.entries(obj).map(([key, value]) => {
      const node = {
        title: key,
        value: key,
      };
      // 处理嵌套对象
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        const children = processNode(value, level + 1);
        // 空对象处理逻辑
        if (Object.keys(value).length === 0) {
          node.isLeaf = true;
        } else {
          node.children = children;
        }
      } else {
        node.isLeaf = true;
      }
      return node;
    });
  };
  return processNode(data || {});
};


function asyncModal({ title, content }) {
  return new Promise(function (resolve) {
    Modal.confirm({
      title,
      content,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        resolve(true)
      },
      onCancel: () => {
        resolve(false)
      },
    })
  })
}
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
  const [attributeCategoryEnumTree, setAttributeCategoryEnumTree] = useState('')
  const actionRef = useRef()
  const formRef = useRef()
  const attributeDataTypeEnum = getEnumMap(attributeDataTypeSelect)
  const attributeCategoryEnum = getEnumMap(attributeCategorySelect)

  useEffect(() => {
    const fetchAttributeCategoryEnumTree = async () => {
      const res = await getAttributeCategoryEnumTree()
      if (res.code === '0') {
        const treeData = convertToTreeData(res.body)
        setAttributeCategoryEnumTree(treeData)
      }
    }
    fetchAttributeCategoryEnumTree()
  }, [])

  const initColumns = [
    {
      title: '属性分类',
      dataIndex: 'categoryCode',
      valueType: 'select',
      valueEnum: attributeCategoryEnum,
    },
    {
      title: '属性分类',
      dataIndex: 'categoryCode2',
      valueType: 'treeSelect',
      fieldProps: {
        treeData: attributeCategoryEnumTree, // 正确属性名
        showSearch: true,
        fieldNames: {
          label: 'title',
          value: 'value',
          children: 'children'
        }
      }
    },
    {
      title: '属性类型',
      dataIndex: 'attributeType',
      valueType: 'select',
      hideInSearch: true,
      valueEnum: {
        Single: '单属性',
        Complex: '拼接属性',
        System: '系统属性',
      },
    },
    {
      title: '属性名称',
      dataIndex: 'code',
      initialValue: ruleNo,
      // hideInSearch: true,
    },
    {
      title: '属性描述',
      dataIndex: 'name',
      // ellipsis: true,
    },
    {
      title: '数据类型',
      dataIndex: 'dataType',
      hideInSearch: true,
      valueEnum: attributeDataTypeEnum,
    },
    {
      title: '属性备注',
      dataIndex: 'remark',
      hideInSearch: true,
      ellipsis: true,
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
      align: 'left',
      render: (_, record) => {
        const { attributeType, isGlobal } = record
        let menu = [
          <a
            key="view"
            onClick={() => {
              onView(record)
            }}>
            查看
          </a>,
        ]
        if (attributeType == 'Single' && isCanOption(roles, ['attribute_dict:edit', 'B00000029'])) {
          // 单属性
          menu = menu.concat([
            <a
              key="edit"
              onClick={() => {
                onEdit(record)
              }}>
              修改
            </a>,
            <a
              key="delete"
              onClick={() => {
                onDelete(record.id)
              }}>
              删除
            </a>,
          ])
        } else if (
          attributeType == 'Complex' &&
          isCanOption(roles, ['attribute_dict_complex:edit', 'B00000029'])
        ) {
          // 拼接属性
          menu = menu.concat([
            <a
              key="edit"
              onClick={() => {
                onEdit(record)
              }}>
              修改
            </a>,
            <a
              key="delete"
              onClick={() => {
                onDelete(record.id)
              }}>
              删除
            </a>,
          ])
        } else if (
          attributeType == 'System' &&
          !isGlobal &&
          isCanOption(roles, ['attribute_dict_complex:edit', 'B00000029', 'FP30607'])
        ) {
          // 拼接属性
          menu = menu.concat([
            <a
              key="edit"
              onClick={() => {
                onEdit(record)
              }}>
              修改
            </a>,
            <a
              key="delete"
              onClick={() => {
                onDelete(record.id)
              }}>
              删除
            </a>,
          ])
        }
        return menu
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
    // setDemandFormValues(record)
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
    if (record.attributeType == 'Complex') {
      setDemandFormValues({
        ...record,
        code: record.complexAttrs,
      })
    } else {
      setDemandFormValues(record)
    }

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
    if (demandFormValues.dataType && values.dataType != demandFormValues.dataType) {
      // 更改了数据类型，需要弹框确认
      // Modal.confirm({
      const flag = await asyncModal({
        title: '数据类型变更确认',
        content: '检测到您本次提交的数据类型有变更，请确认此次变更？',
      })
      if (!flag) return
    }
    const { code, body, message: msg } = await saveAttributeDict(values)
    if (code === '0') {
      // 保存失败，有依赖属性
      const { tableResults, headMessage } = body

      if (tableResults.length > 0) {
        const { tableName, columnNames, rows } = tableResults[0] || {}
        const columns =
          columnNames?.map((name, index) => {
            return {
              title: name,
              dataIndex: name,
              key: index,
              render: (text, record) => {
                return record?.[index]
              },
            }
          }) || []
        Modal.info({
          closable: true,
          title: headMessage,
          width: '60%',
          content: (
            <div>
              <ProTable
                columns={columns}
                dataSource={rows}
                search={false}
                options={false}
                rowKey="id"
                pagination={{
                  hideOnSinglePage: false,
                }}
              />
            </div>
          ),
        })
      }

      if (body.success) {
        setCreateModalVisible(false)
        actionRef.current.reload()
        message.success('保存成功')
      } else {
        //
      }
    } else {
      message.error(msg)
    }
  }
  /**
   * 添加属性
   */
  const handleAdd = async (values) => {
    const res = await addCategory(values)
    if (res.code === '0') {
      setAttrVisible(false)
      // await dispatch(getEnumAction())
      dispatch({
        type: 'SET_ATTR',
        attributeCategorySelect: {
          key: values?.categoryCode,
          value: values?.categoryName,
        },
      })
      message.success('添加成功')
    } else {
      message.error(res.message)
    }
  }
  // useEffect(() => {
  //   if (querystring('ticket', location.href)) {
  //     const newurl = ridUrlParam(location.href, ['ticket'])
  //     history.replaceState(null, '', newurl)
  //   }
  // }, [])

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
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (
              isCanOption(roles, ['attribute_dict:edit', 'attribute_dict_complex:edit', 'B00000029', 'FP30607'])
            ) {
              arr.push(
                <Button
                  icon={<PlusOutlined />}
                  key="submit2"
                  type="primary"
                  onClick={() => {
                    setDemandFormValues({})
                    setType('add')
                    setCreateModalVisible(true)
                  }}>
                  新建
                </Button>
              )
            }
            return arr
          },
        }}
        manualRequest={false}
      // scroll={{
      //   x: 1300,
      // }}
      ></ProTable>
      <EditUser
        type={type}
        roles={roles}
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
