import React, { useRef, useState, useEffect } from 'react'
import { Col, Row, Select, Tooltip, Input, Form } from 'antd'
import ProForm, { ProFormText, ProFormSelect } from '@ant-design/pro-form'
import { DeleteOutlined } from '@ant-design/icons'
import { deepClone } from '@/utils'
import LeftInput from '@/components/LeftInput'
import { getAttrFeature } from '@/services/graph'
import './VarInput.ctc.css'

const { Option } = Select

interface IVarParam {
  columnName?: string
  columnValue?: string
  columnValueType?: string
}

const VariableInput: React.FC<{
  value?: IVarParam[]
  onChange?: (value: IVarParam[]) => void
  tableObj: any
    recordKey: string
    attrFeature:any
}> = ({ value, onChange, tableObj, recordKey,attrFeature }) => {
  const handSelectVal = (obj, index) => {
    value[index].columnValue = obj.value
    value[index].columnValueType = obj.ruleType
    onChange(value)
  }
  const handSelectName = (val, index) => {
    value[index].columnName = val
    onChange(value)
  }
  const tableView = () => {
    const { columns = [] } = tableObj
    return (
      <Form.List name={[recordKey, 'columns']}>
        {(fields, { add, remove }, { errors }) => {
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
                        onChange={(val) => handSelectName(val, index)}>
                        {columns?.map((colItem) => (
                          <Option key={colItem.name} value={colItem.name}>
                            {colItem.comment || colItem.name}
                            {value[index].columnName == 'data_key'?'(主键)':''}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={11}>
                    {/* <Form.Item
                               {...field} 
                      name="columnValue"
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <LeftInput/>
                    </Form.Item> */}

                    <Form.Item
                      {...field}
                      name={[field.name, 'columnValue']}
                      //列表为data_key时必填，其它不必填
                      rules={[
                        {
                          required: value[index].columnName == 'data_key' ? true : false,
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

export default VariableInput
