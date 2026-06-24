import { Expression } from '@/components/index'
import { convertStrToExpression } from '@/utils/expression'
import {
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
} from 'antd'
import { useState } from 'react'
import { connect, useSelector } from 'react-redux'
import { sourceChannelOrig } from '@/components/flow/config'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import CommonHistoryList from '@/components/CommonHistoryList'
import './index.scss'
import { ProFormSwitch } from '@ant-design/pro-form'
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
  const { details, eventPointWrite, type, goto, ruleNo, ruleVersion, roles } = props

  const [teamRiskDomainSelect, setTeamRiskDomainSelect] = useState([])
  const webSite = useSelector(({ common }) => common.webSite)
  const [form] = Form.useForm()

  return (
    <div>
      <Form
        form={form}
        {...layout}
        initialValues={{
          ...details,
          riskDomain: details?.riskDomain || [],
          cacheKeys: details?.cacheKeys || [],
          identifyCondition: convertStrToExpression(details?.identifyCondition),
        }}>
        <Card title="基本信息">
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="CP点:"
                name="epNo"
                rules={[{ required: true, message: '请选择CP点' }]}>
                <Select placeholder="只能搜索不能录入" showSearch disabled={true}>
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
                <Input placeholder="请输入切流中文" disabled={true} />
              </FormItem>

              <FormItem label="场景版本:" name="sceneVersion" hidden>
                <Input placeholder="场景版本" hidden />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="切流英文:"
                name="code"
                rules={[
                  { required: true, message: '请输入切流英文' },
                ]}>
                <Input placeholder="请输入切流英文" disabled={true} />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="优先级:"
                name="priority"
                rules={[{ required: true, message: '请输入优先级' }]}>
                <InputNumber
                  placeholder="请输入优先级"
                  disabled={true}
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
                label="决策区域:"
                name="decisionRegion"
                rules={[{ required: true, message: '请选择决策区域' }]}>
                  <Select
                    placeholder="请选择决策区域"
                    showSearch
                    disabled={true}>
                    {sourceChannelOrig.map((item) => {
                      return (
                        <Option key={item.value} value={item.value}>
                          {item.label}
                        </Option>
                      )
                    })}
                  </Select>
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
                    disabled={true}
                  />
                </FormItem>
            </Col>
            <Col span={8}>
              <ProFormSwitch
                name="isForwardVerifyFlow"
                layout="vertical"
                label="新老引擎验证转发"
                disabled={true}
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
            <Expression title="" name="identifyCondition" type={'view'} />
          </FormItem>
        </Card>
      </Form>
      <div>
        <CommonHistoryList
          historyType="EVENT_ROUTE_CONFIG"
          ruleNo={details?.code}
          editAuth={isCanOption(roles, ['B00000376'])}
        />
      </div>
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
