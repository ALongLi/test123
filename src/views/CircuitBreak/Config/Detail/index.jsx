import { Button, Card, Col, Form, Modal, message, Switch, Row, Space, Input, Select, Checkbox } from 'antd'
import React, { useRef, useState } from 'react'
import ProForm, { ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Expression } from '@/components/index'
import LoadingButton from '@/components/LoadingButton'
const { warning } = Modal
const { Option } = Select
const FormItem = Form.Item
const { TextArea } = Input;
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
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

function Detail(props) {
  const {
    details, //细节数据，不是新增的话
    goto,
    type = 'add',
    id
  } = props
  const [form] = Form.useForm()
  const [enumData, setEnumData] = useState({})
  const [ruleEnable, setRuleEnable] = useState(type == 'add' ? false : details?.enabled)

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async () => {
    let values = await form.validateFields()
    console.log(values)
    let res
    // const { epNos, enabled, desc, name, ruleGroup } = values
    // let condition = convertExpressionToStr(values.identifyCondition)
    // const items = metricRef.current.getData()
    // const param = {
    //   condition,
    //   epNos,
    //   enabled: ruleEnable,
    //   desc,
    //   name,
    //   ruleGroup,
    //   items,
    // }
    // if (type == 'edit') {
    //   param.id = id
    // }
    // // Loading.show({ content: '正在处理', isShowCancel: false, needMask: true })
    // const result = await saveDefinition(param)
    // warning({
    //   title: `保存业务监控`,
    //   content: <>{result.code == '0' ? '操作成功' : result.message}</>,
    //   afterClose: () => {
    //     if (result.code == '0') {
    //       goto(`/fact-monitor/definition`)
    //     }
    //   },
    // })
    return res
  }

  return (
    <div className="counter-details">
      <Form
        form={form}
        {...layout}
        onFinish={submit}
      >
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="配置编号:"
                name="id"
                rules={[{ required: true, message: '请选择团队' }]}>
                <Input placeholder="请输入配置编号" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="接入点:"
                name="epNos"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  disabled={type == 'view' ? true : false}
                  allowClear
                  mode="multiple">
                  {/* {list.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })} */}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="所属团队:"
                name="ruleGroup"
                rules={[{ required: true, message: '请选择团队' }]}>
                <Select placeholder="请选择团队" showSearch style={{ width: '100%' }} allowClear disabled={type == 'view' ? true : false}>
                  {enumData.allRuleGroup?.map((v) => {
                    return (
                      <Option key={v.key} value={v.value}>
                        {v.label}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="开启熔断:" name="enabled">
                <Switch checked={ruleEnable} onChange={() => setRuleEnable(!ruleEnable)} disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="最小请求量:" name="minRequest">
                <Input addonAfter="笔" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="统计窗口:" name="total">
                <Input addonAfter="分钟" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="规则类型:" name="ruletype">
                <Input disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="阈值类型:" name="ruletype">
                <Input disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="熔断阈值(笔数):" name="ruletype">
                <Input addonAfter="笔" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="描述:"
                name="desc"
                rules={[{ message: '请输入备注' }]}>
                <TextArea placeholder="请输入备注" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
          </Row>
        </Card>

        <Card title="监控条件">
          <FormItem name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="condit" type={type} />
          </FormItem>
        </Card>

        <Card title='统计指标'>
          <FormItem name="identifyCondition" label='指标' {...formItemLayout}>
            <Expression title="" name="condit" type={type} />
          </FormItem>

          <FormItem name="identifyCondition" label='去重' {...formItemLayout}>
            <Form.List name="sights">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Row key={field.key} align="baseline">
                      <Form.Item
                        {...field}
                        label='值表达式'
                        name={[field.name, 'sight']}
                      >
                        <Space align="baseline">
                          <Input />
                          <MinusCircleOutlined style={{ marginLeft: '15px' }} onClick={() => remove(field.name)} />
                        </Space>
                      </Form.Item>
                    </Row>
                  ))}

                  <Form.Item>
                    <Button type="primary" style={{ width: '185px', marginLeft: '68px' }} onClick={() => add()} block icon={<PlusOutlined />} disabled={type == 'view' ? true : false}>
                      新增
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </FormItem>
        </Card>

        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            {/* <Button type="primary" htmlType="submit">
              保存
            </Button> */}
            {type != 'view' && <LoadingButton onClick={() => { submit() }} text='保存' />}
            <Button
              onClick={() => {
                goto('/circuit-break/config')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}

export default Detail