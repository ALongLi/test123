import { withNavigation } from '@/components/BasePage'
import { forwardSave, getDetail } from '@/services/vertification-forward'
import ProForm, {
  ProFormDependency,
  ProFormList,
  ProFormSelect,
  ProFormSwitch,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
import { Expression } from '@/components/Expression'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { useAsyncEffect } from 'ahooks'
import { Button, Card, Form, message, Space } from 'antd'
import { useRef, useState } from 'react'

const layout = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 10,
  },
}

function Details({ goto, query, eventPointWrite }) {
  const [form] = Form.useForm()
  const formRef = useRef()
  const { id, type } = query
  const [expressionValue, setExpressionValue] = useState({})

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    let customCondition = null;
    if (values.customConditionEnable) {
        // 使用工具函数转换格式
        // convertExpressionToStr 需要的对象结构是 { expr: ..., conditions: ... }
        const expressionObj = {
            expr: values.customCondition_expr,
            conditions: values.customCondition_condition
        };
        customCondition = convertExpressionToStr(expressionObj);
    }
    const submitValues = { ...values };
    delete submitValues.customCondition_condition;
    delete submitValues.customCondition_expr;
    const { code, message: msg } = await forwardSave({
      ...submitValues,
      id,
      uidPaths: values?.uidPaths?.map((item) => item.name) || null,
      customCondition,
    })

    if (code === '0') {
      message.success(msg)
      goto(`/vertification-forward`)
    }
  }
  useAsyncEffect(async () => {
    if (query?.id) {
      let res = await getDetail(id)
      if (res.code === '0') {
        // 使用工具函数解析后端返回的字符串
        const customConditionObj = convertStrToExpression(res?.body?.customCondition);
        
        setExpressionValue(customConditionObj);
        form.setFieldsValue({
          ...res?.body,
          uidPaths: res?.body?.uidPaths?.map((item) => ({ name: item })) || null,
          customCondition_condition: customConditionObj?.conditions || [],
          customCondition_expr: customConditionObj?.expr || '',
        })
      }
    }
  }, [id])
  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        labelWrap={true}
        submitter={false}
        onFinish={submit}
        initialValues={{
          allForward: false,
          enable: false,
          uidForward: false,
          reqBrand: false,
        }}>
        <Card title="验证流量配置">
          <ProFormSelect
            label="cp点"
            width="md"
            name="epNo"
            showSearch
            valueEnum={eventPointWrite.selectMap}
            // onChange={(value) => {
            //   formRef?.current?.resetFields(['applyScope'])
            //   setCurApplyScope(value)
            // }}
            disabled={type == 'view'}
            rules={[{ required: true, message: '这是必填项' }]}
          />

          <ProFormSwitch name="allForward" label="是否全量转发" disabled={type == 'view'} />
          <ProFormSwitch
            name="enable"
            label="状态"
            checkedChildren="开启"
            unCheckedChildren="关闭"
            disabled={type == 'view'}
          />

          <ProFormSwitch
            name="uidForward"
            label="uid转发"
            disabled={type == 'view'}
            // initialValue={id ? '' : true}
          />
          <ProFormDependency name={['uidForward']}>
            {({ uidForward }) => {
              if (uidForward) {
                return (
                  <ProFormList
                    name="uidPaths"
                    label="uid取值路径"
                    rules={[{ required: true, message: '这是必填项' }]}
                    creatorButtonProps={{
                      position: 'bottom',
                      creatorButtonText: '添加一行数据',
                      disabled: type == 'view',
                    }}>
                    {() => {
                      return (
                        <>
                          <ProFormText
                            width="xl"
                            name="name"
                            disabled={type == 'view'}
                            rules={[{ required: true, message: '这是必填项' }]}
                          />
                        </>
                      )
                    }}
                  </ProFormList>
                )
              }
            }}
          </ProFormDependency>

          <ProFormSwitch
            name="reqBrand"
            label="cp点是否支持reqBrand"
            disabled={type == 'view'}
            // initialValue={id ? '' : true}
          />
          <ProFormSwitch name="udlForward" label="udl转发" disabled={type == 'view'} />
          <ProFormSwitch name="customConditionEnable" label="自定义转发条件" disabled={type == 'view'} />
          <ProFormDependency name={['customConditionEnable']}>
            {({ customConditionEnable }) => {
              if (customConditionEnable) {
                return (
                  <Expression 
                    name="customCondition" 
                    type={type} 
                    value={expressionValue} 
                    onChange={setExpressionValue} 
                    required={true}
                    layout={{
                      labelCol: { xs: { span: 3 }, sm: { span: 3 } },
                      wrapperCol: { xs: { span: 21 }, sm: { span: 21 } }
                    }}
                  />
                )
              }
            }}
          </ProFormDependency>
          <ProFormTextArea label="描述" name="desc" />
        </Card>
        <div className="details_footer">
          <Space size={'large'}>
            {type != 'view' && (
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            )}
            <Button
              onClick={() => {
                goto('/vertification-forward')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Details)
