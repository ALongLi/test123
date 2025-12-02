import React, { useEffect, useState } from 'react'
import { Input, Row, Button, InputNumber, Space } from 'antd'

const DecisionScore: React.FC<{
  value: number[] | string[]
  onChange?: (value: number[] | string[]) => void
}> = ({ value, onChange }) => {
  const [inputValue, setInputValue] = useState<number[] | string[]>(
    value?.length > 0 && value?.length == 2 ? value : ['', '']
  )

  const handleInputChange = (value: number | string, index: number) => {
    inputValue[index] = value?.toString() || '' //避免当值为0时，显示为''
    setInputValue(inputValue)
    onChange?.(inputValue)
  }

  useEffect(() => {
    const formatVal = value?.length > 0 && value?.length == 2 ? value : ['', '']
    setInputValue(formatVal)
  }, [value])

  return (
    <Row>
      <Space.Compact>
        <InputNumber
          style={{ width: '30%' }}
          value={inputValue?.[0]}
          onChange={(val) => handleInputChange(val, 0)}
        />
        <Button>TO</Button>
        <InputNumber
          style={{ width: '30%' }}
          value={inputValue?.[1]}
          onChange={(val) => handleInputChange(val, 1)}
        />
      </Space.Compact>
    </Row>
  )
}

export default DecisionScore
