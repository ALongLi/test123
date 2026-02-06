import { Button, Card, Checkbox, Col, Form, Input, message, Row, Select, Space } from 'antd'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { useRef, useState } from 'react'

import ProForm, {
  ProFormCheckbox,
  ProFormList,
  ProFormRadio,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'

import { Expression } from '@/components'
import { withNavigation } from '@/components/BasePage'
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

function Detail({ goto }) {
  const [form] = Form.useForm()
  const location = useLocation()
  const formRef = useRef()
  const [details] = useState(() => location?.state || {})

  const submit = async (values) => {
    const cacheConditionStr = convertExpressionToStrEmpty({
      conditions: values?.cacheCondition_condition,
      expr: values?.cacheCondition_expr,
    })
    const writeConditionStr = convertExpressionToStrEmpty({
      conditions: values?.writeCacheCondition_condition,
      expr: values?.writeCacheCondition_expr,
    })
    const readConditionStr = convertExpressionToStrEmpty({
      conditions: values?.readCacheCondition_condition,
      expr: values?.readCacheCondition_expr,
    })
    const params = {
      ...values,
      cacheCondition: cacheConditionStr,
      writeCacheCondition: writeConditionStr,
      readCacheCondition: readConditionStr,
    }
    ;[
      'cacheCondition_condition',
      'cacheCondition_expr',
      'writeCacheCondition_condition',
      'writeCacheCondition_expr',
      'readCacheCondition_condition',
      'readCacheCondition_expr',
    ].forEach((k) => delete params[k])
    console.log('params--入参', params)
    // TODO: 调用缓存规则保存接口
    message.success('保存成功')
    goto('/dataproxy/access/test')
  }

  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{
          ...details,
          cacheCondition_condition:
            convertStrToExpression(details?.cacheCondition)?.conditions || [],
          cacheCondition_expr: convertStrToExpression(details?.cacheCondition)?.expr || '',
          writeCacheCondition_condition:
            convertStrToExpression(details?.writeCacheCondition)?.conditions || [],
          writeCacheCondition_expr:
            convertStrToExpression(details?.writeCacheCondition)?.expr || '',
          readCacheCondition_condition:
            convertStrToExpression(details?.readCacheCondition)?.conditions || [],
          readCacheCondition_expr: convertStrToExpression(details?.readCacheCondition)?.expr || '',
          cacheStrategy: 'local',
          cacheDurationUnit: 'ms',
          cacheKeys: details?.cacheKeys?.length
            ? details.cacheKeys
            : [{ path: '', pushWhenEmpty: false }],
        }}>
        <Card title="基本信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="ruleName"
                label="缓存规则名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入缓存规则名称' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormTextArea name="ruleDesc" label="缓存规则描述" placeholder="请输入" />
            </Col>
            <Col span={24}>
              <ProFormText name="priority" label="优先级" placeholder="请输入" />
            </Col>
            <Col span={24}>
              <ProFormRadio.Group
                name="cacheStrategy"
                label="缓存策略"
                options={[
                  { label: '本地', value: 'local' },
                  { label: '远程', value: 'remote' },
                ]}
              />
            </Col>
            <Col span={24}>
              <Form.Item label="缓存时长">
                <Space>
                  <Form.Item name="cacheDuration" noStyle>
                    <Input type="number" placeholder="请输入" min={0} style={{ width: 120 }} />
                  </Form.Item>
                  <Form.Item name="cacheDurationUnit" noStyle>
                    <Select
                      options={[
                        { label: 'ms', value: 'ms' },
                        { label: 's', value: 's' },
                        { label: 'min', value: 'min' },
                      ]}
                      style={{ width: 80 }}
                    />
                  </Form.Item>
                </Space>
              </Form.Item>
            </Col>
            <Col span={24}>
              <ProFormTextArea name="remark" label="备注" placeholder="请输入" />
            </Col>
          </Row>
        </Card>

        <Card title="缓存条件" size="small">
          <Form.Item wrapperCol={{ span: 15 }}>
            <Expression title="" name="cacheCondition" />
          </Form.Item>
        </Card>

        <Card title="缓存主键">
          <ProFormList
            name={['default', 'users']}
            label="主键列表"
            initialValue={[
              {
                name: '1111',
              },
            ]}
            itemContainerRender={(doms) => {
              return <ProForm.Group>{doms}</ProForm.Group>
            }}
            copyIconProps={false}
            // deleteIconProps={false}
            // creatorButtonProps={{
            //   creatorButtonText: '添加主键',
            //   style: { width: '200px' },
            // }}
            alwaysShowItemLabel>
            {(f, index, action) => {
              console.log(f, index, action)
              return (
                <>
                  <ProFormText initialValue={index} name="rowKey" label={`第 ${index} 路径`} />
                  <ProFormCheckbox name="name" key="name" label="为空仍推送" />
                </>
              )
            }}
          </ProFormList>
        </Card>

        <Card title="写缓存条件" size="small">
          <Form.Item wrapperCol={{ span: 15 }}>
            <Expression title="" name="writeCacheCondition" />
          </Form.Item>
        </Card>

        <Card title="读缓存条件" size="small">
          <Form.Item wrapperCol={{ span: 15 }}>
            <Expression title="" name="readCacheCondition" />
          </Form.Item>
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
    </div>
  )
}

export default withNavigation(Detail)
