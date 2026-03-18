import ProTable from '@ant-design/pro-table'
import { Button, Popconfirm, Space, Tag, message, Modal, Input } from 'antd'
import React, { useRef, useState, useEffect } from 'react'
import AuthWrapper from '@/components/AuthWrapper'
import { PlusOutlined } from '@ant-design/icons'
import { getDataSourceList,enableOrDisableDataSource } from '@/services/profile/data-source-manage'
import { useSelector } from 'react-redux'
import { isCanOption } from '@/utils/member'
import CommonStatus from '@/components/CommonStatus'



export default function Index({ goto, roles }) {
  const actionRef = useRef()
  const formRef = useRef()
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })

  const [dataSource, setDataSource] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectedRows, setSelectedRows] = useState([])
  const [batchLoading, setBatchLoading] = useState(false)

  // 获取数据源列表
  const fetchDataSourceList = async (params = {}) => {
    setLoading(true)
    try {
      const { data } = await getDataSourceList(params)
      setDataSource(data || [])
      setTotal(data?.length || 0)
    } catch (error) {
      message.error('获取数据失败')
      setDataSource([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  // 初始加载数据
  useEffect(() => {
    fetchDataSourceList()
  }, [])

  // 批量启用/禁用
  const handleBatchEnableOrDisable = (enable) => {
    if (selectedRows.length === 0) {
      message.warning('请先选择数据源')
      return
    }
    let comment = ''
    Modal.confirm({
      title: enable ? '批量启用' : '批量禁用',
      content: (
        <div>
          <p>确认{enable ? '启用' : '禁用'}已选中的 <b>{selectedRows.length}</b> 个数据源？</p>
          <Input.TextArea
            placeholder="请输入备注（选填）"
            rows={3}
            onChange={(e) => { comment = e.target.value }}
          />
        </div>
      ),
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        setBatchLoading(true)
        try {
          await enableOrDisableDataSource({
            names: selectedRows.map((row) => row.sourceName),
            enable,
            comment,
          })
          message.success(`批量${enable ? '启用' : '禁用'}成功`)
          setSelectedRowKeys([])
          setSelectedRows([])
          fetchDataSourceList()
        } catch {
          message.error(`批量${enable ? '启用' : '禁用'}失败`)
        } finally {
          setBatchLoading(false)
        }
      },
    })
  }


  const initColumns = [
    {
      title: '数据源名称',
      dataIndex: 'sourceName',
    },
    {
      title: '数据源描述',
      dataIndex: 'desc',
      // hideInTable: true,
    },
    {
      title: '数据源来源',
      dataIndex: 'sourceFrom',
      hideInSearch: true
    },
    {
      title: '站点',
      dataIndex: 'platform',
      valueType: 'select',
      valueEnum: webSite.map,
      render: (text, record) => {
        return record?.platform?.map((item, index) => {
          return <Tag key={index} color={item === 'CTRIP' ? 'green' : 'cyan'} style={{ marginBottom: '5px' }}>{webSite.map[item] || item}</Tag>
        })
      }
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      hideInSearch: true,
      render: (_, record) => {
        return (
        <Tag color={record.enabled ? 'green' : 'volcano'}>
          {record.enabled ? '启用' : '禁用'}
        </Tag>
        )
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      width: 100,
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper key="view" auth={['B00000360']}>
          <a
            onClick={() => {
              window.open(`/profile/dataSource/details?type=view&name=${record.sourceName}`)
            }}>
            查看
          </a>
        </AuthWrapper>,
        <AuthWrapper key="edit" auth={['B00000361']}>
          <a
            onClick={() => {
              window.open(`/profile/dataSource/details?type=edit&name=${record.sourceName}`)
            }}>
            编辑
          </a>
        </AuthWrapper>,
      ],
    }

  ]

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="sourceName"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        dataSource={dataSource}
        loading={loading}
        pagination={{
          pageSize: 50,
          total: total,
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="add" auth={['B00000361']}>
              <Button icon={<PlusOutlined />} key="create" type="primary" onClick={() => { window.open('/profile/dataSource/details') }}>
                新建
              </Button>
            </AuthWrapper>,
          ],
        }}
        toolBarRender={() => [
          <AuthWrapper key="batchEnable" auth={['B00000361']}>
            <Button
              key="batchEnable"
              type="default"
              loading={batchLoading}
              disabled={selectedRowKeys.length === 0}
              onClick={() => handleBatchEnableOrDisable(true)}
            >
              批量启用
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="batchDisable" auth={['B00000361']}>
            <Button
              key="batchDisable"
              type="default"
              danger
              loading={batchLoading}
              disabled={selectedRowKeys.length === 0}
              onClick={() => handleBatchEnableOrDisable(false)}
            >
              批量禁用
            </Button>
          </AuthWrapper>,
        ]}
        onChange={(pagination, filters, sorter) => {
          // 处理排序
          if (sorter && sorter.field) {
            const sortedData = [...dataSource].sort((a, b) => {
              const aValue = a[sorter.field]
              const bValue = b[sorter.field]

              if (sorter.order === 'ascend') {
                return aValue > bValue ? 1 : -1
              } else if (sorter.order === 'descend') {
                return aValue < bValue ? 1 : -1
              }
              return 0
            })
            setDataSource(sortedData)
          }
        }}
        onSubmit={(params) => {
          // 点击查询按钮时触发
          fetchDataSourceList(params)
        }}
        onReset={() => {
          // 点击重置按钮时触发
          fetchDataSourceList()
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys, rows) => {
            setSelectedRowKeys(keys)
            setSelectedRows(rows)
          },
        }}
        manualRequest={true}
        tableAlertRender={false}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }} />
    </>
  )
}