import React from 'react'
import { Form, Input, Button } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import FeatureSingleSelect from './FeatureSingleSelect'

const IvrBasicInfo = ({ recordKey, attrFeature }) => {
  const formItemLayout = {
    labelCol: { span: 8, style: { textAlign: 'center' } },
    wrapperCol: { span: 16 },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Form.Item
        {...formItemLayout}
        label="外呼技能组"
        name={[recordKey, 'skillGroup']}
        rules={[{ required: true, message: '请输入外呼技能组' }]}
        style={{ marginBottom: 0 }}
      >
        <Input placeholder="请输入外呼技能组" />
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="ivr流程号"
        name={[recordKey, 'ivrFlow']}
        rules={[{ required: true, message: '请输入ivr流程号' }]}
        style={{ marginBottom: 0 }}
      >
        <Input placeholder="请输入ivr流程号" />
      </Form.Item>

      <Form.Item
        {...formItemLayout}
        label="外呼号码"
        style={{ marginBottom: 0 }}
      >
        <Form.List name={[recordKey, 'dnis']}>
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }) => (
                <div key={key} style={{ display: 'flex', width: '100%', marginBottom: 8, gap: 8, alignItems: 'center' }}>
                  <Form.Item
                    {...restField}
                    name={[name]}
                    rules={[{ required: true, message: '请选择外呼号码' }]}
                    style={{ flex: 1, width: 0, marginBottom: 0 }}
                  >
                    <FeatureSingleSelect attrFeature={attrFeature} />
                  </Form.Item>
                  <DeleteOutlined onClick={() => remove(name)} style={{ flexShrink: 0 }} />
                </div>
              ))}
              <Form.Item style={{ marginBottom: 0 }}>
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  添加外呼号码
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
      </Form.Item>
    </div>
  )
}

export default IvrBasicInfo
