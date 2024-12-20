import React, { useRef, useState, useEffect } from 'react'
import { Col, Row, Select, Form, Input } from 'antd'
import LeftInput from '@/components/LeftInput'
import './VarInput.ctc.css'
import { ProFormDependency } from '@ant-design/pro-form'

const { Option } = Select

interface IVarParam {
  columnName?: string
  columnValue?: string
  columnValueType?: string
  splitKey?: boolean
}

const WideOutput: React.FC<{
  value?: IVarParam[]
  onChange?: (value: IVarParam[]) => void
  tableObj: any
  recordKey: string
  attrFeature: any
  columnsData: any
}> = ({ value, onChange, tableObj, recordKey, attrFeature, columnsData }) => {
  const handSelectVal = (obj: { value: string; ruleType: string }, index: number) => {
    value[index].columnValue = obj.value
    value[index].columnValueType = obj.ruleType
    onChange(value)
  }
  const handSelectName = (val: string, index: number) => {
    value[index].columnName = val
    onChange(value)
  }

  const handSelectType = (val: string, index: number) => {
    value[index].outputType = val
    if (val == 'constant') {
      value[index].columnValueType = 'RAW'
    }
    value[index].columnValue = ''

    onChange(value)
  }

  const handInputVal = ({ target: { value: val }, index: number }) => {
    value[index].columnValue = val
    value[index].columnValueType = 'RAW'
    onChange(value)
  }
  const tableView = () => {
    const { outputs = [] } = tableObj
    return (
      <Form.List name={[recordKey, 'outputs']}>
        {(fields, { add, remove }, { errors }) => {
          return (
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
                        // disabled
                        onChange={(val) => handSelectName(val, index)}>
                        {outputs?.map((colItem: { columnName: React.Key; desc: any }) => (
                          <Option key={colItem.columnName} value={colItem.columnName}>
                            {colItem.columnName + '(' + colItem.desc + ')'}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={4} className="mr5">
                    <Form.Item
                      {...field}
                      name={[field.name, 'outputType']}
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <Select
                        placeholder="请选择"
                        showSearch
                        // disabled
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
                        onChange={(val) => handSelectType(val, index)}></Select>
                    </Form.Item>
                  </Col>

                  <Col span={11}>
                    <ProFormDependency name={[[recordKey, 'outputs', field.name]]}>
                      {({ ...rest }) => {
                        const type = rest[recordKey]['outputs'][field.name]['outputType']
                        if (type == 'variable') {
                          return (
                            <Form.Item
                              {...field}
                              name={[field.name, 'columnValue']}
                              rules={[{ required: true, message: '此项为必填项' }]}>
                              <LeftInput
                                attrFeature={attrFeature}
                                onChange={(val: any) => handSelectVal(val, index)}
                              />
                            </Form.Item>
                          )
                        } else {
                          return (
                            <Form.Item
                              {...field}
                              name={[field.name, 'columnValue']}
                              rules={[{ required: true, message: '此项为必填项' }]}>
                              <Input
                                placeholder="请输入常量值"
                                onChange={(val: any) => handInputVal(val, index)}
                              />
                            </Form.Item>
                          )
                        }
                        debugger
                      }}
                    </ProFormDependency>
                  </Col>
                  {/* <Col span={11}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnValue']}
                      rules={[{ required: false, message: '此项为必填项' }]}>
                      <LeftInput
                        attrFeature={attrFeature}
                        onChange={(val: any) => handSelectVal(val, index)}
                      />
                    </Form.Item>
                  </Col> */}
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

export default WideOutput
