import React, { useRef, useState, useEffect } from 'react'
import { Input, Form } from 'antd'

import './VarInput.ctc.css'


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
    enumData:any
    newExtDataMap:any
}> = ({ value, onChange,enumData ,newExtDataMap}) => {
  const tableView = () => {
    return (
             <Form.List
              initialValue={Array.from({ length: 5 }, () => ({ values: '' }))}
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
                        <Input
                          placeholder={`请输入${enumData[key]?.desc}`}
                           onChange={(e) =>{
                             // 在输入框值发生变化时更新表单数据
                              const newValue = { ...value };
                              newValue[enumData[key]?.value] = e.target.value;
                              onChange(newValue);
                          }}
                         defaultValue={newExtDataMap[key] ? newExtDataMap[key].value : ''}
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
