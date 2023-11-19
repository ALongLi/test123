import React, { useRef, useState, useEffect } from 'react'
import { Col, Row, Select,Form, Input } from 'antd'
// import ProForm, { ProFormText, ProFormSelect } from '@ant-design/pro-form'
// import { DeleteOutlined } from '@ant-design/icons'
// import { deepClone } from '@/util'
import LeftInput from '@/components/LeftInput'
import './VarInput.ctc.css'


const { Option } = Select

interface IVarParam {
  columnName?: string
  columnValue?: string
  columnValueType?: string
}

const AutoMatic: React.FC<{
  value?: IVarParam[]
  onChange?: (value: IVarParam[]) => void
  tableList: any
  recordKey: string
  attrFeature:any
  columnsData: any
  blackTypeList:any
}> = ({ value, onChange, tableList, recordKey,attrFeature ,blackTypeList,columnsData}) => {
  // 前一项的key选择
  const handSelectName = (val: string, index: number) => {
    value[index].columnName = val
    console.log("value222---",value)
    onChange(value)
  }
 // 后一项的value选择
  const handSelectVal = (obj: { value: string; ruleType: string }, index: number) => {
    value[index].columnValue = obj.value
    value[index].columnValueType = obj.ruleType
    
    console.log("value111---",value)

    onChange(value)
  }

  // 录黑类型选择
  const handBlackSelect = (code: any,val: any, index: number) => {
     value[index].columnValue = code
     value[index].columnValueType = 'RAW'
    
    console.log("value111---",value)

    onChange(value)
  }
  
  const tableView = () => {
  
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
                       
                        
                        disabled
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
                    {(value[index].columnName == 'blackRemark' || 
                      value[index].columnName == 'riskLevel'
                      ) ? (
                         <Form.Item
                         {...field}
                         name={[field.name, 'columnValue']}
                         rules={[{ required: true, message: '此项为必填项' }]}>
                          <Input 
                            
                             placeholder={`${(value[index].columnName == 'blackRemark')? '黑名单备注':'黑名单分值如195、196'}`}
                             onChange={(e: any) =>{
                                

                                value[index].columnValue = e?.target?.value;
                                value[index].columnValueType = 'SCRIPT'
                                onChange(value);
                           }}
                         // defaultValue={}
                          />
                       </Form.Item>
                    ) :  value[index].columnName == 'blackType' ? (
                      // 录黑类型
                      <Form.Item
                         {...field}
                         name={[field.name, 'columnValue']}
                         rules={[{ required: true, message: '此项为必填项' }]}>
                            <Select
                                placeholder="请选择录黑类型"
                                onChange={(code,val) => handBlackSelect(code,val, index)}>
                              {blackTypeList?.map((colItem: {key:React.Key; value: any; label: any }) => (
                                <Option key={colItem.key} value={colItem.value}>
                                  { colItem.label}
                                </Option>
                              ))}
                            </Select>
                       </Form.Item>
                    ) : 
                    (
                      <Form.Item
                      {...field}
                      name={[field.name, 'columnValue']}
                      
                      rules={[{ required: true, message: '此项为必填项' }]}>
                      <LeftInput
                       placeholder="左值(特征、属性、指标)"
                        attrFeature={attrFeature}
                        onChange={(val: any) => handSelectVal(val, index)}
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
