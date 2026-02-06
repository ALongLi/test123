import { Expression } from '@/components'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProForm, { ProFormText } from '@ant-design/pro-form'
import { Card, Col, Row } from 'antd'

export default function LimitInfo({ details }) {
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
        <Card title="限流条件" size="small">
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

        <Card title="限流配置" size="small">
          <Row>
            <Col span={24}>
              <ProFormText
                label="限流窗口"
                name="timeout"
                rules={[{ required: true, message: '请输入' }]}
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
                label="限流值"
                name="timeout"
                rules={[{ required: true, message: '请输入' }]}
                // {...timeoutLayout}
                initialValue={details.timeout}
                placeholder=""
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
