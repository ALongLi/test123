import React, { useState, useEffect, useRef } from 'react'
import { Form, Card, Row, Col, Space, Button, message, notification, Modal } from 'antd'

import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ProFormSwitch,
  ProFormDigit,
  ProFormList,
  ProFormGroup,
  ProFormDependency,
} from '@ant-design/pro-form'
// import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'



import { querystring } from '@ctrip/nfes-util'
import { create, edit, view } from '@/services/func'
import { compile } from '@/services/script'
import styles from './index.module.scss'

import { CodeEditor } from '@/components/CodeEditor'
import { useSelector } from 'react-redux'
import { useAsyncEffect, useSetState, useLockFn } from 'ahooks'
import { getDetail } from '@/services/feature-manage'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { withNavigation } from '@/components/BasePage'
import { getAiEnum, saveCategory, updateCategory } from '@/services/assistant'

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

const customLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 22,
  },
}

const scriptLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 15,
  },
}

function Detail(props) {
  const { goto } = props
  const [form] = Form.useForm()

  const formRef = useRef()

  const [searchParams] = useSearchParams()
  const [allEnum, setAllEnum] = useState({})
  const type = searchParams.get('type')
  const [details, setDetails] = useState({
    workflowPlatform: 'DIFY',
  })

  // useAsyncEffect(async () => {
  //   const ruleNo = searchParams.get('ruleNo')
  //   if (ruleNo) {
  //     const { body } = await view({
  //       ruleNo,
  //       ruleVersion: searchParams.get('ruleVersion'),
  //     })
  //     form.setFieldsValue({ ...body, comment: '', useContextClass: body.useContextClass || false })
  //   }
  // }, [])

  useAsyncEffect(async () => {
    // 获取枚举
    const { code, body } = await getAiEnum()
    if (code === '0') {
      setAllEnum(body)
    }

  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = useLockFn(async (values) => {
    const type = querystring('type', location.href)
    console.log(values)
    values.openingQuestions = values.openingQuestions.map(item => item.question)
    const workflowConfig = values.workflowPlatform == 'DIFY' ? {
      workflowUrl: values.workflowUrl,
      apiKey: values.apiKey
    } : {
      workflowUrl: values.workflowUrl,
      appId: values.appId,
      appSecret: values.appSecret
    } 
    values.workflowConfig = JSON.stringify(workflowConfig)

    delete values?.workflowUrl
    delete values?.apiKey
    delete values?.appId
    delete values?.appSecret
    debugger
    let res
    if (type == 'edit') {
      res = await updateCategory({
        ...values,
      })
    } else {
      res = await saveCategory({
        ...values,
      })
    }
    // return
    if (res.code === '0') {
      message.success('保存成功')
      goto('/assistant/type')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  })


  return (
    <div className={styles.fmDetails}>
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

        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="categoryName"
                label="分类名称"
                placeholder="请输入分类名称"
                rules={[{ required: true, message: '请输入分类名称' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="description"
                label="分类描述"
                placeholder="请输入分类描述"
                rules={[{ required: true, message: '请输入分类描述' }]}
              />
            </Col>

            <Col span={24}>
              <ProFormList
                name="openingQuestions"
                label="开场问题"
                max={5}
                copyIconProps={false}
                itemRender={({ listDom, action }) => {
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ flex: 1 }}>{listDom}</div>
                      {action}
                    </div>
                  )
                }}
              >
                <ProFormText
                  name="question"
                  placeholder="请输入开场问题"
                  fieldProps={{
                    style: { width: '100%' }
                  }}
                />
              </ProFormList>
            </Col>
            <Col span={24}>
              <ProFormDigit
                name="priority"
                label="优先级"
                placeholder={'整数范围1-100，数字越小优先级越高'}
                min={1}
                max={100}
                fieldProps={{
                  precision: 0
                }}
                rules={[
                  { required: true, message: '请输入优先级' },
                ]}
              />
            </Col>
          </Row>
        </Card>
        <Card title="授权配置">
          <Row>
            <Col span={24}>
              <ProFormSelect
                name="workflowPlatform"
                label="工作流平台"
                placeholder="请选择返回类型"
                valueEnum={allEnum.workflowPlatform}
                rules={[{ required: true, message: '请选择返回类型' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="workflowUrl"
                label="工作流地址"
                placeholder="请输入函数描述"
                rules={[{ required: true, message: '请输入函数描述' }]}
              />
            </Col>
            <ProFormDependency name={['workflowPlatform']}>
              {({ workflowPlatform }) => {
                if (workflowPlatform == 'DIFY') {
                  return (
                    <>
                      <Col span={24}>
                        <ProFormText
                          name="apiKey"
                          label="API密钥"
                          placeholder="请输入API密钥"
                          rules={[{ required: true, message: '不能为空' }]}
                        />
                      </Col>
                    </>
                  )
                } else {
                  return (
                    <>
                      <Col span={24}>
                        <ProFormText
                          name="appId"
                          label="AppID"
                          placeholder="请输入AppID"
                          rules={[{ required: true, message: '不能为空' }]}
                        />
                      </Col>
                      <Col span={24}>
                        <ProFormText
                          name="appSecret"
                          label="appSecret"
                          placeholder="请输入appSecret"
                          rules={[{ required: true, message: '不能为空' }]}
                        />
                      </Col>
                    </>
                  )
                }
              }}
            </ProFormDependency>
            {type == 'edit' && (
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述:"
                  name="comment"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  rows={4}
                  maxLength={256}
                />
              </Col>
            )}
          </Row>
        </Card>
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSubmit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/feature-manage/func')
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
