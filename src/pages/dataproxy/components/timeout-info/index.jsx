import { Expression } from '@/components'
import { InfoCircleOutlined } from '@ant-design/icons'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProForm, { ProFormText } from '@ant-design/pro-form'
import { Button, Card, Col, Row, Tooltip } from 'antd'

export default function TimeoutInfo({ details }) {
  return (
    <>
      <ProForm
        // form={form}
        // formRef={formRef}
        // {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        // onFinish={submit}
        // initialValues={{
        //   ...editDetail,
        //   accessGroupNum: details.accessGroupNum?.substring(1),

        // }}
      >
        <Card title="超时条件" size="small">
          <Row>
            <Col span={24}>
              <Col span={24}>
                <ProForm.Item
                  name="scriptContent"
                  rules={[{ required: true, message: '请输入实现逻辑' }]}
                  // {...scriptLayout}
                  // wrapperCol={{
                  //   span: 15,
                  // }}
                >
                  <Expression
                    title=""
                    name="condit"
                    // type={type}
                  />
                </ProForm.Item>
              </Col>
            </Col>
          </Row>
        </Card>

        <Card title="超时配置" size="small">
          <Row>
            <Col span={24}>
              <ProFormText
                label="超时时间"
                name="timeout"
                rules={[{ required: true, message: '请输入超时时间' }]}
                // {...timeoutLayout}
                initialValue={details.timeout}
                placeholder="单位：秒"
                fieldProps={{
                  // addonAfter: (
                  //   <Button
                  //     type="link"
                  //     onClick={() => {
                  //       goto('/dataproxy/access/test')
                  //     }}>
                  //     返回列表页
                  //   </Button>
                  // ),
                  suffix: <span>ms</span>,
                }}
                width="md"></ProFormText>
            </Col>

            <Col span={24}>
              <ProFormText
                label="超时返回值"
                name="timeout"
                rules={[{ required: true, message: '请输入超时时间' }]}
                // {...timeoutLayout}
                initialValue={details.timeout}
                placeholder="单位：秒"
                width="md"></ProFormText>
            </Col>
          </Row>
        </Card>
        {/* <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/dataproxy/access/test')
              }}>
              返回列表页
            </Button>
          </Space>
        </div> */}
      </ProForm>
    </>
  )
}
