/*
 * @Author: binbinyu
 * @Date: 2024-11-28 10:29:49
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-02-10 15:30:00
 * @FilePath: \cloudweb\src\views\StrategyManage\Components\ActionEditTable\MerchatInput.jsx
 * @Description: 
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */
import React from 'react'
import { Col, Row, Select, Form } from 'antd'
import LeftInput from '@/components/LeftInput'
import './VarInput.ctc.css'

const { Option } = Select

const MerchatInput = ({ value, onChange, params, recordKey, attrFeature }) => {
  const handSelectVal = (obj, index) => {
    console.log('obj选择特征----', obj)
    console.log('obj选择特征值----', obj.value, obj.ruleType)

    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []
    
    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      columnValue: obj.value,
      columnValueType: obj.ruleType
    }
    
    onChange(newValue)
  }

  const handSelectName = (val, index) => {
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []
    
    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      columnName: val
    }
    
    onChange(newValue)
  }

  const tableView = () => {
    return (
      <Form.List name={[recordKey, 'columns']}>
        {(fields) => {
          return (
            <>
              {fields?.map((field, index) => (
                <Row key={field.key}>
                  <Col span={11} className="mr5">
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnName']}
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <Select
                        placeholder="请选择"
                        showSearch
                        disabled
                        onChange={(val) => handSelectName(val, index)}
                        options={params}>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={11}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnValue']}
                      rules={[
                        {
                          required: true,
                          message: '此项为必填项',
                        },
                      ]}>
                      <LeftInput
                        attrFeature={attrFeature}
                        onChange={(val) => handSelectVal(val, index)}
                      />
                    </Form.Item>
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

export default MerchatInput
