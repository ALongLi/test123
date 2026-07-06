import { Button, Card, Col, Form, Input, message, Modal, Row, Select, Space } from 'antd'
import { useEffect, useState } from 'react'

import ProForm, {
  ProFormDependency,
  ProFormDigit,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import DataProxyExpr from '@/components/DataProxyExpr'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'
import { createFeiShuGroup, queryFeiShuGroupList } from '@/services/fact-monitor/definition'
import { convertStrToExpression } from '@/utils/expression'
import { useLocation } from 'react-router-dom'
import { getCircuitBreakerConfigDetail, saveCircuitBreakerConfig } from '@/services/dataproxy'
import { useAsyncEffect } from 'ahooks'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function CircuitConfig({ goto, query }) {
  const [form] = Form.useForm()
  const location = useLocation()

  const { type, parentConfigId, configId } = query || {}
  const [details, setDetails] = useState(() => location?.state || {})

  const [allUser, setAllUser] = useState([])
  const [fsGroupOptions, setFsGroupOptions] = useState([])
  const [fsModalOpen, setFsModalOpen] = useState(false)
  const [fsForm] = Form.useForm()

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const monitorRes = await getMonitorEnum()
        setAllUser(monitorRes?.body?.allUser || [])
        const fsRes = await queryFeiShuGroupList()
        const groups = (fsRes?.body || []).map((g) => ({ value: g.groupId, label: g.groupName }))
        setFsGroupOptions(groups)
      } catch (e) {
        console.error(e)
      }
    }
    loadOptions()
  }, [])

  useAsyncEffect(async () => {
    if (configId) {
      const { body } = await getCircuitBreakerConfigDetail(configId)
      form.setFieldsValue(body)
    }
  }, [])
  const submit = async (values) => {
    console.log('params--入参', values)

    const payload = {
      configId,
      parentConfigId,
      ...values,
    }
    const res = await saveCircuitBreakerConfig(payload)
    if (res?.code === '0') {
      message.success('保存成功')
      goto(`/dataproxy/access/test/security-config?ruleNo=${parentConfigId}`)
    } else {
      message.error(res?.message || '保存失败')
    }

    // goto('/dataproxy/access/test')
  }

  const customFilterOption = (inputValue, option) => {
    const v = inputValue?.toLowerCase() || ''
    return (
      option?.label?.toLowerCase?.()?.includes?.(v) ||
      String(option?.value ?? '')
        .toLowerCase()
        .includes(v)
    )
  }

  return (
    <div>
      <ProForm
        form={form}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{
          circuitType: 0,
          ...details,
        }}>
        <Card title="基本信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="name"
                label="熔断规则名称"
                readonly={type === 'view'}
                placeholder="请输入"
                rules={[{ required: true, message: '请输入熔断规则名称' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormTextArea
                readonly={type === 'view'}
                name="desc"
                label="熔断规则描述"
                placeholder="请输入"
              />
            </Col>
            <Col span={24}>
              <ProFormTextArea
                readonly={type === 'view'}
                name="remark"
                label="备注"
                placeholder="请输入"
              />
            </Col>
          </Row>
        </Card>

        <Card title="熔断条件" size="small">
          <DataProxyExpr
            title=""
            exprName={['conditionList', 'expr']}
            conditionsName={['conditionList', 'conditions']}
            layout={{
              labelCol: {
                span: 2,
              },
              wrapperCol: {
                span: 22,
              },
            }}
          />
        </Card>

        <Card title="熔断配置">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="slidingWindowType"
                label="熔断类型"
                rules={[{ required: true, message: '不能为空' }]}
                placeholder="请选择"
                readonly={type === 'view'}
                options={[
                  { label: '时间窗口', value: 0 },
                  { label: '计数窗口', value: 1 },
                ]}
              />
            </Col>
            <Col span={24}>
              <ProFormDependency name={['slidingWindowType']}>
                {({ slidingWindowType }) => {
                  return (
                    <ProFormDigit
                      name="slidingWindowSize"
                      readonly={type === 'view'}
                      label={`熔断窗口大小(${slidingWindowType == 1 ? '次' : '秒'})`}
                      rules={[{ required: true, message: '不能为空' }]}
                      placeholder="请输入"
                      fieldProps={{ min: 0 }}
                    />
                  )
                }}
              </ProFormDependency>
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="minimumNumberOfCalls"
                readonly={type === 'view'}
                label="最小调用次数"
                rules={[{ required: true, message: '不能为空' }]}
                placeholder="请输入"
                fieldProps={{ min: 0 }}
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="failureRateThreshold"
                label="失败率阈值"
                readonly={type === 'view'}
                rules={[{ required: true, message: '不能为空' }]}
                placeholder="请输入（如百分比）"
                fieldProps={{ min: 0 }}
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="slowCallDurationThreshold"
                label="慢调用时间阈值"
                readonly={type === 'view'}
                rules={[{ required: true, message: '不能为空' }]}
                placeholder="请输入（如毫秒）"
                fieldProps={{ min: 0 }}
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="slowCallRateThreshold"
                label="慢调用比率阈值"
                readonly={type === 'view'}
                rules={[{ required: true, message: '不能为空' }]}
                placeholder="请输入（如百分比）"
                fieldProps={{ min: 0 }}
              />
            </Col>
            {/* 本期不做，先隐藏 */}
            {/* <Col span={24}>
              <ProFormText
                name="fallbackValue"
                readonly={type === 'view'}
                label="熔断兜底值"
                placeholder="请输入"
              />
            </Col> */}
          </Row>
        </Card>

        <Card title="通知配置">
          <Row>
            <Col span={24}>
              <Form.Item name={['notificationConfig', 'alertPersonnel']} label="告警人员">
                <Select
                  mode="multiple"
                  placeholder="请选择告警人员"
                  options={allUser}
                  filterOption={customFilterOption}
                  showSearch
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item label="告警飞书群">
                <div style={{ display: 'flex', gap: 8 }}>
                  <Form.Item name={['notificationConfig', 'alertFeishuGroups']} noStyle>
                    <Select
                      mode="multiple"
                      placeholder="请选择告警飞书群"
                      options={fsGroupOptions}
                      filterOption={customFilterOption}
                      showSearch
                      style={{ flex: 1, minWidth: 200 }}
                    />
                  </Form.Item>
                  <Button type="link" onClick={() => setFsModalOpen(true)}>
                    新增
                  </Button>
                </div>
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <div className="details_footer">
          <Space size="large">
            {type !== 'view' && (
              <>
                <Button type="primary" htmlType="submit">
                  保存
                </Button>
              </>
            )}
            <Button
              onClick={() => {
                goto(`/dataproxy/access/test/security-config?ruleNo=${parentConfigId}`)
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>

      <Modal
        title="新建飞书群聊"
        open={fsModalOpen}
        onCancel={() => setFsModalOpen(false)}
        onOk={async () => {
          try {
            const values = await fsForm.validateFields()
            const res = await createFeiShuGroup({
              groupId: values.groupId,
              groupName: values.groupName,
            })
            if (res?.code === '0') {
              const refresh = await queryFeiShuGroupList()
              const groups = (refresh?.body || []).map((g) => ({
                value: g.groupId,
                label: g.groupName,
              }))
              setFsGroupOptions(groups)
              setFsModalOpen(false)
              fsForm.resetFields()
              message.success('新增成功')
            } else {
              message.error(res?.message || '新增失败')
            }
          } catch (e) {
            console.error(e)
          }
        }}>
        <Form form={fsForm} layout="vertical">
          <Form.Item
            label="群ID"
            name="groupId"
            rules={[{ required: true, message: '请输入群ID' }]}>
            <Input placeholder="请输入群ID" />
          </Form.Item>
          <Form.Item
            label="群名称"
            name="groupName"
            rules={[{ required: true, message: '请输入群名称' }]}>
            <Input placeholder="请输入群名称" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default withNavigation(CircuitConfig)
