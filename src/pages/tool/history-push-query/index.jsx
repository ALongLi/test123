import React, { useRef } from 'react'
import { withNavigation } from '@/components/BasePage'
import ProTable from '@ant-design/pro-table'
import { Button, Input, Select, Form, Space, Tag, Col } from 'antd'
import { PlusCircleOutlined, DeleteOutlined, CopyOutlined } from '@ant-design/icons'

const { Option } = Select

function Index() {
  const actionRef = useRef()
  const formRef = useRef()

  // 关联字段选项
  const relationFieldOptions = [
    { label: '用户ID', value: 'userId' },
    { label: '设备ID', value: 'deviceId' },
    { label: 'IP地址', value: 'ipAddress' },
    { label: '手机号', value: 'phoneNumber' },
    { label: '邮箱', value: 'email' },
  ]

  // 表格列定义
  const columns = [
    {
      title: 'EventID',
      dataIndex: 'eventId',
      renderFormItem: () => (
        <Input placeholder="请输入EventID" style={{ width: '60%' }} />
      ),
      // colSize: 24, // 独占一行
      formItemProps: {
        rules: [{ required: true, message: '此项为必选项' }],
      },
    },
    {
      title: '关联行为',
      dataIndex: 'relationBehavior',
      renderFormItem: () => (
        <Input placeholder="请输入关联行为" style={{ width: '60%' }} />
      ),
      formItemProps: {
        rules: [{ required: true, message: '此项为必选项' }],
      },
    },
    {
      title: '缓存字段',
      dataIndex: 'cacheField',
      renderFormItem: () => (
        <Input placeholder="请输入缓存字段" style={{ width: '60%' }} />
      ),
      formItemProps: {
        rules: [{ required: true, message: '此项为必选项' }],
      },
    },
    {
      title: '关联字段',
      dataIndex: 'relationFields',
      hideInTable: true,
      renderFormItem: () => (
        <Form.List name="relationFields" initialValue={[{}]}>
          {(fields, { add, remove }) => (
            <div style={{ width: '60%' }}>
              {fields.map((field, index) => (
                <div key={field.key} style={{  display: 'flex',  }}>
                  <Col span={12}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'field']}
                      fieldKey={[field.fieldKey, 'field']}
                      rules={[{ required: true, message: '请选择字段' }]}
                    >
                      <Select placeholder="请选择字段" allowClear>
                        {relationFieldOptions.map(option => (
                          <Option key={option.value} value={option.value}>
                            {option.label}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'value']}
                      fieldKey={[field.fieldKey, 'value']}
                      rules={[{ required: true, message: '请输入值' }]}
                    >
                      <Input placeholder="输入值" />
                    </Form.Item>
                  </Col>
                  <div style={{ marginLeft: 8 }}>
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
      ),
      formItemProps: {
        rules: [{ required: true, message: '此项为必选项' }],
      },
    },
    {
      title: '关联字段',
      dataIndex: 'relationField',
      hideInSearch: true,
      width: 150,
    },
    {
      title: '事件时间',
      dataIndex: 'eventTime',
      hideInSearch: true,
      width: 180,
      valueType: 'dateTime',
    },
    {
      title: '历史推送CP点',
      dataIndex: 'historyPushCp',
      hideInSearch: true,
      width: 200,
      render: (_, record) => (
        <Space wrap>
          {record.historyPushCp?.map((cp, index) => (
            <Tag key={index} color="blue">
              {cp}
            </Tag>
          ))}
        </Space>
      ),
    },
  ]

  // 模拟数据请求
  const request = async (params) => {
    console.log('查询参数:', params)

    // 模拟数据
    const mockData = [
      {
        id: 1,
        eventId: 'EVT001',
        relationBehavior: '登录行为',
        cacheField: 'user_cache',
        relationField: 'userId',
        eventTime: '2024-01-15 10:30:00',
        historyPushCp: ['CP0001001', 'CP0001002'],
      },
      {
        id: 2,
        eventId: 'EVT002',
        relationBehavior: '支付行为',
        cacheField: 'payment_cache',
        relationField: 'deviceId',
        eventTime: '2024-01-15 11:45:00',
        historyPushCp: ['CP0001003', 'CP0001004', 'CP0001005'],
      },
    ]

    return {
      data: mockData,
      success: true,
      total: mockData.length,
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
          span: 24, // 设置每个表单项占满一行
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
          ],
        }}
        manualRequest={false}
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