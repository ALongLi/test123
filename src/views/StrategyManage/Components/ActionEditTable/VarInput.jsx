/*
 * @Author: binbinyu
 * @Date: 2024-11-28 10:29:49
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-02-10 15:00:00
 * @FilePath: \cloudweb\src\views\StrategyManage\Components\ActionEditTable\VarInput.jsx
 * @Description:
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved.
 */
import React from 'react'
import { Col, Row, Select, Checkbox, Form } from 'antd'
import LeftInput from '@/components/LeftInput'
// import './VarInput.ctc.css'

const { Option } = Select

const VariableInput = ({ value, onChange, tableObj, recordKey, attrFeature, columnsData }) => {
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
    const { columns = [] } = tableObj
    return (
      <Form.List name={[recordKey, 'columns']}>
        {(fields) => {
          return (
            <>
              {fields?.map((field, index) => (
                <Row key={field.key}>
                  <Col span={10} className="mr5">
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnName']}
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <Select
                        placeholder="请选择"
                        showSearch
                        disabled
                        onChange={(val) => handSelectName(val, index)}>
                        {columns?.map((colItem) => (
                          <Option key={colItem.name} value={colItem.name}>
                            {colItem.name || colItem.comment}
                            {value?.[index]?.columnName === 'data_key' ? '(主键)' : ''}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={11}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnValue']}
                      rules={[
                        {
                          required: value?.[index]?.columnName === 'data_key' ? true : false,
                          message: '此项为必填项',
                        },
                      ]}>
                      <LeftInput
                        attrFeature={attrFeature}
                        onChange={(val) => handSelectVal(val, index)}
                      />
                    </Form.Item>
                  </Col>
                  {value?.[index]?.columnName === 'data_key' && (
                    <>
                      <Col>
                        <Form.Item {...field} name={[field.name, 'splitKey']}>
                          <Checkbox
                            defaultChecked={columnsData?.[index]?.splitKey}
                            style={{
                              marginLeft: '10px',
                              marginTop: '2px',
                              verticalAlign: 'middle',
                            }}
                            onChange={(val) => checkBoxChange(val, index)}></Checkbox>
                        </Form.Item>
                      </Col>
                      <Col>
                        <div
                          style={{ marginLeft: '2px', marginTop: '10px', verticalAlign: 'middle' }}>
                          拆
                        </div>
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

export default VariableInput
