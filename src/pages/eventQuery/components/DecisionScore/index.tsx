import React, { useEffect, useState } from 'react'
import { Input, Row, Button, InputNumber, Space } from 'antd'

// const arr:number[] = []
const DecisionScore: React.FC<{
  value: number[] | string[]
  onChange?: (value: number[] | string[]) => void
}> = ({ value, onChange }) => {
  const [inputValue, setInputValue] = useState<number[] | string[]>(()=>{
    const newValue = value?.length > 0 && value?.length == 2 ? value : ['', '']
    return newValue
  })
  const handleInputChange = (value: number | string, index: number) => {
    const newInputValue: any = [...inputValue];
    newInputValue[index] = typeof value === 'number' ? value.toString() : value || ''
    setInputValue(newInputValue)
    onChange?.(newInputValue)
  }
  useEffect(() => {
    const formatVal: any[] = value?.length > 0 && value?.length == 2 ? value : ['', '']

    setInputValue([...formatVal])
  }, [value])
  return (
    <Row>
      <Space.Compact>
        {/* {inputValue?.[0]} */}
        <InputNumber
          style={{ width: '30%' }}
          // defaultValue={value?.[0]}
          value={inputValue?.[0]}
          onChange={(val) => handleInputChange(val, 0)}
        />
        <Button>TO</Button>
        {/* {inputValue?.[1]} */}
        <InputNumber
          style={{ width: '30%' }}
          // defaultValue={value?.[1]}
          value={inputValue?.[1]}
          onChange={(val) => handleInputChange(val, 1)}
        />
      </Space.Compact>
    </Row>
  )
}

export default DecisionScore
