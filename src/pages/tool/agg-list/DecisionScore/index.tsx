import React, { useEffect, useState } from 'react'
import { Input, Row, Button, InputNumber } from 'antd'

const DecisionScore: React.FC<{
  value: number[] | string[]
  onChange?: (value: number[] | string[]) => void
}> = ({ value, onChange }) => {

  const [inputValue, setInputValue] = useState<number[] | string[]>(
    value?.length > 0 && value?.length == 2 ? value : ['', '']
  )

  const handleInputChange = (value: number | string, index: number) => {
    inputValue[index] = value.toString() || ''  //避免当值为0时，显示为''
    setInputValue(inputValue)
    onChange?.(inputValue)
  }

  

  useEffect(() => {
    const formatVal = value?.length > 0 && value?.length == 2 ? value : ['', '']
    setInputValue(formatVal)
  }, [value])

  return (
    <Row>
      <Input.Group compact>
        <InputNumber
          style={{ width: '30%' }}
          value={inputValue?.[0]}
          formatter={value => Number(value)} //解决inputNumber组件不显示0的问题
          onChange={(val) => handleInputChange(val, 0)}
        />
        <Button>TO</Button>
        <InputNumber
          style={{ width: '30%' }}
          value={inputValue?.[1]}
          formatter={value => Number(value)}
          onChange={(val) => handleInputChange(val, 1)}
        />
      </Input.Group>
    </Row>
  )
}

export default DecisionScore
