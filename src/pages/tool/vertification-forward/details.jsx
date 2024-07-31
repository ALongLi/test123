import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState, useEffect } from 'react'
import ProForm, {
  ProFormSwitch,
  ProFormText,
  ProFormSelect,
  ProFormList,
  ProFormTextArea,
  ProFormDependency,
} from '@ant-design/pro-form'
import { withNavigation } from '@/components/BasePage'
import { updateConfig, addConfig, getConfigDetail } from '@/services/vertification-rule'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils'
import { forwardSave, getDetail } from '@/services/vertification-forward'
import { useAsyncEffect } from 'ahooks'

const layout = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 10,
  },
}

function Details({ goto, query }) {
  const [form] = Form.useForm()
  const formRef = useRef()
  const { id, type } = query

  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)

  const eventPointSelectEnum = getEnumMap(eventPointSelect)

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const { code, message: msg } = await forwardSave({
      ...values,
      id,
      uidPaths: values?.uidPaths?.map((item) => item.name) || null,
    })

    if (code === '0') {
      message.success(msg)
      goto(`/tool/vertification-forward`)
    }
  }
  useAsyncEffect(async () => {
    if (query?.id) {
      let res = await getDetail(id)
      if (res.code === '0') {
        // form.resetFields()
        form.setFieldsValue({
          ...res?.body,
          uidPaths: res?.body?.uidPaths?.map((item) => ({ name: item })) || null,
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
            valueEnum={eventPointSelectEnum}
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
            <ProFormSwitch
            name="udlForward"
            label="udl转发"
            disabled={type == 'view'}
          />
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
                goto('/tool/vertification-forward')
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
