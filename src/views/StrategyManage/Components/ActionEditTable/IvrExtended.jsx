import React from 'react'
import { Form, Button, Select, Input } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import FeatureSingleSelect from './FeatureSingleSelect'
import ExtDataSingleSelect from './ExtDataSingleSelect'

// Wrapper for UUI value selection to handle flat structure
const UuiValueSelect = ({ value, onChange, form, typePath, attrFeature, style }) => {
  const handleChange = (valObj) => {
    // FeatureSingleSelect returns { columnName, columnValue, columnValueType }
    if (valObj && typeof valObj === 'object') {
       if (typePath) {
         form.setFieldValue(typePath, valObj.columnValueType)
       }
       // We only want the string value for the columnValue field
       onChange(valObj.columnValue)
    } else {
       onChange(valObj)
    }
  }

  return (
    <FeatureSingleSelect 
      value={value} 
      onChange={handleChange} 
      attrFeature={attrFeature} 
      style={style} 
    />
  )
}

const IvrExtended = ({ recordKey, attrFeature, ivrUuiKeys = [], form }) => {
  const formItemLayout = {
    labelCol: { span: 8, style: { textAlign: 'center' } },
    wrapperCol: { span: 16 },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Form.Item
        {...formItemLayout}
        label="IM+平台关联字段(UUI)"
        style={{ marginBottom: 0 }}
      >
        <Form.List name={[recordKey, 'uui']}>
          {(fields, { add, remove }) => (
            <>
            {fields.map(({ key, name, ...restField }) => (
              <div key={key} style={{ display: 'flex', width: '100%', marginBottom: 8, gap: 8, alignItems: 'center' }}>
                <Form.Item
                  {...restField}
                  name={[name, 'columnName']}
                  rules={[{ required: true, message: '请选择关联字段' }]}
                  style={{ width: '40%', marginBottom: 0 }}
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
                  name={[name, 'columnValueType']}
                  style={{ display: 'none' }}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  {...restField}
                  name={[name, 'columnValue']}
                  rules={[{ required: true, message: '请选择特征/属性' }]}
                  style={{ flex: 1, marginBottom: 0 }}
                >
                  <UuiValueSelect 
                    attrFeature={attrFeature} 
                    style={{ width: 440 }} 
                    form={form}
                    typePath={[recordKey, 'uui', name, 'columnValueType']}
                  />
                </Form.Item>
                <DeleteOutlined onClick={() => remove(name)} style={{ flexShrink: 0 }} />
              </div>
            ))}
              <Form.Item style={{ marginBottom: 8 }}>
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  添加UUI字段
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="业务扩展字段(extData)"
        style={{ marginBottom: 0 }}
      >
        <Form.List name={[recordKey, 'extData']}>
          {(fields, { add, remove }) => (
            <>
            {fields.map(({ key, name, ...restField }) => (
              <div key={key} style={{ display: 'flex', width: '100%', marginBottom: 8, gap: 8, alignItems: 'center' }}>
                <Form.Item
                  {...restField}
                  name={[name]}
                  rules={[{ required: true, message: '请选择特征/属性' }]}
                  style={{ flex: 1, marginBottom: 0 }}
                >
                  <ExtDataSingleSelect attrFeature={attrFeature} style={{ width: 440 }} />
                </Form.Item>
                <DeleteOutlined onClick={() => remove(name)} style={{ flexShrink: 0 }} />
              </div>
            ))}
              <Form.Item style={{ marginBottom: 0 }}>
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  添加扩展字段
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
      </Form.Item>
    </div>
  )
}

export default IvrExtended
