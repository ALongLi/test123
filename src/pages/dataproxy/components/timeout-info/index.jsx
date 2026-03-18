import { Expression } from '@/components'
import { InfoCircleOutlined } from '@ant-design/icons'
import ProForm, { ProFormDigit, ProFormList, ProFormText } from '@ant-design/pro-form'
import { Card, Col, Row, Tooltip } from 'antd'

export default function TimeoutInfo({ details }) {
  return (
    <>
      <ProForm
        // form={form}
        // formRef={formRef}
        // {...layout}
        layout="horizontal"
        labelAlign="right"
        // submitter={false}
        initialValues={{
          timeoutConfigs:
            details?.timeoutConfigs &&
            Array.isArray(details.timeoutConfigs) &&
            details.timeoutConfigs.length
              ? details.timeoutConfigs
              : [
                  {
                    scriptContent: '',
                    timeoutDuration: details?.timeout,
                    timeoutReturnValue: '',
                  },
                ],
        }}
        // onFinish={submit}
        // initialValues={{
        //   ...editDetail,
        //   accessGroupNum: details.accessGroupNum?.substring(1),

        // }}
      >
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
            name="timeoutConfigs"
            copyIconProps={false}
            deleteIconProps={{ tooltipText: '删除' }}
            creatorButtonProps={{
              creatorButtonText: '添加超时配置',
              type: 'primary',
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
                <ProForm.Item
                  label="超时条件"
                  name="scriptContent"
                  rules={[{ required: true, message: '请输入超时条件' }]}>
                  <Expression title="" name="condit" />
                </ProForm.Item>
              </Col>
              <Col span={24}>
                <ProFormDigit
                  label="超时时间"
                  name="timeoutDuration"
                  rules={[{ required: true, message: '请输入超时时间' }]}
                  fieldProps={{
                    min: 0,
                    precision: 0,
                    addonAfter: 'ms',
                  }}
                  width="md"
                />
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
