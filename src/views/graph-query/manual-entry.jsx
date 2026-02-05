import React, { useEffect, useMemo, useState } from 'react'
import { Button, Card, Col, Form, Input, message, Row, Select, Space } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import ProForm, { ProFormSelect, ProFormText } from '@ant-design/pro-form'
import { getAllConfigIds, getVertices ,getAllTags} from '@/services/graph-config'
import { importData } from '@/services/graph-data'
import LoadingButton from '@/components/LoadingButton'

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
  const [tagsList, setTagsList] = useState([])
  const [currentConfigId, setCurrentConfigId] = useState('')
  const verticesTypeMap = useMemo(() => {
    return verticesList.reduce((acc, item) => {
      acc[item.name] = item.type
      return acc
    }, {})
  }, [verticesList])

  useEffect(() => {
    const fetchConfigOptions = async () => {
      try {
        const res = await getAllConfigIds()
        const ids = Array.isArray(res?.body) ? res.body : []
        setConfigOptions(ids)
      } catch (error) {
        console.error('获取图配置服务编号失败:', error)
        setConfigOptions([])
      }
    }
    fetchConfigOptions()
  }, [])

  useEffect(() => {
    const fetchVerticesAndTags = async () => {
      if (!currentConfigId) {
        setVerticesList([])
        setTagsList([])
        form.setFieldsValue({ vertices: [], labels: undefined })
        return
      }
      try {
        // 获取介质列表
        const verticesRes = await getVertices({ configId: currentConfigId })
        if (verticesRes.code === '0' && verticesRes.body && Array.isArray(verticesRes.body)) {
          // res.body 是数组,例如: [{ "id": "01", "name": "test_group", "type": "GROUP", "desc": null }]
          const list = verticesRes.body.map((item) => ({
            id: item.id,
            name: item.name,
            type: item.type,
            desc: item.desc
          }))
          const sortedList = [...list].sort((a, b) => {
            if (a.type === 'GROUP' && b.type !== 'GROUP') return -1
            if (a.type !== 'GROUP' && b.type === 'GROUP') return 1
            return 0
          })
          setVerticesList(sortedList)
          form.setFieldsValue({
            vertices: sortedList.map((item) => ({
              name: item.name,
              type: item.type,
              value: '',
            })),
          })
        } else {
          setVerticesList([])
          form.setFieldsValue({ vertices: [] })
        }

        // 获取标签列表
        const tagsRes = await getAllTags( currentConfigId)
        if (tagsRes.code === '0' && Array.isArray(tagsRes.body)) {
          // res.body 是数组,例如: [{ "id": "xxx", "name": "label1", "desc": "la" }]
          setTagsList(tagsRes.body)
        } else {
          setTagsList([])
        }
      } catch (error) {
        console.error('获取介质列表或标签列表失败:', error)
        setVerticesList([])
        setTagsList([])
        form.setFieldsValue({ vertices: [], labels: undefined })
      }
    }
    fetchVerticesAndTags()
  }, [currentConfigId])

  const submit = async (values) => {
    const vertices = (values.vertices || []).reduce((acc, item) => {
      if (item?.name) {
        acc[item.name] = item.value ?? ''
      }
      return acc
    }, {})
    const labels = Array.isArray(values.labels) ? values.labels : []
    const params = {
      configId: values.configId,
      requests: [
        {
          vertices,
          labels,
        },
      ],
    }
    const res = await importData(params)
    if (res?.code == '0' || res?.code == 0 || res?.code == "000000") {
      message.success(res?.message || '录入成功')
      goto('/graph-config-service/query')
      return true
    }
    message.error(res?.message || '录入失败')
    return false
  }

  return (
    <div className="main-con" style={{ paddingBottom: '80px' }}>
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
                    label: item,
                    value: item,
                  })),
                  onChange: (val) => {
                    setCurrentConfigId(val)
                    form.setFieldsValue({ vertices: [], labels: undefined })
                  },
                }}
              />
            </Col>
            <Col span={24}>
              <Form.Item
                label="介质列表"
                required
                extra={currentConfigId ? '' : '请先选择图配置服务编号'}>
                <Form.List name="vertices">
                  {(fields, { add, remove }) => (
                    <>
                      {fields.map((field) => {
                        const currentItem = form.getFieldValue(['vertices', field.name]) || {}
                        const isGroup = currentItem.type === 'GROUP'
                        return (
                          <Row gutter={12} key={field.key} align="middle">
                            <Col span={8}>
                              <Form.Item
                                name={[field.name, 'name']}
                                rules={[{ required: true, message: '请选择介质名' }]}>
                                <Select
                                  showSearch
                                  disabled={!currentConfigId}
                                  placeholder={currentConfigId ? '请选择' : '请先选择图配置服务编号'}
                                  options={verticesList.map((item) => ({
                                    label: item.name,
                                    value: item.name,
                                  }))}
                                  onChange={(val) => {
                                    const type = verticesTypeMap[val] || ''
                                    const list = form.getFieldValue('vertices') || []
                                    const next = list.map((item, index) =>
                                      index === field.name ? { ...item, name: val, type } : item,
                                    )
                                    form.setFieldsValue({ vertices: next })
                                  }}
                                />
                              </Form.Item>
                            </Col>
                            <Col span={6}>
                              <Form.Item name={[field.name, 'type']}>
                                <Input disabled placeholder="类型" />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                name={[field.name, 'value']}
                                rules={
                                  isGroup ? [{ required: true, message: '请输入介质值' }] : []
                                }>
                                <Input placeholder="请输入介质值" />
                              </Form.Item>
                            </Col>
                            <Col span={2}>
                              <div style={{ display: 'flex',  alignItems: 'center', height: '32px' }}>
                                <DeleteOutlined
                                  style={{
                                    fontSize: '18px',
                                    marginTop: '-16px',
                                   
                                    color: isGroup ? '#d9d9d9' : '#ff4d4f',
                                    cursor: isGroup ? 'not-allowed' : 'pointer',
                                  }}
                                  onClick={() => !isGroup && remove(field.name)}
                                />
                              </div>
                            </Col>
                          </Row>
                        )
                      })}
                      <Button
                        type="dashed"
                        disabled={!currentConfigId}
                        onClick={() => add({ name: '', type: '', value: '' })}>
                        新增介质
                      </Button>
                    </>
                  )}
                </Form.List>
              </Form.Item>
            </Col>
            <Col span={24}>
              <ProFormSelect
                name="labels"
                label="标签"
                placeholder={currentConfigId ? '请选择标签' : '请先选择图配置服务编号'}
                fieldProps={{
                  mode: 'multiple',
                  showSearch: true,
                  disabled: !currentConfigId,
                  options: tagsList.map((item) => ({
                    label: item.desc ? `${item.name}(${item.desc})` : item.name,
                    value: item.name,
                  })),
                }}
              />
            </Col>
          </Row>
        </Card>

        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <LoadingButton type="primary" htmlType="submit">
              提交
            </LoadingButton>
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
