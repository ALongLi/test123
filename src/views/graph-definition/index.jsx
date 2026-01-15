import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { deleteConfigById, enableConfig, getList,batchDeleteConfig,getVertices } from '@/services/graph-config'
import { batchAddRelease } from '@/services/feature-manage'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined, CloseOutlined } from '@ant-design/icons'
import { Button, Input, Select, Space, Tag, Tooltip, message, Modal} from 'antd'
import ProTable from '@ant-design/pro-table'
import React, { useCallback, useRef, useState, useEffect } from 'react'

export default function Index(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [verticesList, setVerticesList] = useState([]) // 介质列表
  const [customConditions, setCustomConditions] = useState([{ field: '', operator: '等于', value: '' }]) // 自定义条件列表
  const [currentConfigId, setCurrentConfigId] = useState('') // 当前输入的configId

  // 监听configId变化,获取介质列表
  useEffect(() => {
    if (currentConfigId) {
      fetchVerticesList(currentConfigId)
    } else {
      setVerticesList([])
      setCustomConditions([{ field: '', operator: '等于', value: '' }])
    }
  }, [currentConfigId])

  // 获取介质列表
  const fetchVerticesList = async (configId) => {
    try {
      const res = await getVertices({ configId })
      if (res.code === '0' && res.body && Array.isArray(res.body)) {
        // res.body 是字符串数组,例如: ["string", "aaa"]
        setVerticesList(res.body)
      } else {
        // message.error(res.message || '获取介质列表失败')
        setVerticesList([])
      }
    } catch (error) {
      console.error('获取介质列表失败:', error)
      setVerticesList([])
    }
  }

  // 添加自定义条件
  const handleAddCondition = () => {
    setCustomConditions([...customConditions, { field: '', operator: '等于', value: '' }])
  }

  // 删除自定义条件
  const handleRemoveCondition = (index) => {
    const newConditions = customConditions.filter((_, i) => i !== index)
    setCustomConditions(newConditions.length > 0 ? newConditions : [{ field: '', operator: '等于', value: '' }])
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
      const allConditions = verticesList.map(vertex => ({
        field: vertex,
        operator: '等于',
        value: ''
      }))
      setCustomConditions(allConditions)
    }
  }

  // 清空所有条件
  const handleClearAll = () => {
    setCustomConditions([{ field: '', operator: '等于', value: '' }])
  }

  const initColumns = [
    {
      title: '图配置服务编号',
      dataIndex: 'configId',
      width: 200,
      renderFormItem: () => {
        return (
          <Input
            placeholder="请输入图配置服务编号"
            onChange={(e) => {
              setCurrentConfigId(e.target.value)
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

        // 渲染自定义条件
        return (
          <div style={{ width: '100%' }}>
            <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              
              <Space>
                <a onClick={handleAddCondition}>+ 1 ...</a>
                <a onClick={handleSelectAll}>全选</a>
                <a onClick={handleClearAll}>清空</a>
                <span style={{ color: '#999' }}>{customConditions.filter(c => c.field).length}/{verticesList.length}</span>
              </Space>
            </div>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(2, 1fr)', 
              gap: '16px',
              maxHeight: '400px',
              overflowY: 'auto',
              padding: '8px'
            }}>
              {customConditions.map((condition, index) => (
                <div 
                  key={index} 
                  style={{ 
                    border: '1px solid #d9d9d9', 
                    borderRadius: '4px', 
                    padding: '12px',
                    position: 'relative',
                    backgroundColor: '#fafafa'
                  }}
                >
                  {customConditions.length > 1 && (
                    <CloseOutlined 
                      style={{ 
                        position: 'absolute', 
                        top: '8px', 
                        right: '8px', 
                        cursor: 'pointer',
                        color: '#999'
                      }} 
                      onClick={() => handleRemoveCondition(index)}
                    />
                  )}
                  <div style={{ marginBottom: 8 }}>
                    <Select
                      placeholder="请选择字段"
                      style={{ width: '100%' }}
                      value={condition.field || undefined}
                      onChange={(value) => handleConditionChange(index, 'field', value)}
                      showSearch
                      allowClear
                      filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      options={verticesList.map((vertex, idx) => ({
                        label: vertex,
                        value: vertex,
                        key: `${vertex}-${idx}`
                      }))}
                    />
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <Select
                      placeholder="请选择操作符"
                      style={{ width: '100%' }}
                      value={condition.operator}
                      onChange={(value) => handleConditionChange(index, 'operator', value)}
                      options={[
                        { label: '等于', value: '等于' },
                        { label: '不等于', value: '不等于' },
                        { label: '包含', value: '包含' },
                        { label: '不包含', value: '不包含' }
                      ]}
                    />
                  </div>
                  <div>
                    <Input
                      placeholder="请输入值"
                      value={condition.value}
                      onChange={(e) => handleConditionChange(index, 'value', e.target.value)}
                    />
                  </div>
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
              href={`/graph-config-service/definition/detailsView?graphServiceNo=${record.configId}`}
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
            </LinkButton>,
            <LinkButton
              key="copy"
              onClick={() => {
                window.open(
                  `/graph-config-service/definition/details?type=copy&graphServiceNo=${record.configId}`
                )
              }}>
              复制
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
          const relParams = {
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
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
            if (isCanOption(roles, ['nse_graph_config:edit', 'B00000102'])) {
              arr.push(
                <Button
                  icon={<PlusOutlined />}
                  key="submit"
                  type="primary"
                  onClick={() => {
                    window.open(`/graph-config-service/definition/details?type=add`)
                  }}>
                  人工录入
                </Button>
              )
            }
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
              <Button key="show" 
                disabled={selectedRowKeys.length === 0} 
                onClick={handleOnline}
                type="primary"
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
          if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
            arr.push(
              <Button
                key="add"
                disabled={selectedRowKeys.length === 0}
                onClick={handleBatchAddRelease}>
                批量添加到待验证清单
              </Button>
            )
          }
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
