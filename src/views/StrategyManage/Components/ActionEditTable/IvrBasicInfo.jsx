import React from 'react'
import { Form, Input, Button, Space } from 'antd'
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

const IvrBasicInfo = ({ recordKey, attrFeature, form }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Form.Item
        label="外呼技能组"
        name={[recordKey, 'skillGroup']}
        rules={[{ required: true, message: '请输入外呼技能组' }]}
        style={{ marginBottom: 0 }}
      >
        <Input placeholder="请输入外呼技能组" />
      </Form.Item>

      <Form.Item
        label="ivr流程号"
        name={[recordKey, 'ivrFlow']}
        rules={[{ required: true, message: '请输入ivr流程号' }]}
        style={{ marginBottom: 0 }}
      >
        <Input placeholder="请输入ivr流程号" />
      </Form.Item>

      <div style={{ marginTop: 8 }}>
        <div style={{ marginBottom: 4 }}>外呼号码:</div>
        <Form.List name={[recordKey, 'dnis']}>
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }) => (
                <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                  <Form.Item
                    {...restField}
                    name={[name, 'columnValue']}
                    rules={[{ required: true, message: '请选择外呼号码' }]}
                    style={{ width: 200, marginBottom: 0 }}
                  >
                    <LeftInputWrapper
                      form={form}
                      typePath={[recordKey, 'dnis', name, 'columnValueType']}
                      attrFeature={attrFeature}
                    />
                  </Form.Item>
                  <DeleteOutlined onClick={() => remove(name)} />
                </Space>
              ))}
              <Form.Item style={{ marginBottom: 0 }}>
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  添加外呼号码
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
      </div>
    </div>
  )
}

export default IvrBasicInfo
