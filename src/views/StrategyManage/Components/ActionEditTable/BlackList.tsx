import React, { useRef, useState, useEffect } from 'react'
import { Col, Row, Select,Form, Button } from 'antd'
// import ProForm, { ProFormText, ProFormSelect } from '@ant-design/pro-form'
// import { DeleteOutlined } from '@ant-design/icons'
// import { deepClone } from '@/util'
import LeftInput from '@/components/LeftInput'
import './VarInput.ctc.css'
import {
  MinusCircleOutlined,
  PlusCircleOutlined,
  PlusOutlined,
  SyncOutlined,
} from '@ant-design/icons';

const { Option } = Select

interface IVarParam {
  columnName?: string
  columnValue?: string
  columnValueType?: string
}

const BlackList: React.FC<{
  value?: IVarParam[]
  onChange?: (value: IVarParam[]) => void
  tableList: any
  recordKey: string
  attrFeature:any
  columnsData: any
}> = ({ value, onChange, tableList, recordKey,attrFeature ,columnsData}) => {
  // 前一项的key选择
  const handSelectName = (val: string, index: number) => {
    console.log("value666---",value,val)
    value[index]? value[index].columnName = val : ''
    console.log("value222---",value)
    onChange(value)
  }
 // 后一项的value选择
  const handSelectVal = (obj: { value: string; ruleType: string }, index: number) => {
    console.log("value777---",obj,index,value)
    value[index] ? value[index].columnValue = obj.value : ''
    value[index]?  value[index].columnValueType = obj.ruleType :''
    
    console.log("value111---",value)

    onChange(value)
  }

  const addRow = (onChange:any, 
                  add:any, 
                  value: IVarParam[], 
                  index: number) => {
                    console.log("value增加--",value,index)
                   
    if (index != undefined) {
      add({columnName: undefined, columnValue: undefined}, index + 1)
    } else {
      add()
    }
    console.log("value增加222--",value,index)
    if (!value[index+1] ) {
      value[index+1]  = {columnName: undefined, columnValue: undefined}
    }
  
    onChange(value)
  }
  
  const removeRow = (onChange:any, remove:any, field:any, value:any, index: number) => {
    console.log("删除前",value,field,index)
   

    remove(field.name)
    // 使用splice删除指定下标的元素
    if(value && value.length > 0){
       value.splice(index, 1);
    }
    
    // if (!value.conditions) {
    //   value.conditions = []
    // } else {
    //   value.conditions.splice(index, 1)
    // }
    console.log("删除后",value,field,index)
    onChange(value)
  }
  
  
  const tableView = () => {
  
    return (
      <Form.List name={[recordKey, 'blackColumns']}  initialValue={value || []}>
        {(fields, { add, remove }, { errors }) => {
          return (
            <>
              {fields?.map((field, index) => (
                <Row key={field.key}>
                  <Col span={6} className="mr5">
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnName']}
                      // rules={[{ required: true, message: '此项为必填项' }]}
                      >
                      <Select
                        placeholder="请选择"
                        showSearch
                        
                        onChange={(val) => handSelectName(val, index)}>
                        {tableList?.map((colItem: {key:React.Key; value: any; label: any }) => (
                          <Option key={colItem.key} value={colItem.value}>
                            { colItem.label}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={11}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnValue']}
                      
                      // rules={[{ required: true, message: '此项为必填项' }]}
                    >
                      <LeftInput
                       placeholder="请选择左值(特征、属性、指标)"
                        attrFeature={attrFeature}
                        onChange={(val: any) => handSelectVal(val, index)}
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
                         // disabled={isEdit}
                        />
                      )}
                      {index === fields.length - 1  && (
                        <Button
                          type="primary"
                            onClick={() => addRow(onChange, add, value, index)}
                          // disabled={isEdit}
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
