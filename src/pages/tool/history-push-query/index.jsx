import React, { useRef, useState } from 'react'
import { withNavigation } from '@/components/BasePage'
import ProTable from '@ant-design/pro-table'
import { Button, Input, Select, Form, Space, Col } from 'antd'
import { PlusCircleOutlined, DeleteOutlined, CopyOutlined } from '@ant-design/icons'
import { queryDataDetail, getRelatedKeyByAction } from '@/services/cp-manager/data-merge'

const { Option } = Select

function Index() {
  const actionRef = useRef()
  const formRef = useRef()
  const [relationFieldOptions, setRelationFieldOptions] = useState([])

  // 获取关联字段下拉选项
  const handleActionBlur = async (e) => {
    const action = e.target.value
    if (!action) {
      setRelationFieldOptions([])
      // 清空已选的关联字段
      formRef.current?.setFieldsValue({
        relationFields: [{}]
      })
      return
    }

    try {
      // 每次获取新选项前，先清空已选值，防止 key 不匹配
      formRef.current?.setFieldsValue({
        relationFields: [{}]
      })
      const res = await getRelatedKeyByAction({ action })
      if (res && res.code === '0' && res.body) {
        setRelationFieldOptions(res.body)
      } else {
        setRelationFieldOptions([])
      }
    } catch (error) {
      console.error('获取关联字段选项失败', error)
      setRelationFieldOptions([])
    }
  }

  // 表格列定义
  const columns = [
    {
      title: '合并key',
      dataIndex: 'mergeKey',
      hideInTable: true,
      renderFormItem: () => (
        <Input placeholder="请输入合并key" allowClear />
      ),
      colProps: {
        span: 8,
      },
    },
    {
      title: '事件Id',
      dataIndex: 'eventId',
      hideInSearch: true,
      render: (text) => {
        if (!text) return '-'
        return (
          <a href={`/event-query/detailsView?eventId=${text}`} target="_blank" rel="noreferrer">
            {text}
          </a>
        )
      }
    },
    {
      title: '事件时间',
      dataIndex: 'eventTime',
      valueType: 'dateTime',
      fieldProps: {
        format: 'YYYY-MM-DD HH:mm:ss',
        style: { width: '100%' },
      },
      formItemProps: {
        dependencies: ['mergeKey'],
        rules: [
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (getFieldValue('mergeKey')) {
                return Promise.resolve()
              }
              if (!value) {
                return Promise.reject(new Error('此项为必选项'))
              }
              return Promise.resolve()
            },
          }),
        ],
      },
      colProps: {
        span: 8,
      },
    },
    {
      title: '关联行为',
      dataIndex: 'relatedAction',
      hideInTable: true,
      renderFormItem: () => (
        <Input
          placeholder="请输入关联行为"
          style={{ width: '100%' }}
          onBlur={handleActionBlur}
        />
      ),
      formItemProps: {
        dependencies: ['mergeKey'],
        rules: [
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (getFieldValue('mergeKey')) {
                return Promise.resolve()
              }
              if (!value) {
                return Promise.reject(new Error('此项为必选项'))
              }
              return Promise.resolve()
            },
          }),
        ],
      },
    },
    {
      title: '缓存字段',
      dataIndex: 'cachedField',
      hideInTable: true,
      renderFormItem: () => (
        <Input placeholder="请输入缓存字段" style={{ width: '100%' }} />
      ),
      formItemProps: {
        dependencies: ['mergeKey'],
        rules: [
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (getFieldValue('mergeKey')) {
                return Promise.resolve()
              }
              if (!value) {
                return Promise.reject(new Error('此项为必选项'))
              }
              return Promise.resolve()
            },
          }),
        ],
      },
    },
    {
      title: '关联字段',
      dataIndex: 'relationFields',
      hideInTable: true,
      renderFormItem: () => (
        <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => prevValues.relationFields !== currentValues.relationFields || relationFieldOptions || prevValues.mergeKey !== currentValues.mergeKey}>
          {() => (
            <Form.List name="relationFields" initialValue={[{}]}>
              {(fields, { add, remove }) => (
                <div style={{ width: '100%' }}>
                  {fields.map((field, index) => (
                    <div key={field.key} style={{ display: 'flex', marginBottom: 8 }}>
                      <Col span={8} style={{ paddingRight: 8 }}>
                        <Form.Item
                          {...field}
                          name={[field.name, 'field']}
                          fieldKey={[field.fieldKey, 'field']}
                          dependencies={['mergeKey']}
                          rules={[
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                if (getFieldValue('mergeKey')) {
                                  return Promise.resolve()
                                }
                                if (!value) {
                                  return Promise.reject(new Error('请选择字段'))
                                }
                                return Promise.resolve()
                              },
                            }),
                          ]}
                          style={{ marginBottom: 0 }}
                        >
                          <Select placeholder={relationFieldOptions.length > 0 ? "请选择字段" : "请输入关联行为"} allowClear style={{ width: '100%' }} >
                            {relationFieldOptions.map(option => (
                              <Option key={option.value} value={option.value}>
                                {option.label}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col span={8} style={{ paddingRight: 8 }}>
                        <Form.Item
                          {...field}
                          name={[field.name, 'value']}
                          fieldKey={[field.fieldKey, 'value']}
                          dependencies={['mergeKey']}
                          rules={[
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                if (getFieldValue('mergeKey')) {
                                  return Promise.resolve()
                                }
                                if (!value) {
                                  return Promise.reject(new Error('请输入值'))
                                }
                                return Promise.resolve()
                              },
                            }),
                          ]}
                          style={{ marginBottom: 0 }}
                        >
                          <Input placeholder="输入值" style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Space>
                          <Button
                            type="link"
                            icon={<PlusCircleOutlined />}
                            onClick={() => add({}, index + 1)}
                            size="small"
                          />
                          <Button
                            type="link"
                            icon={<CopyOutlined />}
                            onClick={() => {
                              // 使用formRef获取当前行的值
                              const allValues = formRef.current?.getFieldsValue()
                              const relationFields = allValues?.relationFields || []
                              const currentValue = relationFields[index] || {}
                              console.log('currentValue', currentValue)
                              add(currentValue, index + 1)
                            }}
                            size="small"
                          />
                          {fields.length > 1 && (
                            <Button
                              type="link"
                              icon={<DeleteOutlined />}
                              onClick={() => remove(field.name)}
                              size="small"
                              danger
                            />
                          )}
                        </Space>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Form.List>
          )}
        </Form.Item>
      ),
      formItemProps: {
        dependencies: ['mergeKey'],
        rules: [
          ({ getFieldValue }) => ({
            validator() {
              if (getFieldValue('mergeKey')) {
                return Promise.resolve()
              }
              // 外层校验不做严格限制，依赖内层校验，因为initialValue是[{}]
              return Promise.resolve()
            },
          }),
        ],
      },
    },
    {
      title: '缓存字段值',
      dataIndex: 'cachedValue',
      hideInSearch: true,
      width: 150,
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
      hideInSearch: true,
      width: 200,
    },
  ]

  // 数据请求
  const request = async (params) => {
    console.log('查询参数:', params)
    const { relationFields, ...rest } = params

    const relatedKeyValue = {}
    if (relationFields && Array.isArray(relationFields)) {
      relationFields.forEach((item) => {
        if (item?.field && item?.value) {
          relatedKeyValue[item.field] = item.value
        }
      })
    }
    try {
      return await queryDataDetail({
        ...rest,
        relatedKeyValue,
      })
    } catch (error) {
      console.error('请求失败', error)
      return {
        data: [],
        success: false,
        total: 0,
      }
    }
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        request={request}
        columns={columns}
        search={{
          defaultCollapsed: false,
          labelWidth: 120,
          span: 8,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
          ],
        }}
        manualRequest={true}
        pagination={{
          defaultPageSize: 10,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50', '100'],
        }}
        scroll={{
          x: 1200,
        }}
        toolBarRender={() => []}
      />
    </>
  )
}

export default withNavigation(Index)