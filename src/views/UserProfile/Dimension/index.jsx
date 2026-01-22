import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Form, Input, TreeSelect } from 'antd'
import React, { useRef, useState } from 'react'
import AuthWrapper from '@/components/AuthWrapper'
import { PlusOutlined } from '@ant-design/icons'
import { isCanOption } from '@/utils/member'
import { getDimensionList, saveDimensionCategory, getDimensionDetail, deleteDimension } from '@/services/profile/dimension'

const layout = {
  labelCol: {
    flex: '100px',
  }
}

export default function Index({ goto, roles }) {
  const [form] = Form.useForm();
  const actionRef = useRef()
  const formRef = useRef()
  const [addType, setAddType] = useState('add')
  const [expandedRowKeys, setExpandedRowKeys] = useState([])
  const [isAddModalShow, setIsAddModalShow] = useState(false)
  const [isExpanded, setisExpanded] = useState(false)
  const [dimensionTreeData, setDimensionTreeData] = useState([])
  const [rawDimensionData, setRawDimensionData] = useState([]) // 保存原始维度数据（未处理禁用状态）

  const initColumns = [
    {
      title: '维度名称',
      dataIndex: 'name',
    },
    {
      title: '维度描述',
      dataIndex: 'desc',
      ellipsis: true,
      width: 200,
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
      // sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '操作',
      key: 'option',
      width: 140,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['B00000363'])) {
          arr.push(
            <a
              id="link_edit"
              key="edit"
              disabled={!record?.parentName}
              onClick={() => {
                handleView(record.name)
              }}>
              编辑
            </a>
          )
        }
        if (isCanOption(roles, ['B00000363'])) {
          arr.push(
            <a
              key="delete"
              onClick={() => {
                handleDelete(record.name)
              }}
              style={{ color: '#ff4d4f', marginLeft: 8 }}>
              删除
            </a>
          )
        }
        return arr
      },
    },
  ]


  const handleView = async (name) => {
    console.log('name', name)
    const { code, data, message: msg } = await getDimensionDetail({ name })
    if (code === '0') {
      setIsAddModalShow(true)
      setAddType('edit')

      form.setFieldsValue({
        name: data.name,
        desc: data.desc,
        parentName: data.parentName || '',
      })

      // 重新处理树形数据，禁用当前维度及其子维度
      if (rawDimensionData && rawDimensionData.length > 0) {
        const processedData = processTreeDataWithDisabled(rawDimensionData, name)
        setDimensionTreeData(processedData)
      }
    } else {
      message.error(msg)
    }
  }

  const handleAdd = (type) => {
    console.log(type)
    setAddType(type)
    setIsAddModalShow(true)
    // 新建时恢复树形数据，不禁用任何节点
    if (rawDimensionData && rawDimensionData.length > 0) {
      const processedData = processTreeData(rawDimensionData)
      setDimensionTreeData(processedData)
    }
  }

  const handleModalOk = async () => {

    const values = await form.validateFields()
    //校验父级维度和维度名称是否不一样
    if (values.parentName && values.parentName.trim() === values.name.trim()) {
      message.error('父级维度和维度名称不能一致')
      return
    }

    // 这里可以调用API保存数据
    const { code, message: msg } = await saveDimensionCategory(values)
    if (code === '0') {
      message.success(msg || '保存成功')
      setIsAddModalShow(false)
      form.resetFields()
      actionRef.current?.reload() // 刷新表格数据
    } else {
      message.error(msg)
    }

  }

  const handleModalCancel = () => {
    setIsAddModalShow(false)
    form.resetFields()
    // 恢复树形数据，不禁用任何节点
    if (rawDimensionData && rawDimensionData.length > 0) {
      const processedData = processTreeData(rawDimensionData)
      setDimensionTreeData(processedData)
    }
  }

  const handleDelete = (name) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除维度"${name}"吗？`,
      okText: '确定',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        const { code, message: msg } = await deleteDimension({ name })
        if (code === '0') {
          message.success('删除成功')
          actionRef.current?.reload() // 刷新表格数据
        } else {
          message.error(msg)
        }
      }
    })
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

  // 处理树形数据，添加 label
  const processTreeData = (nodes) => {
    return nodes.map(node => ({
      ...node,
      label: node.desc ? `${node.name}(${node.desc})` : node.name,
      children: node.children && node.children.length > 0 ? processTreeData(node.children) : undefined
    }))
  }

  // 处理树形数据并禁用指定维度及其子维度（维度名称唯一，直接查找）
  const processTreeDataWithDisabled = (nodes, disabledName, parentDisabled = false) => {
    return nodes.map(node => {
      const isDisabled = node.name === disabledName || parentDisabled
      return {
        ...node,
        label: node.desc ? `${node.name}(${node.desc})` : node.name,
        disabled: isDisabled, // 禁用当前维度及其子维度
        children: node.children && node.children.length > 0
          ? processTreeDataWithDisabled(node.children, disabledName, isDisabled)
          : undefined
      }
    })
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="name"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          delete params.current
          delete params.pageSize
          const { data } = await getDimensionList(params)
          // 保存原始数据（未处理禁用状态）
          setRawDimensionData(data || [])
          // 处理树形数据（添加 label）
          const processedData = processTreeData(data || [])
          setDimensionTreeData(processedData)
          return {
            data: data || [],
            success: true,
            total: data?.length || 0,
          }
        }}
        columns={initColumns}
        search={{
          collapsed: false,
          collapseRender: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="add" auth={['B00000363']}>
              <Button key="create" type="primary" icon={<PlusOutlined />} onClick={() => { handleAdd('add') }}>
                新建分类
              </Button>
            </AuthWrapper>
          ],
        }}
        manualRequest={false}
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
              // 递归函数：获取所有层级的 name
              const getAllNames = (items) => {
                let names = []
                items.forEach((item) => {
                  names.push(item.name)
                  if (item?.children?.length > 0) {
                    names = names.concat(getAllNames(item.children))
                  }
                })
                return names
              }
              return getAllNames(data)
            })
          }
          setisExpanded(true)
          return deleteChildren(data)
        }}
      />

      <Modal
        title={addType === 'add' ? '新建维度' : '编辑维度'}
        open={isAddModalShow}
        onCancel={handleModalCancel}
        onOk={handleModalOk}
        width={600}
        destroyOnClose
      >
        {/* 编辑时：禁止修改名称，但可以修改父节点(带着所有子节点一起平移) */}
        <Form
          form={form}
          {...layout}
          preserve={false}
        >
          <Form.Item
            label="父级维度名称"
            name="parentName"
          >
            <TreeSelect
              placeholder="请选择统计主体"
              showSearch
              treeData={dimensionTreeData}
              treeDefaultExpandAll
              fieldNames={{ label: 'label', value: 'name' }}
              filterTreeNode={(inputValue, treeNode) => {
                const name = treeNode.name || ''
                const desc = treeNode.desc || ''
                return name.toLowerCase().includes(inputValue.toLowerCase()) ||
                  desc.toLowerCase().includes(inputValue.toLowerCase())
              }}
            />
          </Form.Item>
          <Form.Item
            label="维度名称"
            name="name"
            rules={[
              { required: true, message: '请输入分类名称' },
              { max: 50, message: '维度名称不能超过50个字符' }
            ]}
          >
            <Input placeholder="请输入维度名称" disabled={addType === 'edit'} />
          </Form.Item>
          <Form.Item
            label="描述"
            name="desc"
            rules={[{ max: 200, message: '描述不能超过200个字符' }]}
          >
            <Input.TextArea
              placeholder="请输入分类描述"
              rows={4}
              showCount
              maxLength={200}
            />
          </Form.Item>
        </Form>
      </Modal>

    </>

  )
}