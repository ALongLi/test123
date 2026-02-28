/*
 * @Author: binbinyu
 * @Date: 2024-11-28 10:29:49
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-02-10 15:30:00
 * @FilePath: \cloudweb\src\views\StrategyManage\Components\ActionEditTable\BlackList.jsx
 * @Description: 
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */
import React from 'react'
import { Col, Row, Select, Form, Button } from 'antd'
import LeftInput from '@/components/LeftInput'
import './VarInput.ctc.css'
import {
  MinusCircleOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons'

const { Option } = Select

const BlackList = ({ value, onChange, tableList, recordKey, attrFeature, columnsData }) => {
  // 前一项的key选择
  const handSelectName = (val, index) => {
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []
    
    // 创建新对象，避免直接修改原对象
    if (newValue[index]) {
      newValue[index] = {
        ...newValue[index],
        columnName: val
      }
    }
    
    onChange(newValue)
  }

  // 后一项的value选择
  const handSelectVal = (obj, index) => {
    console.log('obj选择特征----', obj)
    console.log('obj选择特征值----', obj.value, obj.ruleType)

    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []
    
    // 创建新对象，避免直接修改原对象
    if (newValue[index]) {
      newValue[index] = {
        ...newValue[index],
        columnValue: obj.value,
        columnValueType: obj.ruleType
      }
    }
    
    onChange(newValue)
  }

  const addRow = (onChange, add, value, index) => {
    if (index !== undefined) {
      add({ columnName: undefined, columnValue: undefined }, index + 1)
    } else {
      add()
    }
    
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []
    
    if (!newValue[index + 1]) {
      newValue[index + 1] = { columnName: undefined, columnValue: undefined }
    }
  
    onChange(newValue)
  }
  
  const removeRow = (onChange, remove, field, value, index) => {
    remove(field.name)
    
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []
    
    // 使用splice删除指定下标的元素
    if (newValue && newValue.length > 0) {
      newValue.splice(index, 1)
    }
    
    onChange(newValue)
  }
  
  const tableView = () => {
    return (
      <Form.List name={[recordKey, 'blackColumns']} initialValue={value || []}>
        {(fields, { add, remove }) => {
          return (
            <>
              {fields?.map((field, index) => (
                <Row key={field.key}>
                  <Col span={6} className="mr5">
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnName']}
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <Select
                        placeholder="请选择"
                        showSearch
                        onChange={(val) => handSelectName(val, index)}>
                        {tableList?.map((colItem) => (
                          <Option key={colItem.key} value={colItem.value}>
                            {colItem.label}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={13}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnValue']}
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <LeftInput
                        placeholder="请选择左值(特征、属性、指标)"
                        attrFeature={attrFeature}
                        onChange={(val) => handSelectVal(val, index)}
                      />
                    </Form.Item>
                  </Col>
                  <Col>
                    {index > 0 && (
                      <Button
                        type="primary"
                        danger
                        onClick={() => removeRow(onChange, remove, field, value, index)}
                        icon={<MinusCircleOutlined />}
                        className="mr10 ml10"
                      />
                    )}
                    {index === fields.length - 1 && (
                      <Button
                        type="primary"
                        onClick={() => addRow(onChange, add, value, index)}
                        className="ml10"
                        icon={<PlusCircleOutlined />}
                      />
                    )}
                  </Col>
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

export default BlackList
