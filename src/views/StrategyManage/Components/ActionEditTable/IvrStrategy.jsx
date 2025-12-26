import React from 'react'
import { Form, InputNumber, Select } from 'antd'

const IvrStrategy = ({ recordKey }) => {
  const formItemLayout = {
    labelCol: { span: 8, style: { textAlign: 'center' } },
    wrapperCol: { span: 16 },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Form.Item
        {...formItemLayout}
        label="重试规则"
        name={[recordKey, 'retryStrategy']}
        initialValue="round"
        style={{ marginBottom: 0 }}
      >
        <Select>
          <Select.Option value="round">轮呼</Select.Option>
          <Select.Option value="seq">顺呼</Select.Option>
        </Select>
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="语言"
        name={[recordKey, 'languageCode']}
        initialValue="ZH"
        style={{ marginBottom: 0 }}
      >
        <Select>
          <Select.Option value="ZH">中文</Select.Option>
          <Select.Option value="EN">英文</Select.Option>
        </Select>
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="外呼过期时间(天)"
        name={[recordKey, 'ttlDays']}
        tooltip="不填表示不过期"
        style={{ marginBottom: 0 }}
      >
        <InputNumber placeholder="请输入天数" min={1} style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="最大允许外呼次数"
        name={[recordKey, 'maxRetryCount']}
        initialValue={3}
        style={{ marginBottom: 0 }}
      >
        <InputNumber min={1} style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="外呼尝试间隔(秒)"
        name={[recordKey, 'retryInterval']}
        initialValue={60}
        style={{ marginBottom: 0 }}
      >
        <InputNumber min={0} style={{ width: '100%' }} />
      </Form.Item>
    </div>
  )
}

export default IvrStrategy
