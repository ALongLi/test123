import React from 'react'
import { Input } from 'antd'
import { onInputValueChange } from './service'

import './index.scss'
import './index.ctc.css'

/**
 * @author ziqian.wang
 * @since 2021/10/15
 */
export const NameSpace = (props) => {
  let { onChange, value } = props

  return (
    <span className="fww">
      <Input
        placeholder="分组名"
        style={{ width: '40%', marginRight: '3%' }}
        defaultValue={value ? value.namespace : ''}
        onChange={(e) => onInputValueChange(e.target.value, 'namespace', value, onChange)}
      />
      <Input
        placeholder="分组描述"
        style={{ width: '40%', marginRight: '2%' }}
        defaultValue={value ? value.desc : ''}
        onChange={(e) => onInputValueChange(e.target.value, 'desc', value, onChange)}
      />
    </span>
  )
}
