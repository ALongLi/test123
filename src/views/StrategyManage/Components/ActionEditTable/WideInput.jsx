/*
 * @Author: binbinyu
 * @Date: 2024-11-28 10:29:49
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-12-12 13:59:44
 * @FilePath: \cloudweb\src\views\StrategyManage\Components\ActionEditTable\WideInput.jsx
 * @Description:
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved.
 */
import React from 'react'
import { Col, Row, Select, Form, Checkbox, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import LeftInput from '@/components/LeftInput'

const { Option } = Select

const WideInput = ({ value, onChange, tableObj, recordKey, attrFeature, columnsData }) => {
  const handSelectVal = (obj, index) => {
    console.log('obj选择特征----', obj)
    console.log('obj选择特征值----', obj.value, obj.ruleType)

    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []

    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      columnValue: obj.value,
      columnValueType: obj.ruleType,
    }

    console.log('value选择特征----', newValue)
    onChange(newValue)
  }

  const handSelectName = (val, index) => {
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []

    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      columnName: val,
    }

    onChange(newValue)
  }

  const checkBoxChange = (val, index) => {
    const { target } = val || {}
    const { checked } = target || {}

    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []

    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      splitKey: checked,
    }

    console.log('选择的value', newValue)
    onChange(newValue)
  }

  const tableView = () => {
    const { inputs = [] } = tableObj
    return (
      <Form.List name={[recordKey, 'inputs']}>
        {(fields) => {
          return (
            <>
              {fields?.map((field, index) => (
                <Row key={field.key}>
                  <Col span={8} className="mr5">
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnName']}
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <Select
                        placeholder="请选择"
                        showSearch
                        onChange={(val) => handSelectName(val, index)}>
                        {inputs?.map((colItem) => (
                          <Option key={colItem.columnName} value={colItem.columnName}>
                            {colItem.columnName + '(' + colItem.desc + ')'}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnValue']}
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <LeftInput
                        attrFeature={attrFeature}
                        onChange={(val) => handSelectVal(val, index)}
                      />
                    </Form.Item>
                  </Col>
                  {field.key === 0 && (
                    <>
                      <Col>
                        <Form.Item {...field} name={[field.name, 'splitKey']}>
                          <Checkbox
                            defaultChecked={columnsData?.[index].splitKey}
                            style={{
                              marginLeft: '10px',
                              marginTop: '2px',
                              verticalAlign: 'middle',
                            }}
                            onChange={(val) => checkBoxChange(val, index)}></Checkbox>
                        </Form.Item>
                      </Col>
                      <Col>
                        <Tooltip title="勾选后将按照list格式拆分为多条">
                          <div
                            style={{
                              marginLeft: '2px',
                              marginTop: '5px',
                              verticalAlign: 'middle',
                              cursor: 'pointer',
                            }}>
                            <span style={{ marginRight: '2px' }}>拆</span>
                            <QuestionCircleOutlined />
                          </div>
                        </Tooltip>
                      </Col>
                    </>
                  )}
                </Row>
              ))}
            </>
          )
        }}
      </Form.List>
    )
  }

  return <div className="dimensions_form">{tableView()}</div>
}

export default WideInput
