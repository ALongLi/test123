import { Button, Card, Col, Form, Modal, message, Switch, Row, Space, Input, Select, Checkbox } from 'antd'
import React, { useRef, useState, useEffect } from 'react'
import ProForm, { ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import LoadingButton from '@/components/LoadingButton'
import { Expression } from '@/components/index'
import { getAllScenes } from '@/services/scenes'
import { getAllScenesInCp, saveCircuit, getDetailById } from '@/services/circuit-break'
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
    id,
    eventPoint,
    authDomains
  } = props
  const [form] = Form.useForm()
  const [enumData, setEnumData] = useState({})
  const [ruleEnable, setRuleEnable] = useState(type == 'add' ? false : details?.enabled)
  const [sceneCodeEnum, setSceneCodeEnum] = useState([])
  const [thresholdType, setThresholdType] = useState('absolute')
  const [cacheKeyData, setcacheKeyData] = useState([])

  useEffect(() => {
    (async () => {
      const { code, body, message: msg } = await getAllScenes()
      if (code == '0') {
        let newObj = {}
        body.forEach((item) => {
          newObj[item?.key] = { text: item?.value }
        })
        setSceneCodeEnum(newObj)
      }
    })()
  }, [])

  useEffect(() => {
    (async () => {
      if (id) { //设置初始值
        const { code, msg, data } = await getDetailById(id)
        if (code != '0') {
          message.error(msg)
        }
        form.setFieldsValue({
          ...data,
          ...JSON.parse(data.hitCondition),
          ...JSON.parse(data.monitorCondition),
        })
        setcacheKeyData(data.cacheKey)
      }
    })()
  }, [id])

  //根据cp点切换场景
  async function fetchSelect(value) {
    const res = await getAllScenesInCp({ epNo: value })
    if (res.code == '0') {
      let newObj = {}
      res.body.forEach((item) => {
        newObj[item?.key] = { text: item?.value }
      })
      setSceneCodeEnum(newObj)
    }
  }

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log(values)
    values.hitCondition = {
      hitCondition_condition: values.hitCondition_condition,
      hitCondition_expr: values.hitCondition_expr
    }
    values.monitorCondition = {
      monitorCondition_condition: values.monitorCondition_condition,
      monitorCondition_expr: values.monitorCondition_expr
    }
    delete values.monitorCondition_condition
    delete values.monitorCondition_expr
    delete values.hitCondition_condition
    delete values.hitCondition_expr
    values.hitCondition = JSON.stringify(values.hitCondition)
    values.monitorCondition = JSON.stringify(values.monitorCondition)

    if (type == 'edit') {
      values.id = id
    }
    const { code, message: msg } = await saveCircuit(values)
    if (code == '0') {
      message.success('保存成功')
      goto('/circuit-break/config')
    } else {
      warning({
        title: `保存失败`,
        content: <>{msg}</>
      })
    }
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
                <Input placeholder="请输入配置编号" disabled={type == 'add' ? false : true} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="接入点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  disabled={type == 'view' ? true : false}
                  onChange={(value) => {
                    fetchSelect(value)
                  }}
                  allowClear >
                  {eventPoint.list.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="场景:"
                name="sceneCode"
                rules={[{ required: true, message: '请选择团队' }]}>
                <Select placeholder="请选择场景" showSearch style={{ width: '100%' }} allowClear disabled={type == 'view' ? true : false} >
                  {Object.keys(sceneCodeEnum)?.map((v) => {
                    return (
                      <Option key={v} value={v}>
                        {sceneCodeEnum[v].text}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="风险域:"
                name="riskDomain"
                rules={[{ required: true, message: '请选择风险域' }]}>
                <Select placeholder="请选择风险域" showSearch style={{ width: '100%' }} allowClear disabled={type == 'view' ? true : false} >
                  {authDomains?.map((v) => {
                    return (
                      <Option key={v.code} value={v.code}>
                        {v.code}-{v.title}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="开启熔断:" name="circuitBreakEnabled">
                <Switch checked={ruleEnable} onChange={() => setRuleEnable(!ruleEnable)} disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="最小请求量:" name="requestVolume">
                <Input addonAfter="笔" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="统计窗口:" name="statTimeRange">
                <Input addonAfter="分钟" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="规则类型:" name="computeType">
                <Select
                  style={{ width: '100%' }}
                  allowClear
                  disabled={type == 'view' ? true : false}
                  options={[
                    {
                      value: 'SYNC',
                      label: '同步',
                    },
                    {
                      value: 'ASYNC',
                      label: '异步',
                    },
                  ]}
                />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="阈值类型:" name="thresholdType">
                {/* <Input disabled={type == 'view' ? true : false} /> */}
                <Select
                  defaultValue={'absolute'}
                  style={{ width: '100%' }}
                  allowClear
                  disabled={type == 'view' ? true : false}
                  onChange={(value) => {
                    value == 'absolute' ? setThresholdType('absolute') : setThresholdType('percentage')
                  }}
                  options={[
                    {
                      value: 'absolute',
                      label: ' 绝对值（笔数）',
                    },
                    {
                      value: 'percentage',
                      label: '百分比（比例）',
                    },
                  ]}
                />
              </FormItem>
            </Col>
            {thresholdType == 'absolute' && <Col span={24}>
              <FormItem label={"熔断阈值(笔数):"} name="absoluteThreshold">
                <Input addonAfter="笔" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>}
            {thresholdType == 'percentage' && <Col span={24}>
              <FormItem label={"熔断阈值(百分比):"} name="threshold">
                <Input addonAfter="%" disabled={type == 'view' ? true : false} />
              </FormItem>
            </Col>}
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

        <Card title="监控条件(分母)">
          <FormItem name="monitorCondition" {...formItemLayout}>
            <Expression title="" key='monitor' name="monitorCondition" type={type} />
          </FormItem>
        </Card>

        <Card title='统计指标(分子)'>
          <FormItem name="hitCondition" label='指标' {...formItemLayout}>
            <Expression title="" key='hit' name="hitCondition" type={type} />
          </FormItem>

          <FormItem label='去重' {...formItemLayout}>
            <Form.List name="cacheKey">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Row key={field.key} align="baseline">
                      <Form.Item
                        {...field}
                        label='值表达式'
                      >
                        <Space align="baseline">
                          <Input disabled={type == 'view' ? true : false} defaultValue={cacheKeyData?cacheKeyData[field.name]:''}/>
                          <MinusCircleOutlined style={{ marginLeft: '15px' }} onClick={() => remove(field.name)} disabled={type == 'view' ? true : false} />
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
            {type != 'view' && <Button type="primary" htmlType="submit">
              保存
            </Button>}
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