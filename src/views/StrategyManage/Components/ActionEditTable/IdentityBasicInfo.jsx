import React from 'react'
import { Form, Tooltip } from 'antd'
import { InfoCircleOutlined } from '@ant-design/icons'
import AttrFeatureSelect from './AttrFeatureSelect'

const formItemLayout = {
  labelCol: { span: 9 },
  wrapperCol: { span: 15 },
}

/** AttrFeatureSelect 值为 { columnValue, ... }，需校验 columnValue */
const attrFeatureRequired = (message) => ({
  validator: (_, v) => {
    const cv = v && typeof v === 'object' ? v.columnValue : v
    if (cv === undefined || cv === null || cv === '') {
      return Promise.reject(new Error(message))
    }
    return Promise.resolve()
  },
})

const IdentityBasicInfo = ({ recordKey, attrFeature, disabled, value }) => {
  if (disabled) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Form.Item {...formItemLayout} label="用户ID" style={{ marginBottom: 0 }}>
          <span>{value?.uid?.columnValue || '-'}</span>
        </Form.Item>
        <Form.Item
          {...formItemLayout}
          label={
            <span>
              请求平台&nbsp;
              <Tooltip title="枚举值: CTRIP/QUNAR/TRIP/ZHIXING/FIN/TRAINPAL">
                <InfoCircleOutlined style={{ color: '#faad14' }} />
              </Tooltip>
            </span>
          }
          style={{ marginBottom: 0 }}
        >
          <span>{value?.platform?.columnValue || '-'}</span>
        </Form.Item>
        <Form.Item
          {...formItemLayout}
          label={
            <span>
              请求来源&nbsp;
              <Tooltip title="枚举值: PC/APP/H5/miniProgram/system">
                <InfoCircleOutlined style={{ color: '#faad14' }} />
              </Tooltip>
            </span>
          }
          style={{ marginBottom: 0 }}
        >
          <span>{value?.serverFrom?.columnValue || '-'}</span>
        </Form.Item>
        <Form.Item {...formItemLayout} label="客户端版本" style={{ marginBottom: 0 }}>
          <span>{value?.clientVersion?.columnValue || '-'}</span>
        </Form.Item>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Form.Item
        {...formItemLayout}
        label={<span style={{ whiteSpace: 'nowrap' }}>用户ID</span>}
        name={[recordKey, 'uid']}
        required
        rules={[attrFeatureRequired('请选择用户ID')]}
        style={{ marginBottom: 0 }}
      >
        <AttrFeatureSelect attrFeature={attrFeature} />
      </Form.Item>
      <Form.Item
        {...formItemLayout}
        label={
          <span style={{ whiteSpace: 'nowrap' }}>
            请求平台&nbsp;
            <Tooltip title="校举值: CTRIP/QUNAR/TRIP/ZHIXING/FIN/TRAINPAL，若运行时传了不存在的枚举值需告警">
              <InfoCircleOutlined style={{ color: '#faad14' }} />
            </Tooltip>
          </span>
        }
        name={[recordKey, 'platform']}
        required
        rules={[attrFeatureRequired('请选择请求平台')]}
        style={{ marginBottom: 0 }}
      >
        <AttrFeatureSelect attrFeature={attrFeature} />
      </Form.Item>
      <Form.Item
        {...formItemLayout}
        label={
          <span style={{ whiteSpace: 'nowrap' }}>
            请求来源&nbsp;
            <Tooltip title="校举值: PC/APP/H5/miniProgram/system，若运行时传了不存在的枚举值需告警">
              <InfoCircleOutlined style={{ color: '#faad14' }} />
            </Tooltip>
          </span>
        }
        name={[recordKey, 'serverFrom']}
        required
        rules={[attrFeatureRequired('请选择请求来源')]}
        style={{ marginBottom: 0 }}
      >
        <AttrFeatureSelect attrFeature={attrFeature} />
      </Form.Item>
      <Form.Item
        {...formItemLayout}
        label={<span style={{ whiteSpace: 'nowrap' }}>客户端版本</span>}
        name={[recordKey, 'clientVersion']}
        required
        rules={[attrFeatureRequired('请选择客户端版本')]}
        style={{ marginBottom: 0 }}
      >
        <AttrFeatureSelect attrFeature={attrFeature} />
      </Form.Item>
    </div>
  )
}

export default IdentityBasicInfo
