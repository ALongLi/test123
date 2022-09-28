import React, { useState } from 'react'
import { Input, Col, Row } from 'antd'
const { TextArea } = Input;

const ParamList: React.FC<{
  value?: any[]
  onChange?: (value: any[]) => void
  inputParams?: any[]
}> = ({ value, onChange, inputParams }) => {

  const [inputValue, setInputValue] = useState<any[]>(value?.length > 0 &&value?.length== inputParams.length? value : inputParams)
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>, index: number) => {
    inputValue[index].value = e.target.value

    setInputValue(inputValue)
    onChange?.(inputValue)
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
            value={inputValue[index]?.value}
            onChange={(val) => handleInputChange(val, index)}
            onBlur={handleInputConfirm}
            onPressEnter={handleInputConfirm}
            autoSize
          />
        </Col>
      ))}
    </Row>
  )
}

export default ParamList
