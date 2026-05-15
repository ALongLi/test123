import { Button, Card, Form, Select, Space, Spin, message } from 'antd'
import React, { useEffect, useState } from 'react'
import { ProForm, ProFormSelect, ProFormText } from '@ant-design/pro-form'
import { MyHocPage } from '@/components/BasePage'
import {
  batchUpdateApiTags,
  createApiManagement,
  flattenPortraitTagOptions,
  getApiManagementDetail,
  getPortraitTagCatalog,
  updateApiManagement,
} from '@/services/api-platform'

const apiTypeOptions = [
  { label: 'SOA', value: 'SOA' },
  { label: 'REST', value: 'REST' },
]

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 14 },
}

function mergeTagOptions(catalogOpts, detail) {
  const map = new Map()
  catalogOpts.forEach((o) => map.set(o.value, o))
  const codes = detail?.tagCodes || []
  const paths = detail?.tagPaths || []
  codes.forEach((code, i) => {
    const key = String(code)
    if (!map.has(key)) {
      map.set(key, {
        value: key,
        label: paths[i] || key,
      })
    }
  })
  return [...map.values()]
}

function ApiManageDetails({ goto, query }) {
  const [form] = Form.useForm()
  const { apiId: apiIdRaw, type } = query || {}
  const apiId = apiIdRaw ? decodeURIComponent(apiIdRaw) : ''
  const isAdd = type === 'add'
  const [loading, setLoading] = useState(!isAdd)
  const [saving, setSaving] = useState(false)
  const [tagOptions, setTagOptions] = useState([])
  const [recommendLoading, setRecommendLoading] = useState(false)

  const loadCatalog = async () => {
    const res = await getPortraitTagCatalog()
    if (res?.code === '0' && res.body != null) {
      return flattenPortraitTagOptions(res.body)
    }
    return []
  }

  const refreshDetail = async () => {
    if (!apiId) return
    setLoading(true)
    const res = await getApiManagementDetail(apiId)
    setLoading(false)
    if (res?.code === '0' && res.body) {
      form.setFieldsValue({
        apiId: res.body.apiId,
        appId: res.body.appId,
        serviceCode: res.body.serviceCode,
        serviceName: res.body.serviceName,
        operationName: res.body.operationName,
        method: res.body.method,
        bu: res.body.bu,
        apiType: res.body.apiType,
        tagCodes: res.body.tagCodes || [],
      })
      const catalog = await loadCatalog()
      setTagOptions(mergeTagOptions(catalog, res.body))
    } else if (!isAdd) {
      message.error(res?.message || '加载失败')
    }
  }

  useEffect(() => {
    if (isAdd) {
      setLoading(false)
      ;(async () => {
        const catalog = await loadCatalog()
        setTagOptions(mergeTagOptions(catalog, {}))
      })()
      return
    }
    if (!apiId) {
      message.error('缺少 API 唯一标识')
      goto('/api-platform/api-manage')
      return
    }
    refreshDetail()
  }, [])

  const handleRecommend = async () => {
    const id = form.getFieldValue('apiId')
    if (!id) {
      message.warning('请先填写 API 唯一标识')
      return
    }
    setRecommendLoading(true)
    try {
      const res = await batchUpdateApiTags({ apiIds: [id] })
      if (res?.code === '0') {
        message.success(typeof res.body === 'string' ? res.body : '已开始模型推荐打标，请稍后刷新')
        setTimeout(() => {
          if (!isAdd) {
            refreshDetail()
          }
        }, 1500)
      }
    } finally {
      setRecommendLoading(false)
    }
  }

  const onFinish = async (values) => {
    setSaving(true)
    try {
      const payload = {
        apiId: values.apiId,
        appId: values.appId,
        serviceCode: values.serviceCode || '',
        serviceName: values.serviceName,
        operationName: values.operationName || '',
        method: values.method,
        bu: values.bu || '',
        apiType: values.apiType,
        tagCodes: values.tagCodes || [],
      }
      const res = isAdd
        ? await createApiManagement(payload)
        : await updateApiManagement(payload)
      if (res?.code === '0') {
        message.success('保存成功')
        goto('/api-platform/api-manage')
      }
    } finally {
      setSaving(false)
    }
  }

  const title = isAdd ? '新建 API' : '编辑 API'

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Spin />
      </div>
    )
  }

  return (
    <div className="main-con">
      <ProForm
        form={form}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={onFinish}>
        <Card title={title} style={{ marginBottom: 16 }}>
          <ProFormText
            name="apiId"
            label="API 唯一标识"
            placeholder="请输入系统分配的唯一流水号"
            disabled={!isAdd}
            rules={[{ required: true, message: '请输入 API 唯一标识' }]}
          />
          <ProFormText
            name="appId"
            label="appid"
            rules={[{ required: true, message: '请输入 appid' }]}
          />
          <ProFormText
            name="serviceName"
            label="接口名"
            rules={[{ required: true, message: '请输入接口名' }]}
          />
          <ProFormText name="operationName" label="操作名称" />
          <ProFormText name="method" label="请求方法" rules={[{ required: true, message: '请输入请求方法' }]} />
          <ProFormText name="bu" label="接口所属 BU" />
          <ProFormSelect
            name="apiType"
            label="接口类型"
            options={apiTypeOptions}
            rules={[{ required: true, message: '请选择接口类型' }]}
          />
          <ProFormText
            name="serviceCode"
            label="SOA 服务编码"
            tooltip="非必填，数据抽样等服务依赖 serviceCode / operationName"
          />
        </Card>

        <Card title="画像信息">
          <Form.Item
            label="API 画像标签"
            name="tagCodes"
            rules={[{ required: true, message: '请选择画像标签' }]}>
            <Space.Compact style={{ width: '100%', maxWidth: 720 }}>
              <Select
                mode="multiple"
                allowClear
                showSearch
                optionFilterProp="label"
                style={{ width: 'calc(100% - 100px)' }}
                placeholder="请选择画像标签"
                options={tagOptions}
              />
              <Button type="default" loading={recommendLoading} onClick={handleRecommend}>
                模型推荐
              </Button>
            </Space.Compact>
          </Form.Item>
        </Card>

        <div className="details_footer" style={{ marginTop: 16 }}>
          <Space size="large">
            <Button type="primary" htmlType="submit" loading={saving}>
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/api-platform/api-manage')
              }}>
              取消
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default MyHocPage(ApiManageDetails)
