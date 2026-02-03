import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { deleteConfigById, enableConfig, getList,batchDeleteConfig,getVertices,publishConfig } from '@/services/graph-config'
import { getOperatorsGroupByDataType } from '@/services/graph-data'
import { batchAddRelease } from '@/services/feature-manage'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Input, Select, Space, Tag, Tooltip, message, Modal} from 'antd'
import ProTable from '@ant-design/pro-table'
import React, { useCallback, useRef, useState, useEffect } from 'react'

export default function Index(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [verticesList, setVerticesList] = useState([]) // 介质列表
  const [customConditions, setCustomConditions] = useState([{ field: '', operator: '', value: '' }]) // 自定义条件列表
  const [currentConfigId, setCurrentConfigId] = useState('') // 当前输入的configId
  const [dataTypeOperatorsMap, setDataTypeOperatorsMap] = useState({}) // 按数据类型分组的运算符映射

  // 获取运算符列表(按数据类型分组)
  useEffect(() => {
    const fetchOperators = async () => {
      try {
        const res = await getOperatorsGroupByDataType()
        if (res.code === '0' && res.body) {
          setDataTypeOperatorsMap(res.body)
        }
      } catch (error) {
        console.error('获取运算符列表失败:', error)
      }
    }
    fetchOperators()
  }, [])

  // 监听configId变化,获取介质列表
  useEffect(() => {
    if (currentConfigId) {
      fetchVerticesList(currentConfigId)
    } else {
      setVerticesList([])
      setCustomConditions([{ field: '', operator: '', value: '' }])
    }
  }, [currentConfigId])

  // 获取介质列表
  const fetchVerticesList = async (configId) => {
    try {
      const res = await getVertices({ configId })
      if (res.code === '0' && res.body && typeof res.body === 'object' && !Array.isArray(res.body)) {
        // res.body 是对象,例如: { "test_element_2": "ELEMENT", "test_group": "GROUP" }
        const list = Object.entries(res.body)
          .map(([name, type]) => ({ name, type }))
          .filter((item) => item.type !== 'GROUP')
        setVerticesList(list)
      } else {
        // message.error(res.message || '获取介质列表失败')
        setVerticesList([])
      }
    } catch (error) {
      console.error('获取介质列表失败:', error)
      setVerticesList([])
    }
  }

  // 更新自定义条件
  const handleConditionChange = (index, key, value) => {
    const newConditions = [...customConditions]
    newConditions[index][key] = value
    setCustomConditions(newConditions)
  }

  // 全选所有介质
  const handleSelectAll = () => {
    if (verticesList.length > 0) {
      // 默认使用 string 类型的第一个运算符
      console.log('dataTypeOperatorsMap',dataTypeOperatorsMap)
      const stringOperators = dataTypeOperatorsMap.string || []
      const defaultOperator = stringOperators.length > 0 ? stringOperators[0].code : ''
      const allConditions = verticesList.map(vertex => ({
        field: vertex.name,
        operator: defaultOperator,
        value: ''
      }))
      setCustomConditions(allConditions)
    }
  }

  // 清空所有条件
  const handleClearAll = () => {
    setCustomConditions([{ field: '', operator: '', value: '' }])
  }

  const initColumns = [
    {
      title: '图配置服务编号',
      dataIndex: 'configId',
      width: 200,
      formItemProps: {
        rules: [
          {
            required: true,
            message: '请输入图配置服务编号',
          },
        ],
      },
      renderFormItem: (_, { type, defaultRender, ...rest }, form) => {
        return (
          <Input
            placeholder="请输入图配置服务编号"
            onChange={(e) => {
              const trimmedValue = e.target.value.trim()
              setCurrentConfigId(trimmedValue)
              form.setFieldsValue({ configId: e.target.value })
            }}
          />
        )
      }
    },
    {
      title: '图配置服务描述',
      dataIndex: 'desc',
      width: 200,
      ellipsis: true,
      hideInSearch: false,
    },
    {
      title: '介质',
      dataIndex: 'customCondition',
      valueType: 'select',
      hideInTable: true,
      colSize: 24,
      renderFormItem: () => {
        // 如果没有输入图配置服务编号,显示提示
        if (!currentConfigId) {
          return <div style={{ color: '#999', fontSize: '12px' }}>请输入图配置编号</div>
        }

        // 如果没有介质列表,显示加载或空状态
        if (verticesList.length === 0) {
          return <div style={{ color: '#999', fontSize: '12px' }}>暂无介质数据</div>
        }

        // 渲染介质列表
        return (
          <div style={{ width: '100%' }}>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Select
                  placeholder="请选择介质字段"
                  style={{ flex: 1, maxWidth: '600px' }}
                  options={verticesList.map((vertex, idx) => ({
                    label: vertex.type ? `${vertex.name}(${vertex.type})` : vertex.name,
                    value: vertex.name,
                    key: `${vertex.name}-${idx}`
                  }))}
                  showSearch
                  allowClear
                  mode="multiple"
                  maxTagCount="responsive"
                  value={customConditions.filter(c => c.field).map(c => c.field)}
                  onChange={(values) => {
                    if (values.length === 0) {
                      setCustomConditions([{ field: '', operator: '', value: '' }])
                    } else {
                      // 默认使用 string 类型的第一个运算符
                      const stringOperators = dataTypeOperatorsMap.string || []
                      const defaultOperator = stringOperators.length > 0 ? stringOperators[0].code : ''
                      const newConditions = values.map(value => {
                        const existing = customConditions.find(c => c.field === value)
                        return existing || { field: value, operator: defaultOperator, value: '' }
                      })
                      setCustomConditions(newConditions)
                    }
                  }}
                />
                <Button
                  type="link"
                  size="small"
                  onClick={handleSelectAll}
                  style={{
                    padding: '4px 8px',
                    height: 'auto',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                  }}>
                  全选
                </Button>
                <Button
                  type="link"
                  size="small"
                  onClick={handleClearAll}
                  style={{
                    padding: '4px 8px',
                    height: 'auto',
                    fontSize: '12px',
                    whiteSpace: 'nowrap',
                  }}>
                  清空
                </Button>
                <span style={{ fontSize: '12px', color: '#8c8c8c', whiteSpace: 'nowrap' }}>
                  {customConditions.filter(c => c.field).length}/{verticesList.length}
                </span>
              </div>
            </div>
            <div
              className="custom-conditions-container"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 350px))',
                gap: '16px',
                maxWidth: '100%',
              }}>
              {customConditions.filter(c => c.field).map((condition, index) => (
                <div
                  key={condition.field}
                  style={{
                    padding: '6px 16px',
                    border: '1px solid #e8e8e8',
                    borderRadius: '8px',
                    backgroundColor: '#ffffff',
                    position: 'relative',
                    minHeight: '80px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                    transition: 'all 0.3s ease',
                    borderLeft: '4px solid #1890ff',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.12)'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.06)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}>
                  <div
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      color: '#bfbfbf',
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                      transition: 'all 0.2s ease',
                      backgroundColor: '#f5f5f5',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#ff4d4f'
                      e.target.style.color = '#fff'
                      e.target.style.transform = 'scale(1.1)'
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#f5f5f5'
                      e.target.style.color = '#bfbfbf'
                      e.target.style.transform = 'scale(1)'
                    }}
                    onClick={() => {
                      const newConditions = customConditions.filter((_, i) => i !== index)
                      setCustomConditions(newConditions.length > 0 ? newConditions : [{ field: '', operator: '', value: '' }])
                    }}>
                    ×
                  </div>
                  <div
                    style={{
                      marginBottom: '12px',
                      fontWeight: '600',
                      paddingRight: '32px',
                      fontSize: '14px',
                      color: '#262626',
                      lineHeight: '1.4',
                    }}>
                    {condition.field}
                  </div>
                  <Space.Compact style={{ width: '100%' }}>
                    <Select
                      placeholder="操作符"
                      style={{
                        width: '35%',
                        borderRadius: '6px 0 0 6px',
                      }}
                      value={condition.operator}
                      onChange={(value) => handleConditionChange(index, 'operator', value)}
                      options={dataTypeOperatorsMap.string || []}
                      fieldNames={{ label: 'name', value: 'code' }}
                    />
                    <Input
                      placeholder="值"
                      style={{
                        width: '65%',
                        borderRadius: '0 6px 6px 0',
                      }}
                      allowClear
                      value={condition.value}
                      onChange={(e) => handleConditionChange(index, 'value', e.target.value)}
                    />
                  </Space.Compact>
                </div>
              ))}
            </div>
          </div>
        )
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInSearch: true,
      render: (text) => {
        return text || '-'
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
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
      dataIndex: 'updateTime',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => new Date(a.updateTime).getTime() - new Date(b.updateTime).getTime(),
    },
    {
      title: '操作',
      key: 'option',
      width: 250,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['nse_graph_config:view', 'B00000101'])) {
          arr.push(
            <a
              key="view"
              href={`/graph-config-service/definition/detailsView?type=view&graphServiceNo=${record.configId}`}
              target="_blank"
              rel="noreferrer">
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_graph_config:edit', 'B00000102'])) {
          arr.push(
            <LinkButton
              key="edit"
              onClick={() => {
                window.open(
                  `/graph-config-service/definition/details?type=edit&graphServiceNo=${record.configId}`
                )
              }}>
              编辑
            </LinkButton>
          )
        }
        if (isCanOption(roles, ['nse_graph_config:publish', 'B00000103'])) {
          arr.push(
            <LinkButton
              key="publish"
              onClick={() => handlePublish(record)}>
              发布
            </LinkButton>
          )
        }
        if (isCanOption(roles, ['nse_graph_config:delete', 'B00000104'])) {
          arr.push(
            <LinkButton
              key="delete"
              onClick={() => handleDelete(record)}>
              删除
            </LinkButton>
          )
        }
        if (isCanOption(roles, ['B00000074'])) {
          arr.push(
            <CommonShoping
              record={record}
              key="shopping"
              ruleCartType={'GRAPH_CONFIG'}
              reload={reload}
              ruleNo={record?.configId}
            />
          )
        }
        return arr
      },
    },
  ]

  /**
   * 删除图配置
   */
  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除',
      icon: <ExclamationCircleOutlined />,
      content: `确认删除图配置"${record.configId}"吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        const res = await deleteConfigById({ configId: record.configId })
        if (res.code === '0') {
          message.success('删除成功')
          actionRef.current?.reload()
        }else{
          message.warning(res?.message || '删除失败,请稍后重试!!!')
        }
      },
      onCancel: () => {
        message.warning('删除取消')
      },
    })
  }

  /**
   * 发布图配置
   */
  const handlePublish = (record) => {
    let comment = ''
    Modal.confirm({
      title: '发布图配置',
      icon: <ExclamationCircleOutlined />,
      width: 480,
      content: (
        <div style={{ marginTop: 16 }}>
          <div style={{ 
            marginBottom: 16, 
            fontSize: 14, 
            color: 'rgba(0, 0, 0, 0.85)',
            lineHeight: '22px'
          }}>
            确认发布图配置 <strong>{record.configId}</strong> 吗？
          </div>
          <div style={{ marginBottom: 8, fontSize: 14, color: 'rgba(0, 0, 0, 0.65)' }}>
            发布备注（选填）
          </div>
          <Input.TextArea
            placeholder="请输入发布备注信息"
            rows={4}
            maxLength={200}
            showCount
            onChange={(e) => {
              comment = e.target.value
            }}
            style={{ resize: 'none' }}
          />
        </div>
      ),
      okText: '确认发布',
      cancelText: '取消',
      onOk: async () => {
        const hide = message.loading('正在发布中,请稍后...', 0)
        try {
          const res = await publishConfig({ 
            configId: record.configId,
            comment: comment || ''
          })
          hide()
          if (res.code === '0') {
            message.success('发布成功')
            actionRef.current?.reload()
          }else{
            message.warning(res?.message || '发布失败,请稍后重试!!!')
          }
        } catch (error) {
          hide()
          message.error('发布失败,请稍后重试!!!')
        }
      },
      onCancel: () => {
        message.warning('发布取消')
      }
    })
  }

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'GRAPH_CONFIG',
        ruleNo: item,
      }
    })
    Modal.confirm({
      title: '确认批量添加到待验证清单吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchAddRelease(param)
        if (res.code === '0') {
          message.success(`批量添加到待验证清单成功${res.body}`)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
    })
  }


  /**
   * 批量删除
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchDeleteConfig({
          configIds: selectedRowKeys
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
    })
  }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }

  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  const handleOnline = useCallback(async () => {
    Modal.confirm({
      title: '确认启用吗?',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await enableConfig({
          configIds: selectedRowKeys,
          status: true,
        })
        if (res.code === '0') {
          message.success(res.message || '启用成功')
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
    })
  }, [selectedRowKeys])

  const handleOffline = useCallback(async () => {
    Modal.confirm({
      title: '确认禁用吗?',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await enableConfig({
          configIds: selectedRowKeys,
          status: false,
        })
        if (res.code === '0') {
          message.success(res.message || '禁用成功')
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
    })
  }, [selectedRowKeys])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="configId"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          console.log('params',params)
          const relParams = {
            configId: params.configId?.trim(),
            desc: params.desc?.trim(),
            page: {
              pageSize: params.pageSize || 20,
              pageNo: params.current ? params.current  : 1,
            },
           
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          console.log('relParams',relParams)
          const { body } = await getList(relParams)
       
          return {
            data: body?.rows || [],
            success: true,
            total: body?.totalResults || 0,
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '150',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
         
            return arr
          },
        }}
        manualRequest={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_graph_config:edit', 'B00000102'])) {
            arr.push(
              <Button
                key="add"
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  window.open('/graph-config-service/definition/details?type=add')
                }}>
                新增
              </Button>,
              <Button key="show" 
                disabled={selectedRowKeys.length === 0} 
                onClick={handleOnline}
                >
                启用
              </Button>,
              <Button 
                key="out" 
                disabled={selectedRowKeys.length === 0} 
                onClick={handleOffline}
                style={{ backgroundColor: '#ff4d4f', color: '#fff', borderColor: '#ff4d4f' }}
                >
                禁用
              </Button>
            )
          }
          if (isCanOption(roles, ['nse_graph_config:delete', 'B00000103'])) {
            arr.push(
              <Button 
                key="del" 
                disabled={selectedRowKeys.length === 0} 
                onClick={onDelete}
                style={{ backgroundColor: '#fff', color: '#ff4d4f', borderColor: '#ff4d4f' }}
                >
                批量删除
              </Button>
            )
          }
          // if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
          //   arr.push(
          //     <Button
          //       key="add"
          //       disabled={selectedRowKeys.length === 0}
          //       onClick={handleBatchAddRelease}>
          //       批量添加到待验证清单
          //     </Button>
          //   )
          // }
          return arr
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
