import React, { useState } from 'react'
import { Input, Col, Row } from 'antd'
import { cloneDeep } from 'lodash-es'
const { TextArea } = Input
type ParamListProps = {
  dataType: string
  paramDesc: string
  paramName: string
  paramValue: string
  valueType: string
  value?: string
}
const ParamList: React.FC<{
  value: Array<ParamListProps>
  onChange: (value: any[]) => void
  inputParams: Array<ParamListProps>
}> = ({ value, onChange, inputParams }) => {
  const [inputValue, setInputValue] = useState<Array<ParamListProps>>(
    value?.length == inputParams?.length ? value : inputParams
  )
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>, index: number) => {
    inputValue[index].value = e.target.value
    setInputValue(inputValue)
    onChange?.(cloneDeep(inputValue))
  }

  const handleInputConfirm = () => {
    onChange?.(inputValue)
  }

  return (
    <Row>
      {(inputParams || []).map((item, index) => (
        <Col span={24} key={item.paramName} style={{ marginBottom: '10px' }}>
          <span style={{ width: '100%', display: 'inline-block' }}>{item.paramName}:</span>
          {/* <TextArea placeholder="Autosize height based on content lines" autoSize /> */}

          <TextArea
            // size="small"
            style={{ width: '90%' }}
            defaultValue={inputValue[index]?.value}
            // value={inputValue[index]?.value}
            onChange={(val) => handleInputChange(val, index)}
            onBlur={handleInputConfirm}
            onPressEnter={handleInputConfirm}
            rows={4}
          />
        </Col>
      ))}
    </Row>
  )
}

export default ParamList
