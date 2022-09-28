import React from 'react'
import { Select } from 'antd'
const { Option } = Select

export const SelectView = (props) => {
  let style = !!props.style ? props.style : { width: '100%' }
  let optionList = ''

  if (!!props.option) {
    optionList = props.option.map((item, index) => {
      return (
        <Option key={item.key} value={item.value != undefined ? item.value : item.code}>
          {item.desc || item.value}
        </Option>
      )
    })
  }

  return (
    <Select
      loading={props.loading ? props.loading : false}
      showArrow
      allowClear={props.allowClear ? props.allowClear : true}
      mode={props.mode || null}
      showSearch
      style={style}
      placeholder=""
      optionFilterProp="children"
      onChange={(value, option) => {
        props.onChange(value, option)
      }}
      disabled={props.disabled || false}
      defaultValue={props.defaultValue}
      value={props.value || props.defaultValue}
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
