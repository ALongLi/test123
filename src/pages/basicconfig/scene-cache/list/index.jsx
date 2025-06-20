/*
 * @Author: Zhenwang Yang
 * @Date: 2022-09-27
 * @LastEditTime: 2022-10-08
 * @LastEditors:Zhenwang Yang
 * @Description: 数据分发策略
 */
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Space, Table, Tag } from 'antd'
import { useRef, useState } from 'react'
// import useUrlState from '@ahooksjs/use-url-state'
import { deleteById } from '@/services/distributionPolicy'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import AuthWrapper from '@/components/AuthWrapper/index'
import { getPageList, handleEnable, deleteBySceneCode } from '@/services/sceneCache'
import { getNewEnumMap, isTeant } from '@/utils'
// const open_status = []
// const close_status = []
const TableList = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  // CP列表--读取
  const eventPointReadSelect = useSelector(({ common }) => {
    return common?.eventPointRead
  })
  const eventPointReadEnum = getNewEnumMap(eventPointReadSelect?.readList)
  const initColumns = [
    {
      title: '场景英文名',
      // width: 250,
      dataIndex: 'sceneCode',
      // fieldProps: {
      //   showSearch: true,
      //   allowClear: true,
      // },
      // valueEnum: eventPointReadEnum,
    },

    {
      title: '缓存键',
      dataIndex: 'cacheKeys',
      hideInSearch: true,
      render: (sites) => {
        return sites.join(',')
      },
    },
    {
      title: '启用状态',
      dataIndex: 'enabled',
      render: (_, record) => {
        return record?.enabled ? <Tag color={'green'}>启用</Tag> : <Tag color={'magenta'}>禁用</Tag>
      },
      hideInSearch: true,
    },
    {
      title: '缓存周期',
      dataIndex: 'ttl',
      render: (_, record) => {
        return `${record?.ttl}秒`
      },
      hideInSearch: true,
    },
    {
      title: '最后修改人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '最后修改时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper auth={['B00000294']} key="edit">
          <a
            onClick={() => {
              onEdit(record)
            }}>
            编辑
          </a>
        </AuthWrapper>,
        <AuthWrapper auth={['B00000294']} key="del">
          <a
            key="look"
            onClick={() => {
              onDelete(record)
            }}>
            删除
          </a>
        </AuthWrapper>,
      ],
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  /**
   * 删除
   */
  const onDelete = async (record) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await deleteBySceneCode(record?.sceneCode)
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  /**
   * 编辑
   */
  const onEdit = async (record) => {
    window.open(`/basicconfig/scene/cache/detail?sceneCode=${record?.sceneCode}&id=${record?.id}`)
  }
  // 批量启用/禁用
  const handleBatchCheck = async (enable) => {
    let res = await handleEnable({
      comment: '',
      enable,
      nos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success('操作成功')
      setSelectedRowKeys([])
      actionRef.current?.reload?.()
    }
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="sceneCode"
        columns={initColumns}
        actionRef={actionRef}
        formRef={formRef}
        rowSelection={{
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
          selectedRowKeys,
          onChange: setSelectedRowKeys,
          defaultSelectedRowKeys: [],
        }}
        tableAlertRender={({ selectedRowKeys, selectedRows, onCleanSelected, ...rest }) => {
          const open_num = selectedRows?.reduce((pre, item) => (item?.enabled ? pre + 1 : pre), 0)
          const close_num = selectedRows?.reduce((pre, item) => (!item?.enabled ? pre + 1 : pre), 0)
          return (
            <div style={{ display: 'flex' }}>
              <Space size={24} style={{ flex: 1 }}>
                <span>已选 {selectedRowKeys.length} 项</span>
                <span>{`已启用数量: ${open_num} 个`}</span>
                <span>{`未启用数量: ${close_num} 个`}</span>
              </Space>
              <Space size={24}>
                <a style={{ marginInlineStart: 8 }} onClick={onCleanSelected}>
                  取消选择
                </a>
                <AuthWrapper auth={['B00000294']} key="del">
                  <a
                    style={{ marginInlineStart: 8 }}
                    disabled={close_num === 0}
                    onClick={async () => {
                      let arr = []
                      selectedRows.forEach((item) => {
                        if (!item?.enabled) {
                          arr.push(item.id)
                        }
                      })
                      setSelectedRowKeys(arr)
                      await handleBatchCheck(true)
                    }}>
                    批量启用
                  </a>
                  <a
                    style={{ marginInlineStart: 8 }}
                    disabled={open_num === 0}
                    onClick={async () => {
                      let arr = []
                      selectedRows.forEach((item) => {
                        if (item?.enabled) {
                          arr.push(item.id)
                        }
                      })
                      setSelectedRowKeys(arr)
                      await handleBatchCheck(false)
                    }}>
                    批量禁用
                  </a>
                </AuthWrapper>
              </Space>
            </div>
          )
        }}
        tableAlertOptionRender={false}
        request={async (params) => {
          const relParams = {
            ...params,
            epNos: params?.epNos ? [params.epNos] : [],
            pageNo: params.current,
            current: undefined,
          }
          const { body } = await getPageList(relParams)
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 80,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            isTeant ? null : (
              <AuthWrapper auth={['B00000004']} key="add">
                <Button
                  key="add"
                  type="primary"
                  onClick={() => {
                    window.open(`/basicconfig/scene/cache/detail`)
                  }}>
                  新建场景缓存
                </Button>
              </AuthWrapper>
            ),
          ],
        }}
        // scroll={{ x: 1500 }}
        manualRequest={false}
        // toolBarRender={false}
        tableAlertRender={false}
        toolBarRender={(action, { selectedRowKeys }) => [
          <AuthWrapper auth={['B00000294']} key="enable">
            <Button
              key="del"
              // type="primary"
              // danger
              disabled={selectedRowKeys.length === 0}
              onClick={async () => {
                await handleBatchCheck(true)
              }}>
              批量启用
            </Button>
          </AuthWrapper>,
          <AuthWrapper auth={['B00000294']} key="disable">
            <Button
              key="del"
              // type="primary"
              // danger
              disabled={selectedRowKeys.length === 0}
              onClick={async () => {
                await handleBatchCheck(false)
              }}>
              批量禁用
            </Button>
          </AuthWrapper>,
        ]}
      />
    </>
  )
}

export default TableList
