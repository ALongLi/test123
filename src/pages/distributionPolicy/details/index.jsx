/*
 * @Author: Zhenwang Yang
 * @Date: 2022-09-27
 * @LastEditTime: 2022-10-08
 * @LastEditors:Zhenwang Yang
 * @Description: 数据分发策略
 */
import React, { useState, useRef } from 'react'
import {
  Form,
  Card,
  Row,
  Col,
  Input,
  Select,
  Switch,
  message,
  notification,
  Space,
  Button,
  Spin,
} from 'antd'
// import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import DistributeCondition from '../components/DistributeCondition'
// import SqlMap from '../components/SqlMap'
import { getDetail, createOrUpdate } from '@/services/distributionPolicy'
import { useAsyncEffect } from 'ahooks'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { isTeant, platform, platformEnum } from '@/utils'

const FormItem = Form.Item
const { TextArea } = Input
const { Option } = Select
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}
const layout2 = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 21 },
  },
}
const DATABASE_COLUMNS_MAX_COUNT = 15
const databaseColumnsDefault = []
const Index = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const query = Object.fromEntries(useSearchParams()[0].entries())
  const [form] = Form.useForm()
  const epNo = Form.useWatch('epNo', form)
  const [loading, setLoading] = useState(true)
  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const [details, setDetails] = useState({})

  const [storageDaysReadOnly, setStorageDaysReadOnly] = useState(true)

  const onFinish = async () => {
    let values = await form.validateFields()
    const databaseColumns = values.databaseColumns || []
    if (databaseColumns.length > DATABASE_COLUMNS_MAX_COUNT) {
      message.warning(`数据库字段映射最多可配置${DATABASE_COLUMNS_MAX_COUNT}条`)
      return
    }
    let res = await createOrUpdate({
      ...values,
      databaseColumns: databaseColumns.map((item) => ({
        ...item,
        index: false,
        display: false,
      })),
      // 隐藏，默认为true
      eventDataRulesEnabled: true,
      eventDataScenesEnabled: true,
      id: query?.id,
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto('/distributionPolicy/list')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }
  useAsyncEffect(async () => {
    if (query?.id) {
      let res = await getDetail({
        id: query?.id,
      })
      setLoading(false)
      if (res.code === '0') {
        setDetails({
          ...res?.body,
        })
        // form.resetFields()
        form.setFieldsValue({
          ...res?.body,
        })
      }
    } else {
      setLoading(false)
      setDetails({
        databaseColumns: databaseColumnsDefault,
      })
      // form.resetFields()
      form.setFieldsValue({
        databaseColumns: databaseColumnsDefault,
      })
    }
  }, [form])

  const storageDaysJudge = () => {
    let useRollingIndex = form.getFieldValue('useRollingIndex')
    let useMix = form.getFieldValue('useMix')
    let core = form.getFieldValue('core')

    if (!useRollingIndex) {
      setStorageDaysReadOnly(true)
    } else {
      if (useRollingIndex && useMix) {
        setStorageDaysReadOnly(true)
      } else {
        setStorageDaysReadOnly(false)
      }
    }

    if (useRollingIndex) {
      if (useMix) {
        if (core) {
          form.setFieldValue('storageDays', 180)
        } else {
          form.setFieldValue('storageDays', 30)
        }
      }
    } else {
      if (core) {
        form.setFieldValue('storageDays', 180)
      } else {
        form.setFieldValue('storageDays', 30)
      }
    }
  }

  const mixChange = (checked) => {
    if (checked) {
      form.setFieldsValue({
        useRollingIndex: true,
      })
    }
    storageDaysJudge()
  }

  const rollingIndexChange = (checked) => {
    if (!checked) {
      form.setFieldsValue({
        useMix: false,
      })
    }
    storageDaysJudge()
  }

  const onCoreChange = (checked) => {
    storageDaysJudge()
  }

  return (
    <div>
      <Card
        title={
          <>
            数据分发策略
            {!isTeant && (
              <span style={{ fontSize: 13, color: 'red', marginLeft: 10 }}>
                默认存储时间30天，如需修改请联系管理员
              </span>
            )}
          </>
        }>
        <Spin spinning={loading}>
          <Form
            form={form}
            // onFinish={onFinish}
            initialValues={{
              ...details,
            }}
            {...layout}>
            <Row gutter={16}>
              <Col span={24}>
                <FormItem
                  label="接入点:"
                  name="epNo"
                  rules={[{ required: true, message: '请选择接入点' }]}>
                  <Select
                    placeholder="请选择接入点"
                    showSearch
                    style={{ width: '100%' }}
                    allowClear
                    // mode="multiple"
                    disabled={query?.id}>
                    {eventPointSelect?.map((v) => {
                      return (
                        <Option key={v.key} value={v.code}>
                          {v.desc}
                        </Option>
                      )
                    })}
                  </Select>
                </FormItem>
              </Col>
              {/* <Col span={24}>
              <FormItem label="分发条件">
                <SqlMap />
              </FormItem>
            </Col> */}
              <Col span={24}>
                <FormItem
                  label="数据库字段映射"
                  tooltip="持久化保存，不允许使用明文字段!"
                  name="databaseColumns"
                  {...layout2}>
                  <DistributeCondition
                    tenantId={details?.tenantId}
                    epNo={epNo}
                    form={form}
                    maxCount={DATABASE_COLUMNS_MAX_COUNT}
                  />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem label="策略描述" name="desc">
                  <TextArea placeholder="请输入" rows={4} />
                </FormItem>
              </Col>
              {isTeant && (
                <>
                  <Col span={24}>
                    <FormItem
                      label="风险事件-Rules表"
                      name="eventDataRulesEnabled"
                      valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                    </FormItem>
                  </Col>
                  <Col span={24}>
                    <FormItem
                      label="风险事件-Scenes表"
                      name="eventDataScenesEnabled"
                      valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                    </FormItem>
                  </Col>
                </>
              )}

              <Col span={24}>
                <FormItem label="是否启用" name="enabled" valuePropName="checked">
                  <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                </FormItem>
              </Col>
              {isTeant && (
                <>
                  <Col span={24}>
                    <FormItem label="是否为核心" name="core" valuePropName="checked">
                      <Switch
                        checkedChildren="核心"
                        unCheckedChildren="非核心"
                        onChange={onCoreChange}
                      />
                    </FormItem>
                  </Col>
                  <Col span={24}>
                    <FormItem label="索引滚动" name="useRollingIndex" valuePropName="checked">
                      <Switch
                        checkedChildren="是"
                        unCheckedChildren="否"
                        onChange={rollingIndexChange}
                      />
                    </FormItem>
                  </Col>
                  <Col span={24}>
                    <FormItem label="MIX索引" name="useMix" valuePropName="checked">
                      <Switch checkedChildren="是" unCheckedChildren="否" onChange={mixChange} />
                    </FormItem>
                  </Col>
                  <Col span={24}>
                    <FormItem
                      label="混合扫描"
                      name="mixScan"
                      valuePropName="checked"
                      tooltip="注:事件存储方式切换时，开启此开关可以兼容旧版数据，但会损耗一定的系统性能!">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                    </FormItem>
                  </Col>
                  <Col span={24}>
                    <FormItem
                      label="外卡备份（集群双写）"
                      name="useFCardBackup"
                      valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                    </FormItem>
                  </Col>
                  <Col span={24}>
                    <FormItem
                      label="存储时间"
                      name="storageDays"
                      rules={[{ required: true, message: '请选择存储时间' }]}
                      wrapperCol={{ span: 4 }}
                      initialValue={30}>
                      <Select placeholder="请选择" disabled={storageDaysReadOnly}>
                        <Option value={3}>3天</Option>
                        <Option value={10}>10天</Option>
                        <Option value={30}>30天</Option>
                        <Option value={60}>60天</Option>
                        <Option value={90}>90天</Option>
                        <Option value={365}>120天</Option>
                        <Option value={180}>180天</Option>
                      </Select>
                    </FormItem>
                  </Col>
                </>
              )}
            </Row>
          </Form>
          <div className="details_footer">
            <Space size={'large'}>
              <Button type="primary" onClick={onFinish}>
                保存
              </Button>
              <Button
                onClick={() => {
                  goto('/distributionPolicy/list')
                }}>
                返回列表页
              </Button>
            </Space>
          </div>
        </Spin>
      </Card>
    </div>
  )
}
export default Index
