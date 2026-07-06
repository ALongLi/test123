import DataProxyExpr from '@/components/DataProxyExpr'
import { saveTimeoutConfig, timeoutConfigList } from '@/services/dataproxy'
import { InfoCircleOutlined } from '@ant-design/icons'
import ProForm, {
  ProFormDigit,
  ProFormList,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Button, Card, Col, message, Row, Space, Tooltip } from 'antd'
import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'

/** 与接口 timeoutUnit 枚举对齐 */
export const TIMEOUT_UNIT_OPTIONS = [
  { label: '毫秒 ', value: 'MILLISECONDS' },
  { label: '秒 ', value: 'SECONDS' },
  { label: '分钟', value: 'MINUTES' },
]

export default function TimeoutInfo({ ruleNo }) {
  const formRef = useRef()
  const goto = useNavigate()
  useAsyncEffect(async () => {
    // TODO 获取超时配置 后端暂时无接口

    const res = await timeoutConfigList(ruleNo)
    if (res.code === '0') {
      formRef.current.setFieldsValue({
        timeoutConfigItems: res.body.rows[0].conditions,
      })
    }
  }, [])
  const submit = async (values) => {
    const payload = {
      parentConfigId: ruleNo,
      ...values,
    }

    const res = await saveTimeoutConfig(payload)
    if (res.code === '0') {
      message.success('保存成功')
    } else {
      message.error(res.message)
    }
  }
  return (
    <>
      <ProForm
        // form={form}
        formRef={formRef}
        // {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={{
          searchConfig: {
            resetText: '重置',
            submitText: '提交',
          },
          // 配置按钮的属性
          resetButtonProps: {
            style: {
              // 隐藏重置按钮
              display: 'none',
            },
          },

          render: (_, dom) => (
            <>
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
            </>
          ),
        }}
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
            // {
            //   conditions: [
            //     {
            //       id: 'A',
            //       field_type: 'STRING',
            //       field_value: 'alli',
            //       predicate: 'EQUAL',
            //       values_type: 'FIXED',
            //       values_value: '1',
            //     },
            //   ],
            //   timeoutThreshold: 0,
            //   timeoutUnit: 'MILLISECONDS',
            //   timeoutReturnValue: '4',
            //   expr: 'A',
            // },
            // {
            //   conditions: [
            //     {
            //       id: 'B',
            //       field_type: 'STRING',
            //       field_value: 'alli',
            //       predicate: 'EQUAL',
            //       values_type: 'FIXED',
            //       values_value: '3',
            //     },
            //   ],
            //   expr: 'B',
            //   timeoutThreshold: 3,
            //   timeoutReturnValue: '5',
            //   timeoutUnit: 'MILLISECONDS',
            // },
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
            min={1}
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
              {/* 本期不做，隐藏 */}
              {/* <Col span={24}>
                <ProFormText
                  label="超时返回值"
                  name="timeoutReturnValue"
                  rules={[{ required: true, message: '请输入超时返回值' }]}
                  width="md"
                />
              </Col> */}
            </Row>
          </ProFormList>
        </Card>
      </ProForm>
    </>
  )
}
