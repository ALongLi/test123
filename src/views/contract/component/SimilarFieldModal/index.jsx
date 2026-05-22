import React, { useState, useEffect } from 'react'
import { Modal, Table, Select } from 'antd'

/**
 * 相似字段复用提示弹窗
 *
 * 后端接口 suggestReuseFields 返回格式：
 * [{ path: "eventBody.posCtry", similarFields: [{ name, path, type, desc, ... }] }]
 *
 * Props:
 * @param {boolean} visible - 是否显示弹窗
 * @param {Array} similarFields - 后端返回的相似字段列表
 * @param {Function} onConfirm - 用户点击"复用"后的回调，参数为选中的映射数组
 * @param {Function} onCancel - 用户取消/关闭弹窗（跳过，继续保存）
 */
function SimilarFieldModal({ visible, similarFields = [], onConfirm, onCancel }) {
  // key 为 path，value 为选中的字段对象
  const [selections, setSelections] = useState({})

  // 弹窗打开时重置选择
  useEffect(() => {
    if (visible) {
      setSelections({})
    }
  }, [visible])

  const handleSelectChange = (path, value, option) => {
    setSelections((prev) => ({
      ...prev,
      [path]: option?.fieldData || null,
    }))
  }

  const handleOk = () => {
    // 收集所有已选择的映射，未选择的行不替换
    const result = similarFields
      .map((item) => {
        const selected = selections[item.path]
        if (selected) {
          return {
            path: item.path,
            selectedField: selected,
          }
        }
        return null
      })
      .filter(Boolean)

    onConfirm?.(result)
  }

  const handleCancel = () => {
    setSelections({})
    onCancel?.()
  }

  const columns = [
    {
      title: '输入的字段名称',
      dataIndex: 'path',
      width: 200,
      render: (text) => <span>({text})</span>,
    },
    {
      title: '建议复用的字段（Top3）',
      dataIndex: 'similarFields',
      width: 400,
      render: (fields, record) => {
        return (
          <Select
            style={{ width: '100%' }}
            placeholder="请选择要复用的字段"
            allowClear
            value={selections[record.path]?.path || undefined}
            onChange={(value, option) => handleSelectChange(record.path, value, option)}>
            {(fields || []).map((field, idx) => (
              <Select.Option
                key={`${field.path}_${idx}`}
                value={field.path}
                fieldData={field}>
                {field.name}
                {field.desc ? ` - ${field.desc}` : ''}
                {field.type ? ` (${field.type})` : ''}
              </Select.Option>
            ))}
          </Select>
        )
      },
    },
  ]

  return (
    <Modal
      title="相似字段复用提示"
      open={visible}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="复用"
      cancelText="跳过，继续保存"
      width={700}
      destroyOnClose>
      <p style={{ marginBottom: 16, color: '#666' }}>
        以下字段在同接入点下存在相似字段，建议复用已有字段以保持一致性：
      </p>
      <Table
        dataSource={similarFields}
        columns={columns}
        rowKey="path"
        pagination={false}
        size="small"
      />
    </Modal>
  )
}

export default SimilarFieldModal
