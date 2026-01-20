import React, { useMemo } from 'react'
import ProForm, { ProFormList } from '@ant-design/pro-form'
import { Button, Col, Form, Row, Select, Input } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import LeftInput from '@/components/LeftInput'

const mediumTypeOptions = [
  { label: 'group', value: 'group' },
  { label: 'element', value: 'element' },
]

const normalizeTagOptions = (options) => {
  if (!Array.isArray(options)) return []
  return options.map((item) => {
    if (typeof item === 'string') {
      return { label: item, value: item }
    }
    return item
  })
}

const GraphMediumsEditor = ({
  recordKey,
  form,
  attrFeature,
  initialValue,
  getMediumTagOptions,
}) => {
  const configId = Form.useWatch([recordKey, 'configId'], form)
  const tagOptions = useMemo(
    () => normalizeTagOptions(getMediumTagOptions?.(configId)),
    [configId, getMediumTagOptions]
  )

  const handleLeftChange = (val, index) => {
    if (!form) return
    const row = form.getFieldValue([recordKey]) || {}
    const mediums = Array.isArray(row?.mediums) ? [...row.mediums] : []
    const current = mediums[index] || {}
    mediums[index] = {
      ...current,
      mediumValue: {
        ...(current.mediumValue || {}),
        columnValue: val?.value,
        columnValueType: val?.ruleType,
      },
    }
    form.setFieldsValue({
      [recordKey]: {
        ...row,
        mediums,
      },
    })
  }

  return (
    <div style={{ minWidth: 720 }}>
      <ProFormList
        name={[recordKey, 'mediums']}
        initialValue={initialValue}
        copyIconProps={false}
        deleteIconProps={false}
        creatorButtonProps={{ creatorButtonText: '添加' }}
        creatorRecord={{
          mediumType: undefined,
          mediumValue: { columnValue: '', columnValueType: undefined },
          mediumTags: [],
        }}
      >
        {(field, index, action) => (
          <Row gutter={8} align="top">
            <Col flex="120px">
              <ProForm.Item
                name="mediumType"
                rules={[{ required: true, message: '此项为必填项' }]}
              >
                <Select placeholder="请选择" options={mediumTypeOptions} />
              </ProForm.Item>
            </Col>
            <Col flex="240px">
              <ProForm.Item
                name={['mediumValue', 'columnValue']}
                rules={[{ required: true, message: '此项为必填项' }]}
                getValueFromEvent={(val) => {
                  handleLeftChange(val, field.name)
                  return val?.value
                }}
              >
                <LeftInput attrFeature={attrFeature} style={{ width: '320px' }} />
              </ProForm.Item>
              <ProForm.Item name={['mediumValue', 'columnValueType']} hidden>
                <Input />
              </ProForm.Item>
            </Col>
            <Col flex="240px">
              <ProForm.Item name="mediumTags">
                <Select
                  mode="multiple"
                  placeholder="请选择介质标签"
                  options={tagOptions}
                />
              </ProForm.Item>
            </Col>
            <Col flex="80px" style={{ display: 'flex', alignItems: 'center', height: '32px', marginTop: '2px' }}>
              <DeleteOutlined
                style={{ fontSize: '16px', color: '#ff4d4f', cursor: 'pointer' }}
                onClick={() => action.remove(index)}
              />
            </Col>
          </Row>
        )}
      </ProFormList>
    </div>
  )
}

export default GraphMediumsEditor
