import DataProxyExpr from '@/components/DataProxyExpr'
import { rateLimitConfigList, saveRateLimitConfig } from '@/services/dataproxy'
import { InfoCircleOutlined } from '@ant-design/icons'
import ProForm, { ProFormDigit, ProFormList, ProFormSelect } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Button, Card, Col, message, Row, Space, Tooltip } from 'antd'
import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'

/** 与限流窗口时间单位枚举对齐（与超时配置一致） */
const LIMIT_WINDOW_UNIT_OPTIONS = [
  { label: '毫秒 ', value: 'MILLISECONDS' },
  { label: '秒 ', value: 'SECONDS' },
  { label: '分钟', value: 'MINUTES' },
]

const defaultLimitItem = () => ({
  expr: '',
  conditions: [],

  rateLimitWindow: undefined,
  rateLimitUnit: 'MILLISECONDS',
  rateLimitCount: undefined,
})

export default function LimitInfo({ ruleNo }) {
  const formRef = useRef()
  const goto = useNavigate()

  useAsyncEffect(async () => {
    if (!ruleNo) return
    const res = await rateLimitConfigList(ruleNo)
    if (res?.code !== '0') return
    const rows = res.body?.rows
    if (Array.isArray(rows) && rows.length > 0) {
      formRef.current.setFieldsValue({
        rateLimitConfigItems: res.body.rows[0].conditions,
      })
    }
  }, [ruleNo])

  const submit = async (values) => {
    const payload = {
      parentConfigId: ruleNo,
      ...values,
    }
    const res = await saveRateLimitConfig(payload)
    if (res?.code === '0') {
      message.success(res?.message || '保存成功')
    } else {
      message.error(res?.message || '保存失败')
    }
  }

  return (
    <ProForm
      formRef={formRef}
      layout="horizontal"
      labelAlign="right"
      // initialValues={initialValues}
      submitter={{
        searchConfig: {
          resetText: '重置',
          submitText: '提交',
        },
        resetButtonProps: {
          style: { display: 'none' },
        },
        render: (_, dom) => (
          <div className="details_footer">
            <Space size="large">
              {dom}
              <Button
                onClick={() => {
                  goto('/dataproxy/access/test')
                }}>
                返回列表页
              </Button>
            </Space>
          </div>
        ),
      }}
      onFinish={submit}>
      <Card
        title={
          <span>
            限流信息
            <Tooltip title="支持配置多条限流规则，按顺序匹配执行。">
              <InfoCircleOutlined style={{ marginLeft: 8, color: '#8c8c8c' }} />
            </Tooltip>
          </span>
        }
        size="small">
        <ProFormList
          name="rateLimitConfigItems"
          copyIconProps={false}
          min={1}
          deleteIconProps={{ tooltipText: '删除' }}
          alwaysShowItemLabel
          creatorRecord={defaultLimitItem()}
          creatorButtonProps={{
            creatorButtonText: '添加限流配置',
            type: 'primary',
            style: {
              width: 'unset',
              marginBottom: '16px',
            },
          }}
          itemRender={({ listDom, action }, { index }) => (
            <Card
              size="small"
              title={`限流配置 ${index + 1}`}
              style={{ marginBottom: 16 }}
              extra={action}
              bordered>
              {listDom}
            </Card>
          )}>
          <Row gutter={16}>
            <Col span={24}>
              <DataProxyExpr title="" required />
            </Col>
            <Col span={24}>
              <ProForm.Item label="限流窗口" required>
                <Space.Compact block style={{ maxWidth: 480 }}>
                  <ProFormDigit
                    name="rateLimitWindow"
                    noStyle
                    rules={[{ required: true, message: '请输入限流窗口' }]}
                    fieldProps={{
                      min: 0,
                      precision: 0,
                      style: { width: '55%' },
                    }}
                  />
                  <ProFormSelect
                    name="rateLimitUnit"
                    noStyle
                    options={LIMIT_WINDOW_UNIT_OPTIONS}
                    rules={[{ required: true, message: '请选择时间单位' }]}
                    fieldProps={{
                      placeholder: '请选择',
                      style: { width: '45%', minWidth: 160 },
                    }}
                  />
                </Space.Compact>
              </ProForm.Item>
            </Col>
            <Col span={24}>
              <ProFormDigit
                label="限流值"
                name="rateLimitCount"
                rules={[{ required: true, message: '请输入限流值' }]}
                fieldProps={{
                  min: 0,
                  precision: 0,
                }}
                width="md"
              />
            </Col>
          </Row>
        </ProFormList>
      </Card>
    </ProForm>
  )
}
