/**
 * 推送标签平台名单库 维度 / 扩展维度 输入组件
 * 维度值使用属性下拉（带 attr- 前缀，仅查询属性）
 */
import AttrFeatTreeSelect from '@/components/AttrFeatTreeSelect'
import { RISK_LABEL_BW_EXT_FIELDS } from '@/views/StrategyManage/utils'
import { DeleteOutlined, PlusOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { Button, Checkbox, Col, Input, Row, Select, Tooltip } from 'antd'

const EMPTY_DIMENSION = { key: undefined, value: undefined, split: false }

// 维度：[{ key: 'uid', value: 'attr-uid', split: false }]
export const RiskLabelDimensionInput = ({ value, onChange, dimensions = [], isMulti = false }) => {
  const list = value?.length ? value : [{ ...EMPTY_DIMENSION }]

  const updateItem = (index, patch) => {
    onChange?.(list.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  return (
    <div className="dimensions_form">
      {list.map((item, index) => (
        <Row key={index} gutter={8} align="middle" wrap={false} style={{ marginBottom: 8 }}>
          <Col span={9}>
            <Select
              placeholder="请选择"
              showSearch
              style={{ width: '100%' }}
              value={item?.key}
              options={dimensions.map((dimension) => ({ label: dimension, value: dimension }))}
              onChange={(key) => updateItem(index, { key })}
            />
          </Col>
          <Col span={10}>
            <AttrFeatTreeSelect
              placeholder="输入至少3个字符搜索属性"
              onlyQueryAttribute
              style={{ width: '100%' }}
              value={item?.value}
              onChange={(val) => updateItem(index, { value: val })}
            />
          </Col>
          {!isMulti && (
            <>
              <Col>
                <Checkbox
                  checked={!!item?.split}
                  onChange={(e) => updateItem(index, { split: e.target.checked })}>
                  拆
                </Checkbox>
                <Tooltip title="勾选后将按照list格式拆分为多条">
                  <QuestionCircleOutlined style={{ cursor: 'pointer' }} />
                </Tooltip>
              </Col>
              <Col>
                <Tooltip title="删除维度">
                  <DeleteOutlined
                    style={{ marginLeft: 8 }}
                    onClick={() => onChange?.(list.filter((_, i) => i !== index))}
                  />
                </Tooltip>
              </Col>
            </>
          )}
        </Row>
      ))}
      {!isMulti && (
        <Button
          type="dashed"
          block
          icon={<PlusOutlined />}
          onClick={() => onChange?.([...list, { ...EMPTY_DIMENSION }])}>
          添加
        </Button>
      )}
    </div>
  )
}

// 维度校验：维度、属性必填，维度不能重复
export const validateRiskLabelDimensions = async (_, val) => {
  const list = val || []
  if (!list.length || list.some((item) => !item?.key || !item?.value)) {
    throw new Error('请完整选择维度及属性')
  }
  const keys = list.map((item) => item.key)
  if (new Set(keys).size !== keys.length) {
    throw new Error('维度不能重复，请选择其他维度')
  }
}

// 扩展维度：{ orderId: '$order_id', ... }
export const RiskLabelExtInput = ({ value = {}, onChange }) => {
  return (
    <div className="dimensions_form">
      {RISK_LABEL_BW_EXT_FIELDS.map(({ key, label }) => (
        <Row key={key} align="middle" wrap={false} style={{ marginBottom: 8 }}>
          <Col flex="72px">{label}：</Col>
          <Col flex="auto">
            <Input
              placeholder={`请输入${label}`}
              value={value?.[key]}
              onChange={(e) => onChange?.({ ...value, [key]: e.target.value })}
            />
          </Col>
        </Row>
      ))}
    </div>
  )
}
