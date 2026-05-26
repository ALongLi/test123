import React, { useEffect, useMemo, useState } from 'react'
import { Button, Card, Col, Form, Input, message, Row, Select, Space } from 'antd'
import { DeleteOutlined, PlusOutlined, MinusCircleOutlined } from '@ant-design/icons'
import ProForm, { ProFormSelect } from '@ant-design/pro-form'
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

  const verticesDescMap = useMemo(() => {
    return verticesList.reduce((acc, item) => {
      acc[item.name] = item.desc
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
        form.setFieldsValue({ verticesGroups: [], labels: undefined })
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
          // 如果有介质列表,默认加载一组介质组
          if (sortedList.length > 0) {
            form.setFieldsValue({
              verticesGroups: [
                {
                  vertices: sortedList.map((item) => ({
                    name: item.name,
                    type: item.type,
                    value: '',
                  })),
                }
              ],
            })
          } else {
            form.setFieldsValue({
              verticesGroups: [],
            })
          }
        } else {
          setVerticesList([])
          form.setFieldsValue({ verticesGroups: [] })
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
        form.setFieldsValue({ verticesGroups: [], labels: undefined })
      }
    }
    fetchVerticesAndTags()
  }, [currentConfigId])

  const submit = async (values) => {
    // 将每组介质数据转换为顶点数组
    const verticesGroups = values.verticesGroups || []
    const labelNames = Array.isArray(values.labels) ? values.labels : []

    const vertices = verticesGroups.map((group) => {
      const vertex = {}
      if (group?.vertices && Array.isArray(group.vertices)) {
        group.vertices.forEach((item) => {
          if (item?.name && item?.value) {
            vertex[item.name] = item.value
          }
        })
      }
      return vertex
    })

    const params = {
      configId: values.configId,
      region: values.region,
      vertices,
      labelNames,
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
                    form.setFieldsValue({ verticesGroups: [], labels: undefined })
                  },
                }}
              />
            </Col>
            <Col span={24}>
              <Form.Item
                label="数据源"
                name="region"
                rules={[{ required: true, message: '请选择数据源' }]}
              >
              
                <Select
                  placeholder="请选择数据源"
                  options={[{ label: 'SHA', value: 'SHA' }, { label: 'SGP', value: 'SGP' }]}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                label="介质列表"
                required
                extra={currentConfigId ? '' : '请先选择图配置服务编号'}>
                <Form.List name="verticesGroups">
                  {(groupFields, { add: addGroup, remove: removeGroup }) => (
                    <>
                      {groupFields.map((groupField, groupIndex) => {
                        return (
                          <Card
                            key={groupField.key}
                            size="small"
                            style={{ marginBottom: 16 }}
                            title={`介质组 ${groupIndex + 1}`}
                            extra={
                              <MinusCircleOutlined
                                style={{ fontSize: 18, color: '#ff4d4f', cursor: 'pointer' }}
                                onClick={() => removeGroup(groupField.name)}
                              />
                            }>
                            <Form.List name={[groupField.name, 'vertices']}>
                              {(fields, { add, remove }) => {
                                const groupVertices =
                                  form.getFieldValue(['verticesGroups', groupField.name, 'vertices']) || []
                                const vertexName = groupVertices?.[0]?.name

                                // 判断当前组内介质数量是否已达到最大值
                                const isMaxReached = fields.length >= verticesList.length
                                
                                return (
                                  <>
                                    {/* 表头 */}
                                    {fields.length > 0 && (
                                      <Row gutter={12} style={{ marginBottom: 8 }}>
                                        <Col span={6}>
                                          <div style={{ fontWeight: 500, color: 'rgba(0, 0, 0, 0.85)' }}>
                                            介质名称
                                          </div>
                                        </Col>
                                        <Col span={6}>
                                          <div style={{ fontWeight: 500, color: 'rgba(0, 0, 0, 0.85)' }}>
                                            介质描述
                                          </div>
                                        </Col>
                                        <Col span={10}>
                                          <div style={{ fontWeight: 500, color: 'rgba(0, 0, 0, 0.85)' }}>
                                            介质值
                                          </div>
                                        </Col>
                                        <Col span={2}>
                                          <div style={{ fontWeight: 500, color: 'rgba(0, 0, 0, 0.85)' }}>
                                            操作
                                          </div>
                                        </Col>
                                      </Row>
                                    )}
                                    {fields.map((field) => {
                                      const currentItem = form.getFieldValue(['verticesGroups', groupField.name, 'vertices', field.name]) || {}
                                      const isGroup = currentItem.type === 'GROUP'
                                      const isFirstVertex = field.name === 0
                                      const currentDesc = verticesDescMap[currentItem.name] || ''
                                      const availableOptions = verticesList
                                        .filter((item) => {
                                          if (!vertexName || isFirstVertex) return true
                                          return item.name !== vertexName
                                        })
                                        .map((item) => ({
                                          label: item.type === 'GROUP' ? `${item.name} (顶点)` : item.name,
                                          value: item.name,
                                        }))
                                      
                                      return (
                                        <Row gutter={12} key={field.key} align="middle" style={{ marginBottom: 8 }}>
                                          <Col span={6}>
                                            <Form.Item
                                              name={[field.name, 'name']}
                                              rules={[{ required: true, message: '请选择介质名' }]}
                                              style={{ marginBottom: 0 }}>
                                              <Select
                                                showSearch
                                                disabled={!currentConfigId || isFirstVertex}
                                                placeholder="请选择介质名称"
                                                options={availableOptions}
                                                onChange={(val) => {
                                                  const type = verticesTypeMap[val] || ''
                                                  const list = form.getFieldValue(['verticesGroups', groupField.name, 'vertices']) || []
                                                  const next = list.map((item, index) =>
                                                    index === field.name ? { ...item, name: val, type } : item,
                                                  )
                                                  form.setFieldsValue({ 
                                                    verticesGroups: form.getFieldValue('verticesGroups').map((g, idx) => 
                                                      idx === groupField.name ? { ...g, vertices: next } : g
                                                    )
                                                  })
                                                }}
                                              />
                                            </Form.Item>
                                            {/* 隐藏的 type 字段 */}
                                            <Form.Item name={[field.name, 'type']} hidden  className='hidden'>
                                              <Input />
                                            </Form.Item>
                                          </Col>
                                          <Col span={6}>
                                            <Form.Item style={{ marginBottom: 0 }}>
                                              <Input 
                                                disabled 
                                                placeholder="介质描述" 
                                                value={currentDesc}
                                                style={{ 
                                                  backgroundColor: '#f5f5f5',
                                                  color: 'rgba(0, 0, 0, 0.65)',
                                                  cursor: 'not-allowed'
                                                }}
                                              />
                                            </Form.Item>
                                          </Col>
                                          <Col span={10}>
                                            <Form.Item
                                              name={[field.name, 'value']}
                                              rules={
                                                isGroup ? [{ required: true, message: '请输入介质值' }] : []
                                              }
                                              style={{ marginBottom: 0 }}>
                                              <Input placeholder="请输入介质值" />
                                            </Form.Item>
                                          </Col>
                                          <Col span={2}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                              <DeleteOutlined
                                                style={{
                                                  fontSize: '18px',
                                                  color: isGroup || isFirstVertex ? '#d9d9d9' : '#ff4d4f',
                                                  cursor: isGroup || isFirstVertex ? 'not-allowed' : 'pointer',
                                                }}
                                                onClick={() => !(isGroup || isFirstVertex) && remove(field.name)}
                                              />
                                            </div>
                                          </Col>
                                        </Row>
                                      )
                                    })}
                                    <Button
                                      type="dashed"
                                      disabled={!currentConfigId || isMaxReached}
                                      icon={<PlusOutlined />}
                                      onClick={() => add({ name: '', type: '', value: '' })}
                                      style={{ width: '100%', marginBottom: 8 }}>
                                      {isMaxReached ? '已达到最大介质数量' : '新增单个介质'}
                                    </Button>
                                  </>
                                )
                              }}
                            </Form.List>
                          </Card>
                        )
                      })}
                      <Button
                        type="dashed"
                        disabled={!currentConfigId}
                        icon={<PlusOutlined />}
                        onClick={() => {
                          // 新增一组,包含所有介质列表的默认数据
                          addGroup({
                            vertices: verticesList.map((item) => ({
                              name: item.name,
                              type: item.type,
                              value: '',
                            })),
                          })
                        }}
                        style={{ width: '100%' }}>
                        新增介质组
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
