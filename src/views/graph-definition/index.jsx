import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { deleteConfigById, enableConfig, getList,batchDeleteConfig } from '@/services/graph-config'
import { batchAddRelease } from '@/services/feature-manage'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, message, Modal } from 'antd'
import ProTable from '@ant-design/pro-table'
import React, { useCallback, useRef, useState } from 'react'

export default function Index(props) {
  const { goto, roles } = props
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const initColumns = [
    {
      title: '图配置服务编号',
      dataIndex: 'configId',
      width: 200,
    },
    {
      title: '图配置服务描述',
      dataIndex: 'desc',
      width: 200,
      ellipsis: true,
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
