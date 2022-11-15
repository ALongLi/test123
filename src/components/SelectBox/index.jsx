import React from 'react'
import { Select } from 'antd'
const { Option } = Select

export const SelectBox = (props) => {
  let { value, onChange, defaultValue, onSelect, placeholder = '' } = props
  let style = !!props?.style ? props.style : { width: '100%' }
  let optionList = ''

  if (!!props?.options) {
    optionList = props.options.map((item, index) => {
      return (
        <Option key={item.key} value={item.value}>
          {item.desc}
        </Option>
      )
    })
  }

  return (
    <Select
      className='selectBox'
      loading={props.loading ? props.loading : false}
      showArrow
      allowClear={props.allowClear != undefined ? props.allowClear : true}
      mode={props.mode || null}
      showSearch
      style={style}
      placeholder={placeholder}
      optionFilterProp="children"
      onChange={onChange}
      onSelect={onSelect}
      disabled={props.disabled || false}
      defaultValue={defaultValue}
      value={value}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      onSearch={props.onSearch}
      filterOption={(input, option) =>
        option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
      }>
      {optionList}
    </Select>
  )
}
