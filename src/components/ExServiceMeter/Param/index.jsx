import React, { useState, useEffect } from 'react'
import { Input, Select } from 'antd'
import { MinusCircleOutlined, PlusOutlined, PlusCircleOutlined } from '@ant-design/icons'

import { SelectBox } from '@/components/SelectBox'
import { getRequest } from '@/config/request'
import { isShow, onInputValueChange } from './service'

import './index.scss'
import './index.ctc.css'

/**
 * @author ziqian.wang
 * @since 2021/10/18
 */
export const Param = (props) => {
  let { onChange, value = {}, add, remove, field, index, localOpt = false } = props
  let [show, setShow] = useState(isShow(value.dataType))

  var defaultMeterParamDataTypeOptions = [
    { key: 'STRING', value: 'STRING', desc: 'STRING' },
    { key: 'DOUBLE', value: 'DOUBLE', desc: 'DOUBLE' },
    { key: 'LONG', value: 'LONG', desc: 'LONG' },
    { key: 'BOOLEAN', value: 'BOOLEAN', desc: 'BOOLEAN' },
    { key: 'Map', value: 'MAP', desc: 'MAP' },
  ]
  // let [meterParamDataTypeOptions, setMeterParamDataTypeOptions] = useState(
  //   defaultMeterParamDataTypeOptions
  // )
  let [paramName, setParamName] = useState(value.paramName || '')

  // useEffect(() => {
  //   if (!localOpt) {
  //     // nse 用默认值 不请求后台
  //     // let res = getRequest('configs/ex-service-meter/getMeterParamDataTypeOptions')
  //     // res.then((meterParamDataTypeOptions) =>
  //     //   setMeterParamDataTypeOptions(meterParamDataTypeOptions)
  //     // )
  //   }
  // }, [])

  return (
    <span>
      {/* <span style={{ width: '5%', marginRight: '1%' }}>参数名</span> */}
      <Input
        placeholder="小写字母，数字、下划线组合"
        style={{ width: '19%', marginRight: '1%' }}
        value={paramName}
        id={"parame_"+ index }
        onChange={(e) =>
          onInputValueChange(e.target.value, 'paramName', value, onChange, setShow, setParamName)
        }
      />
      <span style={{ width: '5%', marginRight: '1%' }}>参数描述</span>
      <Input
      id={"paramDesc_"+ index }
        style={{ width: '19%', marginRight: '1%' }}
        defaultValue={value ? value.paramDesc : ''}
        onChange={(e) => onInputValueChange(e.target.value, 'paramDesc', value, onChange)}
      />
      <span style={{ width: '5%', marginRight: '1%' }}>数据类型</span>
      <SelectBox
        style={{ width: '7%', marginRight: '1%' }}
        options={defaultMeterParamDataTypeOptions}
        defaultValue={value && value.dataType ? value.dataType : ''}
        allowClear={false}
        onChange={(val) => onInputValueChange(val, 'dataType', value, onChange, setShow)}
      />
      {show && (
        <>
          <Input
          id={"fixValues_"+ index }
            style={{ width: '20%' }}
            defaultValue={value ? value.fixValues : ''}
            onChange={(e) => onInputValueChange(e.target.value, 'fixValues', value, onChange)}
          />
          <span className="ml1 cFF0000">（输入多个请用空格分隔）</span>
        </>
      )}
      <div className="dynamic-operate-button ">
        <PlusCircleOutlined onClick={() => add({}, index + 1)} />
        <MinusCircleOutlined onClick={() => remove(field.name)} />
      </div>
    </span>
  )
}
