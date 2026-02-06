import { Button, Card, Col, Form, Input, message, Modal, Row, Select, Space } from 'antd'
import { useEffect, useState } from 'react'

import ProForm, {
  ProFormDigit,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'

import { Expression } from '@/components'
import { withNavigation } from '@/components/BasePage'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'
import { queryFeiShuGroupList, createFeiShuGroup } from '@/services/fact-monitor/definition'
import { convertExpressionToStrEmpty, convertStrToExpression } from '@/utils/expression'
import { useLocation } from 'react-router-dom'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function CircuitConfig({ goto, query: queryProp }) {
  const [form] = Form.useForm()
  const location = useLocation()
  const query =
    queryProp ||
    (() => {
      const s = location?.search || ''
      const params = new URLSearchParams(s)
      return { type: params.get('type'), ruleNo: params.get('ruleNo') }
    })()
  const { type } = query || {}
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

  const submit = async (values) => {
    const cond = values?.circuitCondition_condition
    const expr = values?.circuitCondition_expr
    if (!cond?.length && !expr) {
      message.warning('请完成熔断条件')
      return
    }
    const circuitConditionStr = convertExpressionToStrEmpty({
      conditions: cond,
      expr,
    })
    const params = {
      ...values,
      circuitCondition: circuitConditionStr,
    }
    delete params.circuitCondition_condition
    delete params.circuitCondition_expr
    console.log('params--入参', params)
    // TODO: 调用熔断保存接口
    message.success('保存成功')
    goto('/dataproxy/access/test')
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
          ...details,
          circuitCondition_condition:
            convertStrToExpression(details?.circuitCondition)?.conditions || [],
          circuitCondition_expr: convertStrToExpression(details?.circuitCondition)?.expr || '',
          circuitType: 'TIME_BASED',
        }}>
        <Card title="基本信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="ruleName"
                label="熔断规则名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入熔断规则名称' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormTextArea name="ruleDesc" label="熔断规则描述" placeholder="请输入" />
            </Col>
            <Col span={24}>
              <ProFormTextArea name="remark" label="备注" placeholder="请输入" />
            </Col>
          </Row>
        </Card>

        <Card title="熔断条件" size="small">
          <Form.Item wrapperCol={{ span: 15 }}>
            <Expression title="" name="circuitCondition" />
          </Form.Item>
        </Card>

        <Card title="熔断配置">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="circuitType"
                label="熔断类型"
                placeholder="请选择"
                options={[
                  { label: 'TIME_BASED', value: 'TIME_BASED' },
                  { label: 'COUNT_BASED', value: 'COUNT_BASED' },
                ]}
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="circuitWindow"
                label="熔断窗口"
                placeholder="请输入"
                fieldProps={{ min: 0 }}
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="minCallCount"
                label="最小调用次数"
                placeholder="请输入"
                fieldProps={{ min: 0 }}
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="failureRateThreshold"
                label="失败率阈值"
                placeholder="请输入（如百分比）"
                fieldProps={{ min: 0 }}
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="slowCallTimeThreshold"
                label="慢调用时间阈值"
                placeholder="请输入（如毫秒）"
                fieldProps={{ min: 0 }}
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="slowCallRateThreshold"
                label="慢调用比率阈值"
                placeholder="请输入（如百分比）"
                fieldProps={{ min: 0 }}
              />
            </Col>
            <Col span={24}>
              <ProFormText name="fallbackValue" label="熔断兜底值" placeholder="请输入" />
            </Col>
          </Row>
        </Card>

        <Card title="通知配置">
          <Row>
            <Col span={24}>
              <Form.Item name="alarmUsers" label="告警人员">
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
                  <Form.Item name="alarmFeishuGroups" noStyle>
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
