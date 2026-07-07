import { Expression } from '@/components/index'
import { convertStrToExpression, convertExpressionToStr } from '@/utils/expression'
import {
  Button,
  Card,
  Checkbox,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  message,
} from 'antd'
import { useState } from 'react'
import { connect, useSelector } from 'react-redux'
import { sourceChannelOrig } from '@/components/flow/config'
import AuthWrapper from '@/components/AuthWrapper/index'
import { getAllDomains } from '@/services/userGroup'
import { save, getDetail } from '@/services/cp-manager/engine-switch'
import { useAsyncEffect } from 'ahooks'
import { ProFormSwitch } from '@ant-design/pro-form'
import './index.scss'
const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
}
const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
const formItemLayout2 = {
  labelCol: {
    xs: { span: 2 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 22 },
    sm: { span: 22 },
  },
}
const { Option } = Select
const { TextArea } = Input

const Details = (props) => {
  const { details, eventPointWrite, type, goto, ruleNo, ruleVersion, readOnly } = props

  const [teamRiskDomainSelect, setTeamRiskDomainSelect] = useState([])
  const [loading, setLoading] = useState(false)
  const webSite = useSelector(({ common }) => common.webSite)
  const [form] = Form.useForm()

  useAsyncEffect(async () => {
    const { body } = await getAllDomains()
    setTeamRiskDomainSelect(body)
  }, [])

  const onSave = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)
      const res = await save({
        ...values,
        identifyCondition: convertExpressionToStr(values?.identifyCondition),
        id: details?.id,
        isForwardVerifyFlow: values.isForwardVerifyFlow ?? false,
      })
      if (res.code === '0') {
        message.success('保存成功')
        goto('/cp-manager/engine-switch')
      }
    } catch (error) {
      console.error('表单验证失败:', error)
    } finally {
      setLoading(false)
    }
  }
  return (
    <div>
      <Form
        form={form}
        {...layout}
        initialValues={{
          ...details,
          cacheKeys: details?.cacheKeys || [],
          riskDomain: details?.riskDomain || [],
          identifyCondition: convertStrToExpression(details?.identifyCondition),
          isForwardVerifyFlow: details?.isForwardVerifyFlow ?? false,
        }}>
        <Card title="基本信息">
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="CP点:"
                name="epNo"
                rules={[{ required: true, message: '请选择CP点' }]}>
                <Select
                  placeholder="只能搜索不能录入"
                  showSearch
                  disabled={type === 'edit'}
                >
                  {eventPointWrite?.writeList?.map((item) => {
                    return (
                      <Option key={item.key} value={item.key}>
                        {item.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="切流中文:"
                name="name"
                rules={[{ required: true, message: '请输入切流中文' }]}>
                <Input placeholder="请输入切流中文" />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="切流英文:"
                name="code"
                rules={[
                  { required: true, message: '请输入切流英文' },
                ]}>
                <Input
                  placeholder="请输入切流英文"
                  disabled={type === 'edit'}
                />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="优先级:"
                name="priority"
                rules={[{ required: true, message: '请输入优先级' }]}>
                <InputNumber
                  placeholder="请输入优先级"
                  min={1}
                  max={1000}
                  precision={0}
                  style={{ width: '100%' }}
                  title="数字越小优先级越高，限制范围为1-1000"
                />
              </FormItem>
            </Col>
            <Col span={8}>
                <FormItem
                label="流量比例:"
                name="flowRatio"
                rules={[{ required: true, message: '请输入流量比例' }]}>
                  <InputNumber
                    placeholder="请输入流量比例"
                    min={0}
                    max={100}
                    formatter={(value) => `${value}%`}
                    parser={(value) => value.replace('%', '')}
                    style={{ width: '100%' }}
                  />
                </FormItem>
            </Col>
            <Col span={8}>
                <FormItem
                label="Trip流量比例:"
                name="tripFlowRatio"
                rules={[{ required: true, message: '请输入流量比例' }]}>
                  <InputNumber
                    placeholder="请输入流量比例"
                    min={0}
                    max={100}
                    formatter={(value) => `${value}%`}
                    parser={(value) => value.replace('%', '')}
                    style={{ width: '100%' }}
                  />
                </FormItem>
            </Col>
            <Col span={8}>
              <ProFormSwitch
                name="isForwardVerifyFlow"
                layout="vertical"
                label="新老引擎验证转发"
                fieldProps={{
                  checkedChildren: '启用',
                  unCheckedChildren: '停用',
                }}
              />
            </Col>
          </Row>
        </Card>

        <Card title="场景识别">
          <FormItem name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="identifyCondition" type={type} />
          </FormItem>
          {type === 'edit' && (
            <Row gutter={16}>
              <Col span={8}>
                <FormItem
                  label="变更描述"
                  name="comment"
                  rules={[{ required: true, message: '请输入变更描述' }]}>
                  <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                </FormItem>
              </Col>
            </Row>
          )}
        </Card>

        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button
              type="primary"
              loading={loading}
              onClick={onSave}>
              提交
            </Button>
            <Button
              onClick={() => {
                goto('/cp-manager/engine-switch')
              }}>
              关闭
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, teamRiskDomainSelect },
  } = state.common
  return { eventPointSelect, teamRiskDomainSelect }
}
export default connect(mapStateToProps)(Details)
