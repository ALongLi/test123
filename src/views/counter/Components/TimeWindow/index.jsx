import React, { useState } from 'react'
import { Input, Select } from 'antd'
import { connect } from 'react-redux'
const { Option } = Select

const Index = ({ value = {}, onChange, counterTimeEnum2 = [] }) => {
  const [number, setNumber] = useState(0)
  const [currency, setCurrency] = useState('')

  const triggerChange = (changedValue) => {
    onChange?.({
      number,
      currency,
      ...value,
      ...changedValue,
    })
  }

  const onNumberChange = (e) => {
    const newNumber = parseInt(e.target.value || '0', 10)

    if (Number.isNaN(number)) {
      return
    }

    if (!('number' in value)) {
      setNumber(newNumber)
    }

    triggerChange({
      number: newNumber,
    })
  }

  const onCurrencyChange = (newCurrency) => {
    if (!('currency' in value)) {
      setCurrency(newCurrency)
    }

    triggerChange({
      currency: newCurrency,
    })
  }

  return (
    <span>
      <Input
        type="text"
        value={value.timeWindow || number}
        onChange={onNumberChange}
        style={{
          width: 100,
        }}
      />
      <Select
        value={value.timeUtil || currency}
        style={{
          width: 80,
          margin: '0 8px',
        }}
        options={counterTimeEnum2}
        onChange={onCurrencyChange}></Select>
    </span>
  )
}
function mapStateToProps(state) {
  const {
    counter: { counterTimeEnum2 },
  } = state.common
  return { counterTimeEnum2 }
}
export default connect(mapStateToProps)(Index)
// export default Index
