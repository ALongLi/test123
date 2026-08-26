import React from 'react'
import { Form, InputNumber, Radio } from 'antd'
import AttrFeatureSelect from './AttrFeatureSelect'

const IvrStrategy = ({ recordKey, attrFeature, disabled, value }) => {
  const formItemLayout = {
    labelCol: { span: 10, style: { textAlign: 'center' } },
    wrapperCol: { span: 14 },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Form.Item
        {...formItemLayout}
        label="重试规则"
        name={!disabled ? [recordKey, 'retryStrategy'] : undefined}
        initialValue="round"
        style={{ marginBottom: 0 }}
      >
        <Radio.Group value={disabled ? value?.retryStrategy : undefined} disabled={disabled}>
          <Radio value="round">轮呼</Radio>
          <Radio value="seq">顺呼</Radio>
        </Radio.Group>
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="语言"
        name={!disabled ? [recordKey, 'languageCode'] : undefined}
        initialValue="ZH"
        style={{ marginBottom: 0 }}
      >
        <Radio.Group value={disabled ? value?.languageCode : undefined} disabled={disabled}>
          <Radio value="ZH">中文</Radio>
          {/* <Radio value="EN">英文</Radio> */}
        </Radio.Group>
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="外呼过期时间"
        name={!disabled ? [recordKey, 'ttlDays'] : undefined}
        tooltip="不填表示不过期"
        style={{ marginBottom: 0 }}
      >
        <InputNumber
          placeholder="请输入天数"
          min={1}
          style={{ width: '100%' }}
          suffix="天"
          value={disabled ? value?.ttlDays : undefined}
          disabled={disabled}
        />
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="最大允许外呼次数"
        name={!disabled ? [recordKey, 'maxRetryCount'] : undefined}
        initialValue={3}
        style={{ marginBottom: 0 }}
      >
        <InputNumber
          min={1}
          style={{ width: '100%' }}
          suffix="次"
          value={disabled ? value?.maxRetryCount : undefined}
          disabled={disabled}
        />
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="外呼尝试间隔"
        name={!disabled ? [recordKey, 'retryInterval'] : undefined}
        initialValue={60}
        style={{ marginBottom: 0 }}
      >
        <InputNumber
          min={0}
          style={{ width: '100%' }}
          suffix="秒"
          value={disabled ? value?.retryInterval : undefined}
          disabled={disabled}
        />
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="外呼开始时间"
        name={!disabled ? [recordKey, 'planDialTime'] : undefined}
        style={{ marginBottom: 0 }}
      >
        {disabled ? (
          <AttrFeatureSelect
            attrFeature={attrFeature}
            dropdownMatchSelectWidth={false}
            dropdownStyle={{ minWidth: 280, maxWidth: 800 }}
            value={value?.planDialTime}
            disabled
          />
        ) : (
          <AttrFeatureSelect
            attrFeature={attrFeature}
            dropdownMatchSelectWidth={false}
            dropdownStyle={{ minWidth: 280, maxWidth: 800 }}
          />
        )}
      </Form.Item>
    </div>
  )
}

export default IvrStrategy
