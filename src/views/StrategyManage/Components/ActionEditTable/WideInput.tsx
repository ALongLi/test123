/*
 * @Author: binbinyu
 * @Date: 2024-11-28 10:29:49
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-05-28 15:41:20
 * @FilePath: \cloudweb\src\views\StrategyManage\Components\ActionEditTable\WideInput.tsx
 * @Description: 
 * Copyright (c) 2024 by ${git_name_email}, All Rights Reserved. 
 */
import React, { useRef, useState, useEffect } from 'react'
import { Col, Row, Select,Form,Checkbox,Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import LeftInput from '@/components/LeftInput'
import './VarInput.ctc.css'

const { Option } = Select

interface IVarParam {
  columnName?: string
  columnValue?: string
  columnValueType?: string
  splitKey?: boolean
}

const WideInput: React.FC<{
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
  
const checkBoxChange = (val:object, index: number) =>{
    const { target } = val || {};
    const { checked } = target || {};
    value[index].splitKey = checked
    console.log('选择的value',value)
    onChange(value)
 
}
  const tableView = () => {
    const { inputs = [] } = tableObj
    return (
      <Form.List name={[recordKey, 'inputs']}>
        {(fields, { add, remove }) => {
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
                        // disabled
                        onChange={(val) => handSelectName(val, index)}>
                        {inputs?.map((colItem: { columnName: React.Key; desc: any }) => (
                          <Option key={colItem.columnName} value={colItem.columnName}>
                            {colItem.columnName+'('+colItem.desc+')' }
                           
                           
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'columnValue']}
                    
                      rules={[{ required: true, message: '此项为必填项' }]}
                      >
                      <LeftInput
                        attrFeature={attrFeature}
                        
                        onChange={(val: any) => handSelectVal(val, index)}
                      />
                    </Form.Item>
                  </Col>   
                  { field.key === 0 && (
                    <>
                     <Col>
                      <Form.Item
                          {...field}
                          name={[field.name, 'splitKey']}>
                        <Checkbox 
                          defaultChecked={columnsData?.[index].splitKey}
                          style={{marginLeft:'10px',marginTop:"2px",verticalAlign:'middle'}}
                          onChange={(val) => checkBoxChange(val, index)}></Checkbox>
                        </Form.Item>
                      </Col>
                      <Col  >
                       
                      <Tooltip title="勾选后将按照list格式拆分为多条">
                          <div 
                            style={{marginLeft:'2px',marginTop:"5px",verticalAlign:'middle',cursor:'pointer'}}
                          >
                            <span style={{marginRight:'2px'}}>拆</span>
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
