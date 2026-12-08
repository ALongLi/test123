import React from 'react'
import { Form, Button, Select, Checkbox, Tooltip, Tag } from 'antd'
import { PlusOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons'
import AttrFeatureSelect from './AttrFeatureSelect'

const VERIFICATION_OPTIONS = [
  { label: '手机', value: 'mobile' },
  { label: '邮箱', value: 'email' },
  { label: '人脸', value: 'face' },
  { label: 'Passkey', value: 'passkey' },
]

const VERIFICATION_LABEL_MAP = {
  mobile: '手机',
  email: '邮箱',
  face: '人脸',
  passkey: 'Passkey',
}

const attrFeatureRequired = (message) => ({
  validator: (_, v) => {
    const cv = v && typeof v === 'object' ? v.columnValue : v
    if (cv === undefined || cv === null || cv === '') {
      return Promise.reject(new Error(message))
    }
    return Promise.resolve()
  },
})

/**
 * 单条核身验证项（编辑模式），使用 Form.useWatch 驱动条件字段显隐
 */
const VerificationItemRow = ({ name, recordKey, attrFeature, form, onRemove, showPriority }) => {
  const verificationType = Form.useWatch([recordKey, 'validList', name, 'verificationType'], form)

  return (
    <div
      style={{
        marginBottom: 8,
        padding: 8,
        border: '1px solid #f0f0f0',
        borderRadius: 4,
        position: 'relative',
        background: '#fafafa',
      }}
    >
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 4 }}>
        {showPriority && (
          <span style={{ color: '#888', fontSize: 12, whiteSpace: 'nowrap', lineHeight: '32px' }}>
            优先级: {name + 1}
          </span>
        )}
        <Form.Item
          name={[name, 'verificationType']}
          label="验证项"
          required
          rules={[{ required: true, message: '请选择验证项' }]}
          style={{ marginBottom: 0, flex: 1 }}
        >
          <Select options={VERIFICATION_OPTIONS} placeholder="请选择" style={{ minWidth: 120 }} />
        </Form.Item>
        <DeleteOutlined
          style={{ color: '#ff4d4f', cursor: 'pointer', lineHeight: '32px', flexShrink: 0 }}
          onClick={onRemove}
        />
      </div>

      {verificationType === 'face' && (
        <>
          <Form.Item
            name={[name, 'userName']}
            label="用户姓名"
            required
            rules={[attrFeatureRequired('请选择用户姓名')]}
            style={{ marginBottom: 4 }}
          >
            <AttrFeatureSelect attrFeature={attrFeature} />
          </Form.Item>
          <Form.Item
            name={[name, 'userIdNo']}
            label="用户身份证号(神盾加密)"
            required
            rules={[attrFeatureRequired('请选择用户身份证号')]}
            style={{ marginBottom: 0 }}
          >
            <AttrFeatureSelect attrFeature={attrFeature} />
          </Form.Item>
        </>
      )}

      {verificationType === 'email' && (
        <Form.Item
          name={[name, 'userEmail']}
          label="用户邮箱(神盾加密)"
          required
          rules={[attrFeatureRequired('请选择用户邮箱')]}
          style={{ marginBottom: 0 }}
        >
          <AttrFeatureSelect attrFeature={attrFeature} />
        </Form.Item>
      )}

      {verificationType === 'passkey' && (
        <Form.Item
          name={[name, 'credentialId']}
          label="Passkey 凭证 ID"
          required
          rules={[attrFeatureRequired('请选择 Passkey 凭证 ID')]}
          style={{ marginBottom: 0 }}
        >
          <AttrFeatureSelect attrFeature={attrFeature} />
        </Form.Item>
      )}

      {verificationType === 'mobile' && (
        <>
          <Form.Item
            name={[name, 'userMobile']}
            label="用户手机号(神盾加密)"
            required
            rules={[attrFeatureRequired('请选择用户手机号')]}
            style={{ marginBottom: 4 }}
          >
            <AttrFeatureSelect attrFeature={attrFeature} />
          </Form.Item>
          <Form.Item
            name={[name, 'countryCode']}
            label={
              <span>
                手机号国家码&nbsp;
                <Tooltip title="国内手机号该字段可为空">
                  <InfoCircleOutlined style={{ color: '#1890ff' }} />
                </Tooltip>
              </span>
            }
            style={{ marginBottom: 0 }}
          >
            <AttrFeatureSelect attrFeature={attrFeature} />
          </Form.Item>
        </>
      )}
    </div>
  )
}

/**
 * 核身验证项列（编辑模式主入口）
 */
const IdentityVerificationItems = ({ recordKey, attrFeature, disabled, value, form }) => {
  const multipleRequired = Form.useWatch([recordKey, 'multipleRequired'], form)

  if (disabled) {
    const list = value?.validList || []
    const isMultiple = value?.multipleRequired

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {list.map((item, index) => (
          <div
            key={index}
            style={{
              padding: 8,
              border: '1px solid #f0f0f0',
              borderRadius: 4,
              background: '#fafafa',
            }}
          >
            {!isMultiple && (
              <div style={{ color: '#888', fontSize: 12, marginBottom: 4 }}>
                优先级: {item.priority ?? index + 1}
              </div>
            )}
            <div>
              验证项：<Tag>{VERIFICATION_LABEL_MAP[item.verificationType] || item.verificationType}</Tag>
            </div>
            {item.verificationType === 'face' && (
              <>
                <div>用户姓名：{item.userName?.columnValue || '-'}</div>
                <div>用户身份证号：{item.userIdNo?.columnValue || '-'}</div>
              </>
            )}
            {item.verificationType === 'email' && (
              <div>用户邮箱：{item.userEmail?.columnValue || '-'}</div>
            )}
            {item.verificationType === 'mobile' && (
              <>
                <div>用户手机号：{item.userMobile?.columnValue || '-'}</div>
                <div>手机号国家码：{item.countryCode?.columnValue || '-'}</div>
              </>
            )}
            {item.verificationType === 'passkey' && (
              <div>Passkey 凭证 ID：{item.credentialId?.columnValue || '-'}</div>
            )}
          </div>
        ))}
        {isMultiple && (
          <div style={{ color: '#1890ff', fontSize: 12 }}>✓ 多个必验证</div>
        )}
      </div>
    )
  }

  return (
    <div>
      <Form.List
        name={[recordKey, 'validList']}
        rules={[
          {
            validator: async (_, validList) => {
              if (!validList || validList.length <= 1) return
              const types = validList
                .map((item) => item?.verificationType)
                .filter(Boolean)
              const seen = new Set()
              const duplicates = new Set()
              types.forEach((t) => {
                if (seen.has(t)) duplicates.add(t)
                seen.add(t)
              })
              if (duplicates.size > 0) {
                const dupLabels = [...duplicates]
                  .map((t) => VERIFICATION_LABEL_MAP[t] || t)
                  .join('、')
                return Promise.reject(new Error(`核身验证项存在重复：${dupLabels}`))
              }
            },
          },
        ]}
      >
        {(fields, { add, remove }, { errors }) => (
          <>
            {fields.map(({ key, name, ...restField }) => (
              <Form.Item key={key} {...restField} style={{ marginBottom: 0 }}>
                <VerificationItemRow
                  name={name}
                  recordKey={recordKey}
                  attrFeature={attrFeature}
                  form={form}
                  showPriority={!multipleRequired}
                  onRemove={() => remove(name)}
                />
              </Form.Item>
            ))}
            <Form.Item style={{ marginBottom: 4 }}>
              <Button
                type="dashed"
                onClick={() => add({ verificationType: undefined })}
                block
                icon={<PlusOutlined />}
              >
                添加验证项
              </Button>
            </Form.Item>
            <Form.ErrorList errors={errors} />
          </>
        )}
      </Form.List>

      <Form.Item
        name={[recordKey, 'multipleRequired']}
        valuePropName="checked"
        style={{ marginBottom: 0 }}
      >
        <Checkbox>多个必验证</Checkbox>
      </Form.Item>
    </div>
  )
}

export default IdentityVerificationItems
