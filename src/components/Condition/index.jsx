/*
 * @Author: ziqian.wang
 * @Date: 2021/8/25
 * @LastEditTime: 2022-09-30
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React, { useState } from 'react'
import { Input, Select } from 'antd'
import { SelectBox } from '@/components/SelectBox'
import {
  field_types,
  value_types,
  predicates,
  modifyValues,
  isShow,
  onInputValueChange,
} from './service'

const { Option } = Select

import './index.scss'
// import './index.ctc.css'

export const Condition = (props) => {
  let { onChange, value, className, disabled = false } = props
  let [show, setShow] = useState(isShow(value))
  value = modifyValues(value, field_types, value_types, predicates)

  return (
    <span className={className}>
      <Input
        className="serialNum"
        style={{ width: '5%', marginRight: '2%' }}
        defaultValue={value ? value.id : ''}
        disabled={disabled}
        onChange={(e) => onInputValueChange(e.target.value, 'id', value, onChange)}></Input>
      <SelectBox
        className="pathType"
        disabled={disabled}
        style={{ width: '7%', marginRight: '2%' }}
        options={field_types}
        allowClear={false}
        defaultValue={value && value.field_type ? value.field_type : field_types[0].value}
        onChange={(val) => onInputValueChange(val, 'field_type', value, onChange)}></SelectBox>
      <Input
        className="path"
        disabled={disabled}
        placeholder="请输入表达式"
        style={{ width: '27%', marginRight: '2%' }}
        defaultValue={value ? value.field_value : ''}
        onChange={(e) =>
          onInputValueChange(e.target.value, 'field_value', value, onChange)
        }></Input>
      <SelectBox
        className="operation"
        disabled={disabled}
        allowClear={false}
        defaultValue={value && value.predicate ? value.predicate : predicates[2].value}
        options={predicates}
        style={{ width: '7%', marginRight: '2%' }}
        onChange={(val) =>
          onInputValueChange(val, 'predicate', value, onChange, setShow)
        }></SelectBox>
      {show && (
        <SelectBox
          className="expectValueType"
          disabled={disabled}
          allowClear={false}
          defaultValue={value && value.values_type ? value.values_type : value_types[0].value}
          options={value_types}
          style={{ width: '7%', marginRight: '2%' }}
          onChange={(val) => onInputValueChange(val, 'values_type', value, onChange)}></SelectBox>
      )}
      {show && (
        <Input
          className="expectValue"
          disabled={disabled}
          placeholder="请输入匹配的值"
          style={{ width: '27%', marginRight: '0%' }}
          defaultValue={value ? value.values_value : ''}
          onChange={(e) =>
            onInputValueChange(e.target.value, 'values_value', value, onChange)
          }></Input>
      )}
    </span>
  )
}
