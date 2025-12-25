import React from 'react'
import { Form, Input, Button, Space, Select } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import LeftInput from '@/components/LeftInput'

const LeftInputWrapper = ({ value, onChange, form, typePath, attrFeature }) => {
  const handleChange = (val) => {
    if (val && typeof val === 'object') {
      if (val.ruleType) {
        form.setFieldValue(typePath, val.ruleType)
      }
      onChange(val.value)
    } else {
      onChange(val)
    }
  }
  return <LeftInput value={value} onChange={handleChange} attrFeature={attrFeature} />
}

const IvrExtended = ({ recordKey, attrFeature, ivrUuiKeys = [], form }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ marginBottom: 4 }}>IM+平台关联字段(UUI):</div>
      <Form.List name={[recordKey, 'uui']}>
        {(fields, { add, remove }) => (
          <>
            {fields.map(({ key, name, ...restField }) => (
              <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                <Form.Item
                  {...restField}
                  name={[name, 'columnName']}
                  rules={[{ required: true, message: '请选择关联字段' }]}
                  style={{ width: 150, marginBottom: 0 }}
                >
                  <Select placeholder="关联字段">
                    {ivrUuiKeys.map((k) => (
                      <Select.Option key={k} value={k}>
                        {k}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
                <Form.Item
                  {...restField}
                  name={[name, 'columnValue']}
                  rules={[{ required: true, message: '请选择特征/属性' }]}
                  style={{ width: 200, marginBottom: 0 }}
                >
                  <LeftInputWrapper
                    form={form}
                    typePath={[recordKey, 'uui', name, 'columnValueType']}
                    attrFeature={attrFeature}
                  />
                </Form.Item>
                <DeleteOutlined onClick={() => remove(name)} />
              </Space>
            ))}
            <Form.Item style={{ marginBottom: 8 }}>
              <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                添加UUI字段
              </Button>
            </Form.Item>
          </>
        )}
      </Form.List>

      <div style={{ marginBottom: 4 }}>业务扩展字段(extData):</div>
      <Form.List name={[recordKey, 'extData']}>
        {(fields, { add, remove }) => (
          <>
            {fields.map(({ key, name, ...restField }) => (
              <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                <Form.Item
                  {...restField}
                  name={[name, 'columnName']}
                  rules={[{ required: true, message: '请输入字段名' }]}
                  style={{ width: 150, marginBottom: 0 }}
                >
                  <Input placeholder="字段名(key)" />
                </Form.Item>
                <Form.Item
                  {...restField}
                  name={[name, 'columnValue']}
                  rules={[{ required: true, message: '请选择特征/属性' }]}
                  style={{ width: 200, marginBottom: 0 }}
                >
                  <LeftInputWrapper
                    form={form}
                    typePath={[recordKey, 'extData', name, 'columnValueType']}
                    attrFeature={attrFeature}
                  />
                </Form.Item>
                <DeleteOutlined onClick={() => remove(name)} />
              </Space>
            ))}
            <Form.Item style={{ marginBottom: 0 }}>
              <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                添加扩展字段
              </Button>
            </Form.Item>
          </>
        )}
      </Form.List>
    </div>
  )
}

export default IvrExtended
