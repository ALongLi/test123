import React from 'react'
import { Form, InputNumber, Select } from 'antd'

const IvrStrategy = ({ recordKey }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Form.Item
        label="重试规则"
        name={[recordKey, 'retryStrategy']}
        initialValue="ROUND"
        style={{ marginBottom: 0 }}
      >
        <Select>
          <Select.Option value="ROUND">轮呼</Select.Option>
          <Select.Option value="SEQ">顺呼</Select.Option>
        </Select>
      </Form.Item>

      <Form.Item
        label="语言"
        name={[recordKey, 'languageCode']}
        initialValue="ZH_CN"
        style={{ marginBottom: 0 }}
      >
        <Select>
          <Select.Option value="ZH_CN">中文</Select.Option>
          <Select.Option value="EN_US">英文</Select.Option>
        </Select>
      </Form.Item>

      <Form.Item
        label="外呼过期时间(天)"
        name={[recordKey, 'ttlDays']}
        tooltip="不填表示不过期"
        style={{ marginBottom: 0 }}
      >
        <InputNumber placeholder="请输入天数" min={1} style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        label="最大允许外呼次数"
        name={[recordKey, 'maxRetryCount']}
        initialValue={3}
        style={{ marginBottom: 0 }}
      >
        <InputNumber min={1} style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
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

