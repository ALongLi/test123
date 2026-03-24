import DataProxyExpr from '@/components/DataProxyExpr'
import { InfoCircleOutlined } from '@ant-design/icons'
import ProForm, {
  ProFormDigit,
  ProFormList,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form'
import { Card, Col, Row, Space, Tooltip } from 'antd'

/** 与接口 timeoutUnit 枚举对齐 */
const TIMEOUT_UNIT_OPTIONS = [
  { label: '毫秒 ', value: 'MILLISECONDS' },
  { label: '秒 ', value: 'SECONDS' },
  { label: '分钟', value: 'MINUTES' },
]

export default function TimeoutInfo() {
  const submit = (values) => {
    console.log(values)
  }
  return (
    <>
      <ProForm
        // form={form}
        // formRef={formRef}
        // {...layout}
        layout="horizontal"
        labelAlign="right"
        // submitter={false}

        onFinish={submit}
        initialValues={{
          // timeoutConfigItems: [
          //   {
          //     conditions: [],
          //     // condit_condition: convertStrToExpression()?.conditions || [],
          //     // condit_expr: convertStrToExpression()?.expr || '',
          //     timeoutThreshold: 0,
          //     timeoutUnit: 'MILLISECONDS',
          //     timeoutReturnValue: '4',
          //   },
          // ],

          timeoutConfigItems: [
            {
              conditions: [
                {
                  id: 'A',
                  field_type: 'STRING',
                  field_value: 'alli',
                  predicate: 'EQUAL',
                  values_type: 'FIXED',
                  values_value: '1',
                },
              ],
              timeoutThreshold: 0,
              timeoutUnit: 'MILLISECONDS',
              timeoutReturnValue: '4',
              expr: 'A',
            },
            {
              conditions: [
                {
                  id: 'B',
                  field_type: 'STRING',
                  field_value: 'alli',
                  predicate: 'EQUAL',
                  values_type: 'FIXED',
                  values_value: '3',
                },
              ],
              expr: 'B',
              timeoutThreshold: 3,
              timeoutReturnValue: '5',
              timeoutUnit: 'MILLISECONDS',
            },
          ],
        }}>
        <Card
          title={
            <span>
              超时信息
              <Tooltip title="支持配置多条超时规则，按顺序匹配执行。">
                <InfoCircleOutlined style={{ marginLeft: 8, color: '#8c8c8c' }} />
              </Tooltip>
            </span>
          }
          size="small">
          <ProFormList
            name="timeoutConfigItems"
            copyIconProps={false}
            deleteIconProps={{ tooltipText: '删除' }}
            alwaysShowItemLabel
            creatorButtonProps={{
              creatorButtonText: '添加超时配置',
              type: 'primary',

              style: {
                width: 'unset',
                marginBottom: '16px',
              },
            }}
            itemRender={({ listDom, action }, { index }) => (
              <Card
                size="small"
                title={`超时配置 ${index + 1}`}
                style={{ marginBottom: 16 }}
                extra={action}
                bordered>
                {listDom}
              </Card>
            )}>
            <Row gutter={16}>
              <Col span={24}>
                {/* <ProForm.Item name="conditions"> */}
                {/* <DataProxyExpression title="" name="condit" /> */}
                <DataProxyExpr title="" required />
                {/* </ProForm.Item> */}
              </Col>
              <Col span={24}>
                <ProForm.Item label="超时时间" required>
                  <Space.Compact block style={{ maxWidth: 480 }}>
                    <ProFormDigit
                      name="timeoutThreshold"
                      noStyle
                      rules={[{ required: true, message: '请输入超时时间' }]}
                      fieldProps={{
                        min: 0,
                        precision: 0,
                        style: { width: '55%' },
                      }}
                    />
                    <ProFormSelect
                      name="timeoutUnit"
                      noStyle
                      options={TIMEOUT_UNIT_OPTIONS}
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
                <ProFormText
                  label="超时返回值"
                  name="timeoutReturnValue"
                  rules={[{ required: true, message: '请输入超时返回值' }]}
                  width="md"
                />
              </Col>
            </Row>
          </ProFormList>
        </Card>
      </ProForm>
    </>
  )
}
