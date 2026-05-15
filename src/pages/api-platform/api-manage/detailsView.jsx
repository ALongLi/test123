import { Button, Card, Space, Spin, message } from 'antd'
import React, { useEffect, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { MyHocPage } from '@/components/BasePage'
import { getApiManagementDetail } from '@/services/api-platform'

function ApiManageDetailsView({ goto, query }) {
  const { apiId: apiIdRaw } = query || {}
  const apiId = apiIdRaw ? decodeURIComponent(apiIdRaw) : ''
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!apiId) {
      message.error('缺少 API 唯一标识')
      goto('/api-platform/api-manage')
      return
    }
    ;(async () => {
      setLoading(true)
      const res = await getApiManagementDetail(apiId)
      setLoading(false)
      if (res?.code === '0' && res.body) {
        setData(res.body)
      } else {
        message.error(res?.message || '加载失败')
      }
    })()
  }, [apiId, goto])

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Spin />
      </div>
    )
  }

  if (!data) {
    return null
  }

  return (
    <div className="main-con">
      <Card title="API 详情">
        <ProDescriptions column={2} bordered size="small">
          <ProDescriptions.Item label="API 唯一标识">{data.apiId}</ProDescriptions.Item>
          <ProDescriptions.Item label="appid">{data.appId}</ProDescriptions.Item>
          <ProDescriptions.Item label="SOA 服务编码">{data.serviceCode || '-'}</ProDescriptions.Item>
          <ProDescriptions.Item label="接口名">{data.serviceName}</ProDescriptions.Item>
          <ProDescriptions.Item label="操作名称">{data.operationName || '-'}</ProDescriptions.Item>
          <ProDescriptions.Item label="请求方法">{data.method}</ProDescriptions.Item>
          <ProDescriptions.Item label="接口所属 BU">{data.bu || '-'}</ProDescriptions.Item>
          <ProDescriptions.Item label="接口类型">{data.apiType}</ProDescriptions.Item>
          <ProDescriptions.Item label="API 画像标签" span={2}>
            {(data.tagPaths || []).join('、') || '-'}
          </ProDescriptions.Item>
          <ProDescriptions.Item label="接口描述" span={2}>
            {data.aiFields?.ai_description ?? '-'}
          </ProDescriptions.Item>
          <ProDescriptions.Item label="接口描述理由" span={2}>
            {data.aiFields?.ai_analysis ?? '-'}
          </ProDescriptions.Item>
        </ProDescriptions>

        <div className="details_footer" style={{ marginTop: 24 }}>
          <Space size="large">
            <Button
              type="primary"
              onClick={() =>
                goto(`/api-platform/api-manage/details?apiId=${encodeURIComponent(data.apiId)}`)
              }>
              编辑
            </Button>
            <Button
              onClick={() => {
                goto('/api-platform/api-manage')
              }}>
              返回列表
            </Button>
          </Space>
        </div>
      </Card>
    </div>
  )
}

export default MyHocPage(ApiManageDetailsView)
