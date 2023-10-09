import React, { useRef, useState, useEffect } from 'react'
import { Col, Row, Select, Checkbox,Form } from 'antd'
// import ProForm, { ProFormText, ProFormSelect } from '@ant-design/pro-form'
// import { DeleteOutlined } from '@ant-design/icons'
// import { deepClone } from '@/util'
import LeftInput from '@/components/LeftInput'
import './VarInput.ctc.css'
import { CheckboxChangeEvent } from 'antd/lib/checkbox'

const { Option } = Select

interface IVarParam {
  columnName?: string
  columnValue?: string
  columnValueType?: string
  splitKey?: boolean
}

const VariableInput: React.FC<{
  value?: IVarParam[]
  onChange?: (value: IVarParam[]) => void
  tableObj: any
  recordKey: string
  attrFeature:any
  columnsData: any
}> = ({ value, onChange, tableObj, recordKey,attrFeature ,columnsData}) => {
  const handSelectVal = (obj: { value: string; ruleType: string }, index: number) => {
    value[index].columnValue = obj.value
    value[index].columnValueType = obj.ruleType
    onChange(value)
  }
  const handSelectName = (val: string, index: number) => {
    value[index].columnName = val
    onChange(value)
  }
const checkBoxChange = (val: CheckboxChangeEvent, index: number) =>{

     console.log("value---",val,index)
    const { target } = val || {};
    const { checked } = target || {};
    console.log("checked---",checked)
    value[index].splitKey = checked
    onChange(value)
   
 }
  const tableView = () => {
    console.log("tableObj---",tableObj)
    console.log("columnsData--",columnsData)
    const { columns = [] } = tableObj
    console.log("columns编辑时实时变量--",columns)
    return (
      <Form.List name={[recordKey, 'columns']}>
        {(fields, { add, remove }, { errors }) => {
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
                        {columns?.map((colItem: { name: React.Key; comment: any }) => (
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
                        onChange={(val: any) => handSelectVal(val, index)}
                      />
                    </Form.Item>
                  </Col>
                  {value[index].columnName == 'data_key' && (
                    <>
                     <Col>
                      <Form.Item
                          {...field}
                          name={[field.name, 'splitKey']}>
                        <Checkbox 
                          defaultChecked={columnsData[index].splitKey}
                          style={{marginLeft:'10px',marginTop:"2px",verticalAlign:'middle'}}
                          onChange={(val) => checkBoxChange(val, index)}></Checkbox>
                        </Form.Item>
                      </Col>
                      <Col  >
                        <div style={{marginLeft:'2px',marginTop:"10px",verticalAlign:'middle'}}>拆</div>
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
