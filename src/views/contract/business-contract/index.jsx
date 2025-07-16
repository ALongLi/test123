import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import ProForm, { ModalForm, ProFormSelect } from '@ant-design/pro-form'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Alert, Button, message, Modal, Select, TreeSelect } from 'antd'
const { confirm } = Modal;
import { queryList, offline, online } from '@/services/business-contract'
import { isCanOption } from '@/utils/member'
// import BloodLine from '../Modal/BloodLine'
import { connect, useSelector } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import './index.scss'
import './index.ctc.css'
import AuthWrapper from '@/components/AuthWrapper'

function TableList(props) {
  const { goto, roles, treeData } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointRead = useSelector(({ common }) => common?.eventPointRead)
  const [scenes, setScenes] = useState({})

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const initColumns = [
    {
      title: 'CP名称',
      dataIndex: 'epNos',
      width: 200,
      valueEnum: eventPointRead.selectMap,
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: true,
          mode: 'multiple',
          // 多选传数组 限制只能选一个
          onSelect: (value, option) => {
            formRef.current.setFieldValue('epNos', [value])
          },
        }
      },
      hideInTable: true,
    },
    {
      title: 'CP名称',
      dataIndex: 'epNo',
      width: 200,
      valueEnum: eventPointRead.selectMap,
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 150,
      valueEnum: {
        DRAFT: '草稿',
        OFFLINE: '已下线',
        ONLINE: '已上线',
      },
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '描述',
      dataIndex: 'desc',
      hideInSearch: true,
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
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['B00000270'])) {
          arr = [
            <a
              key="view"
              href={`/business-contract/detailsView?epNo=${record.epNo}&type=view`}
              target="_blank"
              rel="noreferrer"
              id="btnFeatureDetail">
              查看
            </a>,
            <AuthWrapper auth={['B00000271']} key="edit">
              <a
                key="edit"
                href={`/business-contract/details?epNo=${record.epNo}&type=edit`}
                target="_blank"
                rel="noreferrer"
                id="btnFeatureDetail">
                编辑
              </a>
              <a
                key="copy"
                href={`/business-contract/details?epNo=${record.epNo}&type=copy`}
                target="_blank"
                rel="noreferrer"
                id="btnFeatureDetail"
                style={{ marginLeft: '16px' }}
              >
                复制
              </a>
            </AuthWrapper>,

          ]
        }

        return arr
      },
    },
  ]

  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = (type) => {
    confirm({
      title: type == 'online' ? '确认上线吗?' : '确认下线吗？',
      icon: <ExclamationCircleOutlined />,
      onOk: async () => {
        let res = {}
        if (type == 'online') {
          res = await online({ epNos: selectedRowKeys })
        } else {
          res = await offline({ epNos: selectedRowKeys })
        }
        if (res.code === '0') {
          message.success(res.message || '操作成功')
          setSelectedRowKeys([])
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        }
      },
      onCancel() {
        console.log('Cancel')
      },
    })
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="epNo"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          delete relParams.current
          // setUrlState(params)
          const result = await queryList(relParams)
          return {
            data: result.body?.data || [],
            total: result.body?.totalCount,
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="create"
              type="primary"
              id="btnFeatureAdd"
              disabled={!isCanOption(roles, ['B00000271'])}
              onClick={() => {
                window.open(`/business-contract/details?type=add`)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['B00000271'])) {
            arr.push(
              ...[
                <Button
                  key="show"
                  id="btnBatchOnline"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => {
                    handleBatchONOFF('online')
                  }}>
                  批量申请上线
                </Button>,
                <Button
                  key="out"
                  id="btnBatchOffline"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => {
                    handleBatchONOFF('offline')
                  }}>
                  批量申请下线
                </Button>,
              ]
            )
          }
          return arr
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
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

export default TableList
