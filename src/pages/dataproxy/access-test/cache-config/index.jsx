import { Button, Card, Col, Form, message, Row, Space } from 'antd'
import { useRef, useState } from 'react'

import ProForm, {
  ProFormCheckbox,
  ProFormDigit,
  ProFormList,
  ProFormRadio,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import DataProxyExpr from '@/components/DataProxyExpr'
import { getCacheConfigDetail, saveCacheConfig } from '@/services/dataproxy'
import { useLocation } from 'react-router-dom'
import { TIMEOUT_UNIT_OPTIONS } from '@/pages/dataproxy/components/timeout-info'
import { useAsyncEffect } from 'ahooks'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function Detail({ goto, query }) {
  const { parentConfigId, configId, type } = query
  const [form] = Form.useForm()
  const location = useLocation()
  const formRef = useRef()
  const [details] = useState(() => location?.state || {})

  useAsyncEffect(async () => {
    if (configId) {
      const { body } = await getCacheConfigDetail(configId)
      formRef.current.setFieldsValue(body)
    }
  }, [])

  const submit = async (values) => {
    const params = {
      configId,
      parentConfigId,
      ...values,
    }

    const res = await saveCacheConfig(params)
    if (res.code === '0') {
      message.success('保存成功')
      goto(`/dataproxy/access/test/security-config?ruleNo=${parentConfigId}`)
    } else {
      message.error('保存失败')
    }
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
          timeoutUnit: 'MILLISECONDS',
          ...details,
        }}>
        <Card title="基本信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="name"
                label="缓存规则名称"
                readonly={type === 'view'}
                placeholder="请输入"
                rules={[{ required: true, message: '请输入缓存规则名称' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormTextArea
                readonly={type === 'view'}
                name="desc"
                label="缓存规则描述"
                placeholder="请输入"
              />
            </Col>
            <Col span={24}>
              <ProFormDigit
                readonly={type === 'view'}
                name="priority"
                label="优先级"
                rules={[{ required: true, message: '不能为空' }]}
                placeholder="请输入"
              />
            </Col>
            <Col span={24}>
              <ProFormRadio.Group
                name="cacheStrategy"
                readonly={type === 'view'}
                label="缓存策略"
                rules={[{ required: true, message: '不能为空' }]}
                options={[
                  { label: '本地', value: 0 },
                  { label: 'redis', value: 1 },
                  { label: '本地+redis', value: 2 },
                ]}
              />
            </Col>
            <Col span={24}>
              <ProForm.Item label="缓存时长">
                <Space.Compact block style={{ maxWidth: 480 }}>
                  <ProFormDigit
                    name="cacheTTL"
                    readonly={type === 'view'}
                    noStyle
                    rules={[{ required: true, message: '不能为空' }]}
                    // rules={[{ required: true, message: '请输入' }]}
                    fieldProps={{
                      min: 0,
                      precision: 0,
                      style: { width: '55%' },
                    }}
                  />
                  <ProFormSelect
                    name="timeoutUnit"
                    readonly={type === 'view'}
                    noStyle
                    options={TIMEOUT_UNIT_OPTIONS}
                    // rules={[{ required: true, message: '请选择时间单位' }]}
                    fieldProps={{
                      placeholder: '请选择',
                      style: { width: '45%', minWidth: 160 },
                    }}
                  />
                </Space.Compact>
              </ProForm.Item>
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

        <Card title="缓存条件" size="small">
          {/* <Form.Item wrapperCol={{ span: 15 }}>
            <Expression title="" name="cacheCondition" />
          </Form.Item> */}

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

        <Card title="缓存主键">
          <ProFormList
            name="cacheKeyList"
            label="主键列表"
            initialValue={[{ path: '', pushBlank: false }]}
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
                  <ProFormText
                    name="path"
                    label={`路径`}
                    rules={[{ required: true, message: '请输入路径' }]}
                  />
                  <ProFormCheckbox name="pushBlank" key="name" label="为空仍推送" />
                </>
              )
            }}
          </ProFormList>
        </Card>

        <Card title="写缓存条件" size="small">
          <DataProxyExpr
            title=""
            exprName={['writeConditionList', 'expr']}
            conditionsName={['writeConditionList', 'conditions']}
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

        <Card title="读缓存条件" size="small">
          <DataProxyExpr
            title=""
            exprName={['readConditionList', 'expr']}
            conditionsName={['readConditionList', 'conditions']}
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
    </div>
  )
}

export default withNavigation(Detail)
