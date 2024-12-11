import { Button, Card, Form, message, Space, Input } from 'antd'
import { CloseCircleOutlined } from '@ant-design/icons'
import React, { useRef, useState, useEffect } from 'react'
import ProForm, {
  ProFormCheckbox,
  ProFormText,
  ProFormSelect,
  ProFormList,
  ProFormTextArea,
  ProFormDigit,
  ProFormGroup,
  ProFormSwitch
} from '@ant-design/pro-form'
import { withNavigation } from '@/components/BasePage'
import { saveFullLinkConfig, getDetail } from '@/services/fulllink-cloud'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils'
import { useAsyncEffect } from 'ahooks'
import { circuitBreakerOpenEnum, circuitBreakerCloseEnum, thresholdTypeEnum } from '@/config/circuitBreaker'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'

const layoutWithLabel = {
  labelCol: {
    flex: '140px',
  },
  wrapperCol: {
    span: 10,
  },
}
const layout = {
  labelCol: {
    xs: { span: 4 },
    lg: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 18 },
    lg: { span: 22 },
  },
}

function Details({ goto, query }) {
  const [form] = Form.useForm()
  const formRef = useRef()
  const { ruleNo, type, ruleVersion } = query
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const [details, setDetails] = useState({})
  console.log("🚀 ~ Details ~ details:", details)
  const [circuitBreakerStatusEnum, setCircuitBreakerStatusEnum] = useState({})
  const [allUser, setAllUser] = useState([])

  useAsyncEffect(async () => {
    if (ruleNo) {
      let { code, body } = await getDetail(ruleNo, ruleVersion)
      if (code === '0') {
        // 把circuitBreakerConfig的属性提取出来
        const { circuitBreakerConfig, ...resBody } = body
        const newBody = { ...resBody, ...circuitBreakerConfig }
        if (body.circuitBreaker) {
          console.log("111")
          setCircuitBreakerStatusEnum(circuitBreakerOpenEnum)
        } else {
          console.log("222")
          setCircuitBreakerStatusEnum(circuitBreakerCloseEnum)
        }

        // form.resetFields()
        const { eventPointConfigs } = newBody
        const newEventPointConfigs = eventPointConfigs.map(item => {
          return {
            ...item,
            startEventPoint: item?.startEventPoint || false,
            keyPaths: item?.keyPaths ? item?.keyPaths?.join('\n') : null
          }
        })
        form.setFieldsValue({
          ...newBody,
          eventPointConfigs: newEventPointConfigs
        })
        setDetails({
          ...newBody,
          eventPointConfigs: newEventPointConfigs
        })
      }
    }
  }, [ruleNo])

  useEffect(() => {
    (async () => {
      const monitorEnum = await getMonitorEnum()
      setAllUser(monitorEnum.body?.allUser || {})
    })()
  }, [])


  /**
   * 保存
   */
  const submit = async (values) => {
    // 重新构建circuitBreakerConfig属性
    const valuesCopy = JSON.parse(JSON.stringify(values))
    const {
      thresholdType,
      timeRange,
      receivers,
      absoluteThreshold,
      threshold,
      requestVolume
    } = valuesCopy
    const circuitBreakerConfig = Object.fromEntries([
      ['thresholdType', thresholdType],
      ['timeRange', timeRange],
      ['receivers', receivers],
      ['absoluteThreshold', absoluteThreshold],
      ['threshold', threshold],
      ['requestVolume', requestVolume],
    ].filter(([_, value]) => value !== undefined))
    // 从valuesCopy中删除已经被写入到circuitBreakerConfig的属性
    for (const key in circuitBreakerConfig) {
      if (circuitBreakerConfig.hasOwnProperty(key)) {
        delete valuesCopy[key]
      }
    }

    const { eventPointConfigs } = valuesCopy
    type == 'edit' ? valuesCopy['id'] = details?.id : null
    const newEventPointConfigs = eventPointConfigs.map(item => {
      return {
        ...item,
        startEventPoint: item?.startEventPoint || false,
        keyPaths: item?.keyPaths.trim().length != 0 ? item?.keyPaths?.split('\n') : []
      }
    })

    const { code, message: msg } = await saveFullLinkConfig({
      ...valuesCopy,
      circuitBreakerConfig: circuitBreakerConfig,
      eventPointConfigs: newEventPointConfigs,
    })

    if (code == '0') {
      message.success(msg || '保存成功')
      goto('/tool/fulllink-cloud')
    }

  }

  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layoutWithLabel}
        layout="horizontal"
        labelAlign="right"
        labelWrap={true}
        submitter={false}
        onFinish={submit}
        onValuesChange={(changedValues, allValues) => {
          if ('circuitBreaker' in changedValues) {
            if (changedValues.circuitBreaker) {
              setCircuitBreakerStatusEnum(circuitBreakerOpenEnum)
              form.setFieldsValue({
                circuitBreakerStatus: 'run'
              })
            } else {
              setCircuitBreakerStatusEnum(circuitBreakerCloseEnum)
              form.setFieldsValue({
                circuitBreakerStatus: 'close'
              })
            }
          }
        }}
      >
        <Card title="基础信息">
          <ProFormText label="编号" name="configNo" disabled placeholder="编号自动生成" />
          <ProFormTextArea label="开量描述" name="configDesc" placeholder="请输入开量描述" disabled={type == 'view'} />
          <ProFormText disabled={type == 'view'} label="开量key值" name="keyDesc" placeholder="开量key值名称，uid" rules={[{ required: true, message: '请输入开量key值' }]} />
          <ProFormDigit label="每天开量数量" name="maxRunTimes" width='xs' disabled={type == 'view'} />
        </Card>

        <Card title="配置信息">
          <ProFormList
            name="eventPointConfigs"
            label=""
            min={1}
            rules={[{ required: true, message: '这是必填项' }]}
            copyIconProps={false}
            creatorButtonProps={{
              creatorButtonText: '添加接入点',
              style: { width: '200px' },
              disabled: type == 'view',
            }}
            deleteIconProps={{
              Icon: CloseCircleOutlined,
              tooltipText: '删除',
            }}
            {...layout}
          >
            <ProFormGroup key="group">
              <ProFormSelect width='md' showSearch rules={[{ required: true, message: '这是必填项' }]} name="eventPoint" label="接入点" valueEnum={eventPointSelectEnum} disabled={type == 'view'} />
              <ProFormCheckbox name="startEventPoint" label="起始接入点" disabled={type == 'view'} />
              <ProFormTextArea
                width='lg'
                rules={[{ required: true, message: '这是必填项' }]}
                name="keyPaths"
                label="key值取值路径"
                placeholder='开量key值接入点下的取值路径，如eventBody.uid（可换行配置多个取值路径）'
                disabled={type == 'view'} />
            </ProFormGroup>
          </ProFormList>
        </Card>

        <Card title="熔断配置">
          <ProFormSwitch width='lg' label="开启熔断" name="circuitBreaker"
            rules={[{
              required: true,
            },]}
          />
          <ProFormSelect width='lg' label="熔断状态" name="circuitBreakerStatus" valueEnum={circuitBreakerStatusEnum}
            rules={[{
              required: true,
              message: '请选择熔断状态！',
            },]}
          />
          {form.getFieldValue('circuitBreaker') &&
            <>
              <ProFormSelect width='lg' label="阈值类型" name='thresholdType' valueEnum={thresholdTypeEnum}
                rules={[{
                  required: true,
                  message: '请输入阈值类型！',
                },]}
              />
              <Form.Item noStyle dependencies={['thresholdType']}>
                {({ getFieldValue }) => {
                  return getFieldValue('thresholdType') === 'absolute' && (
                    <ProFormDigit width='lg' label="熔断阈值(笔数)" name="absoluteThreshold" placeholder="请输入熔断阈值" addonAfter='笔' min={1} initialValue={10} fieldProps={{ precision: 0 }
                    }
                      rules={[{
                        required: true,
                        message: '请输入熔断阈值！',
                      },]}
                    />
                  )
                }}
              </Form.Item>
              <Form.Item noStyle dependencies={['thresholdType']} >
                {({ getFieldValue }) => {
                  return getFieldValue('thresholdType') === 'percentage' && (
                    <ProFormDigit width='lg' label="熔断阈值(百分比)" name="threshold" placeholder="请输入熔断阈值" addonAfter='%' min={0} max={100} initialValue={50}
                      rules={[
                        {
                          required: true,
                          message: '请输入熔断阈值！',
                        },
                        {
                          validator: (_, value) => {
                            if (value >= 100) {
                              return Promise.reject(new Error('熔断阈值(百分比)必须小于100！'))
                            }
                            return Promise.resolve()
                          },
                        },
                      ]}
                    />
                  )
                }}
              </Form.Item>
              <Form.Item noStyle dependencies={['thresholdType']} >
                {({ getFieldValue }) => {
                  return getFieldValue('thresholdType') === 'percentage' && (
                    <ProFormText width='lg' label="请求量" name="requestVolume" placeholder="请输入请求量" addonAfter='笔' initialValue={5} min={1} fieldProps={{ precision: 0 }}
                      rules={[{
                        required: true,
                        message: '请输入请求量！',
                      },]}
                    />
                  )
                }}
              </Form.Item>
              <ProFormDigit width='lg' label="统计窗口" name="timeRange" addonAfter='分钟' fieldProps={{ precision: 0 }}
                rules={[{
                  required: true,
                  message: '请输入统计窗口！',
                },]}
              />
              <ProFormSelect width='lg' fieldProps={{ mode: 'multiple' }} label="告警接收人" name="receivers" options={allUser} />
            </>
          }
        </Card>

        {type == 'edit' &&
          <Card>
            <ProFormTextArea
              label='变更描述'
              name='comment'
              disabled={type == 'view'}
              rules={[{ required: true, message: '请输入变更描述' }]} />
          </Card>
        }

        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/tool/fulllink-cloud')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>

    </div >
  )


}

export default withNavigation(Details)