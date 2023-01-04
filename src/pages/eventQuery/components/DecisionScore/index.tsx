import React, { useState } from 'react'
import { Input, Row, Button,InputNumber  } from 'antd'


// const arr:number[] = []
const DecisionScore: React.FC<{
  value?: number[]
  onChange?: (value: number[]) => void
}> = ({ value, onChange }) => {
  const [inputValue, setInputValue] = useState<number[]>(
    value?.length > 0 && value?.length == 2 ? value :[]
  )
  const handleInputChange = (value:number, index: number) => {
  inputValue[index] = value
  setInputValue(inputValue)
  onChange?.(inputValue)
}

  return (
    <Row>
      <Input.Group compact>
        <InputNumber 
          style={{ width: '30%' }}
          defaultValue={value?.[0]}
          onChange={(val) => handleInputChange(val, 0)}
        />
        <Button >TO</Button>
        <InputNumber 
          style={{ width: '30%' }}
          defaultValue={value?.[1]}

          onChange={(val) => handleInputChange(val, 1)}
        />
      </Input.Group>
    </Row>
  )
}

export default DecisionScore
