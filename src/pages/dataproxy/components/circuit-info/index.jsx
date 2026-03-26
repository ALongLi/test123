import { deleteFeatureFunction, getFuncList } from '@/services/func'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import { useRef } from 'react'

import { withNavigation } from '@/components/BasePage'
import { circuitBreakerConfigList, deleteCircuitBreakerConfig } from '@/services/dataproxy'

function CircuitInfo({ parentConfigId }) {
  const actionRef = useRef()
  const formRef = useRef()

  const initColumns = [
    {
      title: '熔断规则名称',
      dataIndex: 'name',
    },
    {
      title: '熔断规则描述',
      dataIndex: 'desc',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '创建人',
      dataIndex: 'createdByUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新人',
      dataIndex: 'updatedByUserName',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      hideInSearch: true,
      render: (_, record) => [
        <a
          id="btnDetail"
          key="view"
          href={`/dataproxy/access/test/circuit-config?parentConfigId=${parentConfigId}&type=view&configId=${record.configId}`}
          target="_blank"
          rel="noreferrer">
          查看
        </a>,
        <a
          id="btnEdit"
          key="edit"
          href={`/dataproxy/access/test/circuit-config?parentConfigId=${parentConfigId}&type=edit&configId=${record.configId}`}
          target="_blank"
          rel="noreferrer">
          编辑
        </a>,
        <a
          id="btnDelete"
          key="delete"
          onClick={() => {
            Modal.confirm({
              title: '确认删除吗？',
              icon: <ExclamationCircleOutlined />,
              content: '',
              okText: '确认',
              cancelText: '取消',
              onOk: async () => {
                let res = await deleteCircuitBreakerConfig(record.configId)
                if (res.code === '0') {
                  message.success(res.message || '删除成功')
                  actionRef.current?.reload()
                } else {
                  message.warning(res?.message || '删除失败')
                }
              },
            })
          }}>
          删除
        </a>,
      ],
    },
  ]

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey={'configId'}
        actionRef={actionRef}
        formRef={formRef}
        columns={initColumns}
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
          const { body } = await circuitBreakerConfigList(parentConfigId, relParams)
          // setUrlState(params)
          debugger
          return {
            data: body?.rows || [],
            success: true,
            total: body?.totalResults || 0,
          }
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={false}
        manualRequest={false}
        scroll={{
          x: 1200,
        }}
        tableAlertRender={false}
        toolBarRender={() => [
          <Button
            id="btnBatchOnline"
            type="primary"
            key="show"
            onClick={() => {
              window.open(
                `/dataproxy/access/test/circuit-config?parentConfigId=${parentConfigId}&type=add`
              )
            }}>
            新增配置
          </Button>,
        ]}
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

export default withNavigation(CircuitInfo)
