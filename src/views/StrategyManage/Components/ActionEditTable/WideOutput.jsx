/*
 * @Author: binbinyu
 * @Date: 2025-07-17 17:13:27
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-12-12 10:33:26
 * @FilePath: \cloudweb\src\views\StrategyManage\Components\ActionEditTable\WideOutput.jsx
 * @Description: 
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved. 
 */
/*
 * @Author: binbinyu
 * @Date: 2025-04-03 17:08:12
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-12-12 10:28:46
 * @FilePath: \cloudweb\src\views\StrategyManage\Components\ActionEditTable\WideOutput.jsx
 * @Description: 
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved. 
 */
import React from 'react'
import { Col, Row, Select, Form, Input } from 'antd'
import LeftInput from '@/components/LeftInput'
import './VarInput.ctc.css'
import { ProFormDependency } from '@ant-design/pro-form'

const { Option } = Select

const WideOutput = ({ value, onChange, tableObj, recordKey, attrFeature, isDelete }) => {
  const handSelectVal = (obj, index) => {
    console.log('obj选择特征出参----', obj)
    
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []
    
    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      columnValue: obj.value,
      columnValueType: obj.ruleType
    }
    console.log('value选择特征出参----', newValue)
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

  const handSelectType = (val, index) => {
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []
    
    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      outputType: val,
      columnValueType: val === 'constant' ? 'RAW' : newValue[index].columnValueType,
      columnValue: ''
    }

    onChange(newValue)
  }

  const handInputVal = (e, index) => {
    const val = e.target.value
    
    // 创建新数组，避免直接修改原数组
    const newValue = Array.isArray(value) ? [...value] : []
    
    // 创建新对象，避免直接修改原对象
    newValue[index] = {
      ...newValue[index],
      columnValue: val,
      columnValueType: 'RAW'
    }
    
    onChange(newValue)
  }

  const tableView = () => {
    const { outputs = [] } = tableObj
    return (
      <Form.List name={[recordKey, 'outputs']}>
        {(fields) => {
          return isDelete !== 'isDelete' ? (
            <>
              {fields?.map((field, index) => (
                <Row key={field.key}>
                  <Col span={8} className="mr5">
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnName']}
                      rules={[{ required: false, message: '此项为必填项' }]}>
                      <Select
                        placeholder="请选择"
                        showSearch
                        disabled={isDelete === 'isDelete'}
                        onChange={(val) => handSelectName(val, index)}>
                        {outputs?.map((colItem) => (
                          <Option key={colItem.columnName} value={colItem.columnName}>
                            {colItem.columnName + '(' + colItem.desc + ')'}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={3} className="mr5">
                    <Form.Item
                      {...field}
                      name={[field.name, 'outputType']}
                      rules={isDelete === 'isDelete' ? [{ required: false }] : [{ required: true, message: '此项为必填项' }]}>
                      <Select
                        placeholder="请选择"
                        showSearch
                        options={[
                          {
                            label: '变量',
                            value: 'variable',
                          },
                          {
                            label: '常量',
                            value: 'constant',
                          },
                        ]}
                        onChange={(val) => handSelectType(val, index)}
                        disabled={isDelete === 'isDelete'}>
                      </Select>
                    </Form.Item>
                  </Col>

                  <Col span={12}>
                    <ProFormDependency name={[[recordKey, 'outputs', field.name]]}>
                      {({ ...rest }) => {
                        const type = rest[recordKey]['outputs'][field.name]['outputType']
                        if (type === 'variable') {
                          return (
                            <Form.Item
                              {...field}
                              name={[field.name, 'columnValue']}>
                              <LeftInput
                                attrFeature={attrFeature}
                                onChange={(val) => handSelectVal(val, index)}
                                disabled={isDelete === 'isDelete'}
                              />
                            </Form.Item>
                          )
                        } else {
                          return (
                            <Form.Item
                              {...field}
                              name={[field.name, 'columnValue']}>
                              <Input
                                placeholder="请输入常量值"
                                onChange={(e) => handInputVal(e, index)}
                                disabled={isDelete === 'isDelete'}
                              />
                            </Form.Item>
                          )
                        }
                      }}
                    </ProFormDependency>
                  </Col>
                </Row>
              ))}
            </>
          ) : ('')
        }}
      </Form.List>
    )
  }

  return <div className="dimensions_form">{tableView()}</div>
}

export default WideOutput

