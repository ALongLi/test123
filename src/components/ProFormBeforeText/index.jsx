import { platform, platformEnum } from '@/utils'
import ProForm from '@ant-design/pro-form'
import { Badge, Checkbox, Col, Input, Row, Tag, Tooltip, Tree } from 'antd'
import React from 'react'

function BeforeText({ onChange, value, ...props }) {
  const addonBefore = props?.addonBefore
  return (
    <Input
      value={value?.substring(addonBefore?.length) || ''}
      placeholder={props.placeholder}
      {...props}
      onChange={(e) => onChange(addonBefore + e.target.value)}
    />
  )
}

export default function ProFormBeforeText({ fieldProps = {}, ...props }) {
  fieldProps.addonBefore = platform == platformEnum.TENANT ? 'sys_' : fieldProps.addonBefore
  return (
    <>
      <ProForm.Item {...props}>
        <BeforeText {...props} placeholder={props.placeholder} {...fieldProps}></BeforeText>
      </ProForm.Item>
    </>
  )
}
