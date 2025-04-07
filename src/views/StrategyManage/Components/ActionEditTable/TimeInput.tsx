import { Input, Popover, Row, Select, Tooltip } from 'antd'
import React, { useState } from 'react'
const { Option } = Select

const ParamList: React.FC<{
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean,
  isDelete?: string
}> = ({ value, onChange, disabled,isDelete }) => {
  console.log("values--ttl",value)
  let unit = '', realVal = '';
  const  list = ['MI', 'mi', 'HH', 'hh'];
 
 
  if(value && list.some(item => value?.includes(item))){
    unit = value?.slice(-2)
    realVal = value?.slice(0, -2) || ''
  }else{
    unit = value?.slice(-1) || 'd'
    realVal = value?.slice(0, -1) || ''
  }
  
  if (value == '-1d') {
    unit = value
    realVal = ''
  }
  const [inputValue, setInputValue] = useState<string[]>([realVal, unit])
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    inputValue[0] = e.target.value
    setInputValue(inputValue)
    onChange?.(inputValue.join(',').replace(',', ''))
    // onChange?.(inputValue)
  }

  const handleInputConfirm = () => {
    onChange?.(inputValue.join(',').replace(',', ''))
    // onChange?.(inputValue)
  }
  const handSelect = (val: string) => {
    let arr = []
    if (val == '-1d') {
      arr = ['', '-1d']
      setInputValue(['', '-1d'])
    } else {
      arr = [inputValue[0], val]
      setInputValue([inputValue[0], val])
    }
    setInputValue(arr)
    onChange?.(arr.join(',').replace(',', ''))
  }
  const selectAfter = (
    <Tooltip
      placement="topLeft"
      title={
        <>
          <div>
            决策操作设置名单永久有效期(代表截止时间为2099-12-31 23:59:59)，
            <br />{' '}
            若对应为counter名单库，在counter名单库下线之前，同步到counter名单库时永久对应有效期为50年(适配现counter名单库支持的最大时间)
          </div>
        </>
      }>
      <Select
        defaultValue="d"
        value={inputValue[1]}
        disabled={disabled || isDelete === 'isDelete'}
        className="edit_form_time"
        onChange={handSelect}>
        <Option value="mi">分</Option>
        <Option value="hh">时</Option>
        <Option value="d">天</Option>
        <Option value="m">月</Option>
        <Option value="y">年</Option>
        <Option value="-1d">永久</Option>
      </Select>
    </Tooltip>
  )
  return (
    <Row>
      <Input
        onChange={handleInputChange}
        value={inputValue[0]}
        disabled={inputValue[1] == '-1d' || disabled || isDelete === 'isDelete'}
        addonAfter={selectAfter}
        onBlur={handleInputConfirm}
        defaultValue=""
      />
    </Row>
  )
}

export default ParamList
