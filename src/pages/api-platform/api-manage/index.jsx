import { SyncOutlined } from '@ant-design/icons'
import { Button, message, Tag, Typography } from 'antd'
import { debounce } from 'lodash-es'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import ProTable from '@ant-design/pro-table'
import { MyHocPage } from '@/components/BasePage'
import AuthWrapper from '@/components/AuthWrapper'
import { apiRegionOptions, extractLevelOneNameOptions } from '@/pages/api-platform/api-manage/formShared'
import {
  apiManagementPage,
  batchUpdateApiTags,
  getApiSampleUrl,
  getTagTreeData,
  searchApiIds,
} from '@/services/api-platform'

function ApiManageList({ goto }) {
  const actionRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [apiIdOptions, setApiIdOptions] = useState([])
  const [levelOneOptions, setLevelOneOptions] = useState([])
  const [batching, setBatching] = useState(false)

  const debouncedSearchApiIds = useMemo(
    () =>
      debounce((keyword) => {
        ; (async () => {
          const query = String(keyword ?? '').trim()
          if (!query) {
            setApiIdOptions([])
            return
          }
          const res = await searchApiIds({ query })
          if (res?.code === '0' && Array.isArray(res.body)) {
            setApiIdOptions(res.body.map((id) => ({ label: id, value: id })))
          } else {
            setApiIdOptions([])
          }
        })()
      }, 300),
    []
  )

  useEffect(() => {
    return () => debouncedSearchApiIds.cancel()
  }, [debouncedSearchApiIds])

  useEffect(() => {
    ; (async () => {
      const res = await getTagTreeData()
      if (res?.code === '0' && Array.isArray(res.body?.treeData)) {
        setLevelOneOptions(extractLevelOneNameOptions(res.body.treeData))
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
      message.error(res?.message || '数据抽样失败，请确认操作名称等配置是否完整')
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
          placeholder: '输入关键词搜索',
          options: apiIdOptions,
          filterOption: false,
          onSearch: debouncedSearchApiIds,
        },
      },
      {
        title: 'appid',
        dataIndex: 'appId',
        hideInTable: true,
        fieldProps: { allowClear: true },
      },
      {
        title: '接口名',
        dataIndex: 'serviceName',
        hideInTable: true,
        fieldProps: { allowClear: true },
      },
      {
        title: '一级分类',
        dataIndex: 'levelOne',
        hideInTable: true,
        valueType: 'select',
        fieldProps: {
          allowClear: true,
          showSearch: true,
          options: levelOneOptions,
        },
      },
      {
        title: '二级分类',
        dataIndex: 'levelTwo',
        hideInTable: true,
        valueType: 'text',
        fieldProps: {
          allowClear: true,
        },
      },
      {
        title: '区域',
        dataIndex: 'region',
        hideInTable: true,
        valueType: 'select',
        fieldProps: {
          allowClear: true,
          placeholder: '请选择',
          options: apiRegionOptions,
        },
      },
      {
        title: 'requestPath',
        dataIndex: 'requestPath',
        hideInTable: true,
        fieldProps: { allowClear: true },
      },
      {
        title: 'API 唯一标识',
        dataIndex: 'apiId',
        hideInSearch: true,
        width: 260,
        fixed: 'left',
        ellipsis: false,
        render: (_, record) => (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              flexWrap: 'wrap',
              maxWidth: '100%',
            }}>
            <Typography.Text copyable ellipsis={{ tooltip: record.apiId }} style={{ marginBottom: 0 }}>
              {record.apiId}
            </Typography.Text>
            {record.updating ? (
              <Tag icon={<SyncOutlined spin />} color="processing">
                正在更新
              </Tag>
            ) : null}
          </span>
        ),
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
        title: '区域',
        dataIndex: 'region',
        hideInSearch: true,
        width: 88,
        ellipsis: true,
        render: (_, record) => (record.region != null && record.region !== '' ? record.region : '-'),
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
        title: 'requestPath',
        dataIndex: 'requestPath',
        hideInSearch: true,
        width: 200,
        render: (_, record) =>
          record.requestPath ? (
            <Typography.Text ellipsis={{ tooltip: record.requestPath }}>
              {record.requestPath}
            </Typography.Text>
          ) : '-',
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
        render: (_, record) => {
          const val = record?.aiFields?.ai_description
          return val ? (
            <Typography.Text ellipsis={{ tooltip: val }}>{val}</Typography.Text>
          ) : '-'
        },
      },
      {
        title: '接口描述理由',
        dataIndex: ['aiFields', 'ai_analysis'],
        hideInSearch: true,
        width: 200,
        render: (_, record) => {
          const val = record?.aiFields?.ai_analysis
          return val ? (
            <Typography.Text ellipsis={{ tooltip: val }}>{val}</Typography.Text>
          ) : '-'
        },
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
          <AuthWrapper key="edit" auth={['B00000374']}>
            <a
              onClick={() =>
                goto(`/api-platform/api-manage/details?apiId=${encodeURIComponent(record.apiId)}`)
              }>
              编辑
            </a>
          </AuthWrapper>,
          <a key="sample" onClick={() => onSample(record)}>
            数据抽样
          </a>,
        ],
      },
    ],
    [apiIdOptions, debouncedSearchApiIds, goto, levelOneOptions]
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
          getCheckboxProps: (record) => ({
            disabled: !!record.updating,
          }),
          onChange: setSelectedRowKeys,
        }}
        tableAlertRender={false}
        request={async (params) => {
          const body = {
            apiId: params.apiId || undefined,
            appId: params.appId || undefined,
            serviceName: params.serviceName || undefined,
            levelOne: params.levelOne || undefined,
            levelTwo: params.levelTwo || undefined,
            region: params.region || undefined,
            requestPath: params.requestPath || undefined,
            pageNo: params.current || 1,
            pageSize: params.pageSize || 20,
          }
          const res = await apiManagementPage(body)
          if (res?.code === '0' && res.body) {
            const data = res.body.rows || []
            // 后端异步写库进行中时不可勾选；刷新列表后顺带移除此类已选项（仅当前分页内的行）
            setSelectedRowKeys((prev) =>
              prev.filter((id) => {
                const hit = data.find((r) => r.apiId === id)
                return !(hit && hit.updating)
              })
            )
            return {
              data,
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
          // 勿用固定 pageSize，否则分页条数切换会被每次渲染拉回 20
          defaultPageSize: 20,
          pageSizeOptions: ['10', '20', '50', '100'],
          showSizeChanger: true,
        }}
        options={{
          search: false,
          reload: true,
          setting: true,
          density: true,
        }}
        toolBarRender={() => [
          <AuthWrapper key="batch" auth={['B00000374']}>
            <Button loading={batching} onClick={onBatchUpdateTags}>
              批量更新画像标签
            </Button>
          </AuthWrapper>,
        ]}
      />
    </div>
  )
}

export default MyHocPage(ApiManageList)
