import { Button, Card, Form, Space, Spin, TreeSelect, message } from 'antd'
import React, { useEffect, useState } from 'react'
import { ProForm, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useLocation } from 'react-router-dom'
import { MyHocPage } from '@/components/BasePage'
import {
  apiRegionOptions,
  apiTypeOptions,
  layout,
  mergeTagTreeData,
  normalizeTagCodesList,
  tagPathsForMerge,
} from '@/pages/api-platform/api-manage/formShared'
import {
  batchAiAnalysis,
  createApiManagement,
  getApiManagementDetail,
  getTagTreeData,
  mapTreeDataToTreeSelectNodes,
  updateApiManagement,
} from '@/services/api-platform'

function ApiManageDetails({ goto, query }) {
  const location = useLocation()
  const isViewMode =
    location.pathname.includes('detailsView') || query?.mode === 'view'

  const [form] = Form.useForm()
  const { apiId: apiIdRaw, type } = query || {}
  const apiId = apiIdRaw ? decodeURIComponent(apiIdRaw) : ''
  const isAdd = type === 'add'
  const [loading, setLoading] = useState(!isAdd)
  const [saving, setSaving] = useState(false)
  const [tagTreeData, setTagTreeData] = useState([])
  const [recommendLoading, setRecommendLoading] = useState(false)
  /** 仅查看模式：详情接口失败时为 false，用于短路渲染 */
  const [detailOk, setDetailOk] = useState(isAdd || !isViewMode)

  const loadCatalog = async () => {
    const res = await getTagTreeData()
    if (res?.code === '0' && res.body?.treeData?.length) {
      return mapTreeDataToTreeSelectNodes(res.body.treeData)
    }
    return []
  }

  const refreshDetail = async () => {
    if (!apiId) return
    setLoading(true)
    try {
      const res = await getApiManagementDetail(apiId)
      if (res?.code === '0' && res.body) {
        const tc = normalizeTagCodesList(res.body.tagCodes || [])
        const tp = tagPathsForMerge(tc, res.body.tagPaths)
        const catalog = await loadCatalog()
        setTagTreeData(mergeTagTreeData(catalog, { ...res.body, tagCodes: tc, tagPaths: tp }))
        form.setFieldsValue({
          apiId: res.body.apiId,
          appId: res.body.appId,
          serviceName: res.body.serviceName,
          operationName: res.body.operationName,
          method: res.body.method,
          bu: res.body.bu,
          apiType: String(res.body.apiType ?? '').toUpperCase() === 'REST' ? 'REST' : 'SOA',
          region: res.body.region || undefined,
          remark: res.body.remark ?? '',
          tagCodes: tc,
        })
        if (isViewMode) setDetailOk(true)
      } else if (!isAdd) {
        message.error(res?.message || '加载失败')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAdd) {
      setLoading(false)
      setDetailOk(true)
      ;(async () => {
        const catalog = await loadCatalog()
        setTagTreeData(mergeTagTreeData(catalog, {}))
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
      const res = await batchAiAnalysis({ apiIds: [id] })
      const ok = res?.code === '0' || res?.success === true
      if (!ok || res.body == null) {
        message.error(res?.message || 'AI 分析失败')
        return
      }
      let row
      if (Array.isArray(res.body)) {
        const nid = String(id ?? '').trim()
        row =
          res.body.find((r) => String(r?.apiId ?? '').trim() === nid) ||
          res.body[0]
        if (!row) {
          message.warning('未返回推荐结果')
          return
        }
      } else {
        row = res.body
      }
      if (row.error) {
        message.error(row.error)
        return
      }
      const codes = normalizeTagCodesList(row.aiTagCodes || row.tagCodes || [])
      if (!codes.length) {
        message.warning('未返回推荐标签')
        return
      }
      const pathsForMerge = tagPathsForMerge(codes, row.tagPaths)
      setTagTreeData((prev) =>
        mergeTagTreeData(prev, {
          tagCodes: codes,
          tagPaths: pathsForMerge,
        })
      )
      window.setTimeout(() => {
        form.setFieldsValue({ tagCodes: codes })
      }, 0)
      message.success('已填入推荐画像标签，请确认后保存')
    } finally {
      setRecommendLoading(false)
    }
  }

  const onFinish = async (values) => {
    if (isViewMode) return
    setSaving(true)
    try {
      const payload = {
        apiId: values.apiId,
        appId: values.appId,
        serviceName: values.serviceName,
        operationName: values.operationName || '',
        method: values.method,
        bu: values.bu || '',
        apiType: values.apiType,
        region: values.region || undefined,
        remark: values.remark ?? '',
        tagCodes: normalizeTagCodesList(values.tagCodes || []),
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

  const cardTitle = isViewMode ? 'API 详情' : isAdd ? '新建 API' : '编辑 API'

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Spin />
      </div>
    )
  }

  if (isViewMode && !detailOk) {
    return null
  }

  return (
    <div className="main-con">
      <ProForm
        form={form}
        disabled={isViewMode}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={onFinish}>
        <Card title={cardTitle} style={{ marginBottom: 16 }}>
          <ProFormText
            name="apiId"
            label="API 唯一标识"
            placeholder={isViewMode ? undefined : '请输入系统分配的唯一流水号'}
            disabled={isViewMode || !isAdd}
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
          <ProFormText
            name="method"
            label="请求方法"
            rules={[{ required: true, message: '请输入请求方法' }]}
          />
          <ProFormText name="bu" label="接口所属 BU" />
          <ProFormSelect
            name="apiType"
            label="接口类型"
            options={apiTypeOptions}
            rules={[{ required: true, message: '请选择接口类型' }]}
          />
          <ProFormSelect
            name="region"
            label="区域"
            options={apiRegionOptions}
            placeholder={isViewMode ? undefined : '请选择接口来源区域'}
            fieldProps={{ allowClear: true }}
          />
          <ProFormTextArea
            name="remark"
            label="备注"
            placeholder={isViewMode ? undefined : '请输入备注'}
            fieldProps={{ rows: 4 }}
          />
        </Card>

        <Card title="画像信息">
          <Form.Item label="API 画像标签" required>
            {isViewMode ? (
              <Form.Item
                name="tagCodes"
                noStyle
                normalize={normalizeTagCodesList}
                getValueProps={(value) => ({
                  value: Array.isArray(value) && value.length ? value[0] : undefined,
                })}
                rules={[{ required: true, message: '请选择画像标签' }]}
                getValueFromEvent={(v) => {
                  if (v == null || v === '') return []
                  return normalizeTagCodesList([v])
                }}>
                <TreeSelect
                  treeData={tagTreeData}
                  showSearch
                  treeNodeLabelProp="fullPath"
                  treeNodeFilterProp="fullPath"
                  placeholder="请选择画像标签（单选）"
                  style={{ width: '100%', maxWidth: 720 }}
                  dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                />
              </Form.Item>
            ) : (
              <Space.Compact style={{ width: '100%', maxWidth: 720 }}>
                <Form.Item
                  name="tagCodes"
                  noStyle
                  normalize={normalizeTagCodesList}
                  getValueProps={(value) => ({
                    value: Array.isArray(value) && value.length ? value[0] : undefined,
                  })}
                  rules={[{ required: true, message: '请选择画像标签' }]}
                  getValueFromEvent={(v) => {
                    if (v == null || v === '') return []
                    return normalizeTagCodesList([v])
                  }}>
                  <TreeSelect
                    treeData={tagTreeData}
                    allowClear
                    showSearch
                    treeNodeLabelProp="fullPath"
                    treeNodeFilterProp="fullPath"
                    placeholder="请选择画像标签（单选）"
                    style={{ width: 'calc(100% - 100px)' }}
                    dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                  />
                </Form.Item>
                <Button type="default" loading={recommendLoading} onClick={handleRecommend}>
                  模型推荐
                </Button>
              </Space.Compact>
            )}
          </Form.Item>
        </Card>
      </ProForm>

      <div className="details_footer" style={{ marginTop: 16 }}>
        <Space size="large">
          {!isViewMode && (
            <Button type="primary" loading={saving} onClick={() => form.submit()}>
              保存
            </Button>
          )}
          <Button
            type="default"
            onClick={() => {
              goto('/api-platform/api-manage')
            }}>
            返回列表
          </Button>
        </Space>
      </div>
    </div>
  )
}

export default MyHocPage(ApiManageDetails)
