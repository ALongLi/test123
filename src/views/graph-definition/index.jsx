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
      if (res.code === '0' && res.body && Array.isArray(res.body)) {
        // res.body 是数组,例如: [{ "id": "01", "name": "test_group", "type": "GROUP", "desc": null }]
        const list = res.body
          .filter((item) => item.type !== 'GROUP')
          .map((item) => ({
            id: item.id,
            name: item.name,
            type: item.type,
            desc: item.desc
          }))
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



  const initColumns = [
    {
      title: '图配置服务编号',
      dataIndex: 'configId',
      width: 160,
      ellipsis: true,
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
      title: '介质名称',
      dataIndex: 'vertex',
      width: 200,
      ellipsis: true,
      hideInSearch: false,
      hideInTable: true,
    },
 
    {
      title: '状态',
      dataIndex: 'status',
      width: 180,
      hideInSearch: true,
      render: (_, record) => {
        const tags = []
        
        // 草稿状态：根据 status 字段判断
        if (record?.status === 'RELEASE') {
          tags.push(
            <Tag key="draft" color="green">
              草稿(启用)
            </Tag>
          )
        }
        
        // 生产状态：根据 onlineStatus 和 onlineEnable 字段判断
        if (record?.onlineStatus === 'ONLINE') {
          if (record?.onlineEnable === true) {
            tags.push(
              <Tag key="online" color="green">
                生产(启用)
              </Tag>
            )
          } else if (record?.onlineEnable === false) {
            tags.push(
              <Tag key="online" color="volcano">
                生产(禁用)
              </Tag>
            )
          }
        }
        
        return tags.length > 0 ? <div className='status-tag'>{tags}</div> : '-'
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      width: 100,
      ellipsis: true,
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 155,
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      width: 100,
      ellipsis: true,
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      width: 155,
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => new Date(a.updateTime).getTime() - new Date(b.updateTime).getTime(),
    },
    {
      title: '操作',
      key: 'option',
      width: 200,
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
        scroll={{
          x: 'max-content',
        }}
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
