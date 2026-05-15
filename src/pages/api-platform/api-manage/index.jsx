import { Button, message } from 'antd'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import ProTable from '@ant-design/pro-table'
import { MyHocPage } from '@/components/BasePage'
import {
  apiManagementPage,
  batchUpdateApiTags,
  getApiIdList,
  getApiSampleUrl,
} from '@/services/api-platform'

function ApiManageList({ goto }) {
  const actionRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [apiIdOptions, setApiIdOptions] = useState([])
  const [batching, setBatching] = useState(false)

  useEffect(() => {
    ;(async () => {
      const res = await getApiIdList()
      if (res?.code === '0' && Array.isArray(res.body)) {
        setApiIdOptions(
          res.body.map((id) => ({
            label: id,
            value: id,
          }))
        )
      }
    })()
  }, [])

  const onBatchUpdateTags = async () => {
    if (!selectedRowKeys?.length) {
      message.warning('请先勾选需要更新画像标签的 API')
      return
    }
    setBatching(true)
    try {
      const res = await batchUpdateApiTags({ apiIds: selectedRowKeys })
      if (res?.code === '0') {
        message.success(typeof res.body === 'string' ? res.body : '操作成功')
        actionRef.current?.reload()
      }
    } finally {
      setBatching(false)
    }
  }

  const onSample = async (record) => {
    const res = await getApiSampleUrl(record.apiId)
    if (res?.code === '0' && res.body) {
      window.open(res.body, '_blank', 'noopener,noreferrer')
    } else {
      message.error(res?.message || '数据抽样失败，请确认 SOA 服务编码与操作名称是否已配置')
    }
  }

  const columns = useMemo(
    () => [
      {
        title: 'API 唯一标识',
        dataIndex: 'apiId',
        hideInTable: true,
        valueType: 'select',
        fieldProps: {
          showSearch: true,
          allowClear: true,
          placeholder: '请选择',
          options: apiIdOptions,
        },
      },
      {
        title: 'appid',
        dataIndex: 'appId',
        hideInTable: true,
        fieldProps: { allowClear: true, placeholder: '精确匹配' },
      },
      {
        title: '接口名',
        dataIndex: 'serviceName',
        hideInTable: true,
        fieldProps: { allowClear: true, placeholder: 'service_name 模糊匹配' },
      },
      {
        title: 'API 唯一标识',
        dataIndex: 'apiId',
        hideInSearch: true,
        width: 240,
        copyable: true,
        ellipsis: true,
        fixed: 'left',
      },
      {
        title: 'appid',
        dataIndex: 'appId',
        hideInSearch: true,
        width: 120,
        ellipsis: true,
      },
      {
        title: '接口名',
        dataIndex: 'serviceName',
        hideInSearch: true,
        width: 160,
        ellipsis: true,
      },
      {
        title: '操作名称',
        dataIndex: 'operationName',
        hideInSearch: true,
        width: 140,
        ellipsis: true,
      },
      {
        title: '请求方法',
        dataIndex: 'method',
        hideInSearch: true,
        width: 100,
      },
      {
        title: '接口所属 BU',
        dataIndex: 'bu',
        hideInSearch: true,
        width: 120,
        ellipsis: true,
      },
      {
        title: '接口类型',
        dataIndex: 'apiType',
        hideInSearch: true,
        width: 100,
      },
      {
        title: 'API 画像标签',
        dataIndex: 'tagPaths',
        hideInSearch: true,
        width: 260,
        ellipsis: true,
        render: (_, record) => (record.tagPaths || []).join('、') || '-',
      },
      {
        title: '接口描述',
        dataIndex: ['aiFields', 'ai_description'],
        hideInSearch: true,
        width: 200,
        ellipsis: true,
        render: (_, record) => record?.aiFields?.ai_description ?? '-',
      },
      {
        title: '接口描述理由',
        dataIndex: ['aiFields', 'ai_analysis'],
        hideInSearch: true,
        width: 200,
        ellipsis: true,
        render: (_, record) => record?.aiFields?.ai_analysis ?? '-',
      },
      {
        title: '操作',
        valueType: 'option',
        hideInSearch: true,
        width: 200,
        fixed: 'right',
        render: (_, record) => [
          <a
            key="view"
            onClick={() =>
              goto(`/api-platform/api-manage/detailsView?apiId=${encodeURIComponent(record.apiId)}`)
            }>
            查看
          </a>,
          <a
            key="edit"
            onClick={() =>
              goto(`/api-platform/api-manage/details?apiId=${encodeURIComponent(record.apiId)}`)
            }>
            编辑
          </a>,
          <a key="sample" onClick={() => onSample(record)}>
            数据抽样
          </a>,
        ],
      },
    ],
    [apiIdOptions, goto]
  )

  return (
    <div className="main-con">
      <ProTable
        headerTitle="API 管理"
        rowKey="apiId"
        actionRef={actionRef}
        columns={columns}
        scroll={{ x: 1800 }}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        tableAlertRender={false}
        request={async (params) => {
          const body = {
            apiId: params.apiId || undefined,
            appId: params.appId || undefined,
            serviceName: params.serviceName || undefined,
            pageNo: params.current || 1,
            pageSize: params.pageSize || 20,
          }
          const res = await apiManagementPage(body)
          if (res?.code === '0' && res.body) {
            return {
              data: res.body.rows || [],
              success: true,
              total: res.body.totalResults ?? 0,
            }
          }
          return { data: [], success: false, total: 0 }
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          collapseRender: false,
        }}
        pagination={{
          pageSize: 20,
          showSizeChanger: true,
        }}
        options={{
          search: false,
          reload: true,
          setting: true,
          density: true,
        }}
        toolBarRender={() => [
          <Button key="batch" loading={batching} onClick={onBatchUpdateTags}>
            批量更新标签
          </Button>,
          <Button key="add" type="primary" onClick={() => goto('/api-platform/api-manage/details?type=add')}>
            新建
          </Button>,
        ]}
      />
    </div>
  )
}

export default MyHocPage(ApiManageList)
