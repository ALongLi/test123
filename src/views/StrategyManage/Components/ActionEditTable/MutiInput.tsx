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
  order_id?: string
  event_id?: string
  risk_level?: string
  biz_line?:string
  risk_label?:string
}

const MutiInput: React.FC<{
  value?: IVarParam[]
  onChange?: (value: IVarParam[]) => void
    recordKey: string
    enumData:any
}> = ({ value, onChange, params, recordKey,enumData }) => {
 
const InputValue = (e,key,value,name) =>{
     // 在输入框值发生变化时更新表单数据
     const newValue = { ...value };
     newValue[enumData[key]?.value] = e.target.value;
     onChange(newValue);
}

  const tableView = () => {
    return (
             <Form.List
              initialValue={Array.from({ length: 5 }, () => ({ value: '' }))}
              name="extDataMap"
            >
              {(fields, { add }) => (
                <>
                  {fields.map(({ key, name, fieldKey }) => (
                    <div key={key}>
                      <Form.Item
                        {...name}
                        fieldKey={fieldKey}
                        label={enumData[key]?.label}
                      >
                        {/* <ProFormText
                          placeholder={`请输入${enumData[key]?.desc}`}
                          onChange={(e) =>InputValue(e,key,value,name)}
                          // onValuesChange={(e) =>InputValue(e,key,value,name)}
                        /> */}
                        <Input
                          placeholder={`请输入${enumData[key]?.desc}`}
                           onChange={(e) =>InputValue(e,key,value,name)}
                        />
                      </Form.Item>
                    </div>
                  ))}
                </>
              )}
            </Form.List>
    )
  }

  return <div className="dimensions_form">{tableView()}</div>
}

export default MutiInput
