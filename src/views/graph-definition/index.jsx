import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { deleteConfigById, enableConfig, getList,batchDeleteConfig,publishConfig } from '@/services/graph-config'

import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { Button, Input, Select, Space, Tag, Tooltip, message, Modal} from 'antd'
import ProTable from '@ant-design/pro-table'
import React, { useCallback, useRef, useState, useEffect } from 'react'

export default function Index(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()
  const globalData = useRef([])

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [currentConfigId, setCurrentConfigId] = useState('') // 当前输入的configId
  const [dataSource, setDataSource] = useState([])
  const [searchValue, setSearchValue] = useState('')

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
      title: '空间名称',
      dataIndex: 'spaceName',
      width: 200,
      ellipsis: true,
      hideInSearch: true,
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
      dataIndex: 'vertices',
    
      ellipsis: true,
      hideInSearch: true,
      render: (_, record) => {
        const vertices = record?.vertices || []
        if (!vertices || !Array.isArray(vertices) || vertices.length === 0) {
          return '-'
        }
        return vertices.join('，')
      },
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
        // if (isCanOption(roles, ['nse_graph_config:edit', 'B00000102'])) {
        //   arr.push(
        //     <LinkButton
        //       key="edit"
        //       onClick={() => {
        //         window.open(
        //           `/graph-config-service/definition/details?type=edit&graphServiceNo=${record.configId}`
        //         )
        //       }}>
        //       编辑
        //     </LinkButton>
        //   )
        // }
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
            style={{ resize: 'none',marginBottom: 20 }}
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
        } else {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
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
          "isEnable": true,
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
          "isEnable": false,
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
          message.warning(res?.message || '禁用失败,请稍后重试!!!')
        }
      },
    })
  }, [selectedRowKeys])

  const handleSearch = (value) => {
    setSearchValue(value)
    if (!value) {
      setDataSource(globalData.current)
    } else {
      let filteredData = globalData.current.filter((item) => {
        let isCheck = false
        for (let key in item) {
          if (key === 'vertices' && Array.isArray(item[key])) {
            if (item[key].join('，').indexOf(value) > -1) {
              isCheck = true
            }
          } else if (String(item[key]).indexOf(value) > -1) {
            isCheck = true
          }
        }
        return isCheck
      })
      setDataSource(filteredData)
    }
  }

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
          
          const rows = body?.rows || []
          globalData.current = rows
          setDataSource(rows)
       
          return {
            data: rows,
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
          
          arr.push(
            <Input.Search
              key="search"
              placeholder="请输入"
              allowClear
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onSearch={handleSearch}
              style={{ width: 200 }}
            />
          )
         
          return arr
        }}
        options={{
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
          search: false,
        }}
        dataSource={dataSource}></ProTable>
    </>
  )
}
