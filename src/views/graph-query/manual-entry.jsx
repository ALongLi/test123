import React, { useEffect, useState } from 'react'
import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import ProForm, { ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { getList, getVertices } from '@/services/graph-config'
import { importData } from '@/services/graph-data'

const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 12,
  },
}

function ManualEntry({ goto }) {
  const [form] = Form.useForm()
  const [configOptions, setConfigOptions] = useState([])
  const [verticesList, setVerticesList] = useState([])
  const [currentConfigId, setCurrentConfigId] = useState('')

  useEffect(() => {
    const fetchConfigOptions = async () => {
      try {
        const res = await getList({ pageNo: 1, pageSize: 5000 })
        const rows = res?.body?.rows || []
        setConfigOptions(rows)
      } catch (error) {
        console.error('获取图配置服务编号失败:', error)
        setConfigOptions([])
      }
    }
    fetchConfigOptions()
  }, [])

  useEffect(() => {
    const fetchVertices = async () => {
      if (!currentConfigId) {
        setVerticesList([])
        return
      }
      try {
        const res = await getVertices({ configId: currentConfigId })
        if (res.code === '0' && res.body && typeof res.body === 'object' && !Array.isArray(res.body)) {
          const list = Object.entries(res.body).map(([name, type]) => ({ name, type }))
          setVerticesList(list)
        } else {
          setVerticesList([])
        }
      } catch (error) {
        console.error('获取介质列表失败:', error)
        setVerticesList([])
      }
    }
    fetchVertices()
  }, [currentConfigId])

  const submit = async (values) => {
    const params = {
      configId: values.configId,
      vertices: values.vertexTypes || [],
      rootNodeValue: values.mediaName,
      sampleLabel: values.mediaValue,
      labels: values.labelInfo,
      inputDesc: values.inputDesc,
    }
    const res = await importData(params)
    if (res?.code === '0' || res?.code === 0) {
      message.success(res?.message || '录入成功')
      goto('/graph-config-service/query')
      return true
    }
    message.error(res?.message || '录入失败')
    return false
  }

  return (
    <div className="main-con">
      <ProForm
        form={form}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}>
        <Card title="人工录入">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="configId"
                label="图配置服务编号"
                placeholder="请选择"
                rules={[{ required: true, message: '请选择' }]}
                fieldProps={{
                  showSearch: true,
                  options: configOptions.map((item) => ({
                    label: item.configName ? `${item.configId}(${item.configName})` : item.configId,
                    value: item.configId,
                  })),
                  onChange: (val) => {
                    setCurrentConfigId(val)
                    form.setFieldsValue({ vertexTypes: [] })
                  },
                }}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                name="vertexTypes"
                label="介质类型"
                placeholder={currentConfigId ? '请选择' : '请先选择图配置服务编号'}
                rules={[{ required: true, message: '请选择' }]}
                fieldProps={{
                  mode: 'multiple',
                  showSearch: true,
                  disabled: !currentConfigId,
                  options: verticesList.map((item) => ({
                    label: item.type ? `${item.name}(${item.type})` : item.name,
                    value: item.name,
                  })),
                }}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="mediaName"
                label="介质名"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入介质名' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="mediaValue"
                label="介质值"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入介质值' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormTextArea name="labelInfo" label="标签信息" placeholder="请输入" />
            </Col>
            <Col span={24}>
              <ProFormTextArea name="inputDesc" label="录入描述" placeholder="请输入录入原因描述" />
            </Col>
          </Row>
        </Card>

        <div style={{ marginTop: 24 }}>
          <Space size="large">
            <Button type="primary" htmlType="submit">
              提交
            </Button>
            <Button
              onClick={() => {
                goto('/graph-config-service/query')
              }}>
              返回列表
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default ManualEntry
