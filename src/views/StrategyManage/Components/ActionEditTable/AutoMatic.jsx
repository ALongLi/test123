/*
 * @Author: binbinyu
 * @Date: 2024-11-28 10:29:49
 * @LastEditors: binbinyu
 * @LastEditTime: 2026-02-10 15:30:00
 * @FilePath: \cloudweb\src\views\StrategyManage\Components\ActionEditTable\AutoMatic.jsx
 * @Description:
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved.
 */
import React from 'react'
import { Col, Row, Select, Form, Input } from 'antd'
import LeftInput from '@/components/LeftInput'
// import './VarInput.ctc.css'

const { Option } = Select

const AutoMatic = ({
  value,
  onChange,
  tableList,
  recordKey,
  attrFeature,
  blackTypeList,
  columnsData,
}) => {
  // 前一项的key选择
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

  // 后一项的value选择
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

  // 录黑类型选择
  const handBlackSelect = (code, val, index) => {
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []

    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      columnValue: code,
      columnValueType: 'RAW',
    }

    onChange(newValue)
  }

  // Input 输入变化
  const handleInputChange = (e, index) => {
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []

    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      columnValue: e?.target?.value,
      columnValueType: 'SCRIPT',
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
                  <Col span={10} className="mr5">
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnName']}
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <Select disabled onChange={(val) => handSelectName(val, index)}>
                        {tableList?.map((colItem) => (
                          <Option key={colItem.key} value={colItem.value}>
                            {colItem.label}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={11}>
                    {value?.[index]?.columnName === 'blackRemark' ||
                    value?.[index]?.columnName === 'riskLevel' ? (
                      <Form.Item
                        {...field}
                        name={[field.name, 'columnValue']}
                        rules={[{ required: true, message: '此项为必填项' }]}>
                        <Input
                          placeholder={`${
                            value?.[index]?.columnName === 'blackRemark'
                              ? '黑名单备注'
                              : '黑名单分值如195、196'
                          }`}
                          onChange={(e) => handleInputChange(e, index)}
                        />
                      </Form.Item>
                    ) : value?.[index]?.columnName === 'blackType' ? (
                      // 录黑类型
                      <Form.Item
                        {...field}
                        name={[field.name, 'columnValue']}
                        rules={[{ required: true, message: '此项为必填项' }]}>
                        <Select
                          placeholder="请选择录黑类型"
                          onChange={(code, val) => handBlackSelect(code, val, index)}>
                          {blackTypeList?.map((colItem) => (
                            <Option key={colItem.key} value={colItem.value}>
                              {colItem.label}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    ) : (
                      <Form.Item
                        {...field}
                        name={[field.name, 'columnValue']}
                        rules={[{ required: true, message: '此项为必填项' }]}>
                        <LeftInput
                          placeholder="左值(特征、属性、指标)"
                          attrFeature={attrFeature}
                          onChange={(val) => handSelectVal(val, index)}
                        />
                      </Form.Item>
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

export default AutoMatic
