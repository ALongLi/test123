import React, { useState, useEffect, useRef } from 'react'
import { Form, Card, Row, Col, Space, Button, message, notification, Modal, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ProFormDigit,
  ProFormList,
  ProFormDependency,
} from '@ant-design/pro-form'
import { querystring } from '@ctrip/nfes-util'
import styles from './index.module.scss'
import { useAsyncEffect, useLockFn } from 'ahooks'
import { useSearchParams } from 'react-router-dom'
import { withNavigation } from '@/components/BasePage'
import { getAiEnum, saveCategory, updateCategory, getCategoryDetail, getCategoryTemplateDetail } from '@/services/assistant'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function Detail(props) {
  const { goto } = props
  const [form] = Form.useForm()
  const formRef = useRef()
  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  const categoryId = searchParams.get('categoryId')
  const templateId = searchParams.get('templateId') //有模板id，则表示从模板中添加分类


  const [allEnum, setAllEnum] = useState({})
  const [details, setDetails] = useState({
    workflowPlatform: 'dify',
  })

  useAsyncEffect(async () => {
    // 获取枚举
    const { code, body } = await getAiEnum()
    if (code === '0') {
      setAllEnum(body)
    }
  }, [])

  useAsyncEffect(async () => {
    // 表明是从编辑/查看页面进入的
    if (categoryId) {
      const { code, body } = await getCategoryDetail(categoryId)
      if (code === '0') {
        const { workflowConfig, openingQuestions } = body
        form.setFieldsValue({
          ...body,
          ...JSON.parse(workflowConfig),
          openingQuestions: openingQuestions.map(item => ({ question: item })),
        })
      } else {
        notification['error']({
          message: '获取详情失败!!!',
          description: body.message,
          duration: 5,
          key: 'error',
        })
      }
    }
    //  表明是从模板进入的
    if (templateId) {
      const { code, body } = await getCategoryTemplateDetail(templateId)
      if (code === '0') {
        form.setFieldsValue({
          categoryName: body.categoryName,
          description: body.description,
          openingQuestions: body.openingQuestions.map(item => ({ question: item })),
        })
      }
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
    const workflowConfig = values.workflowPlatform == 'dify' ? {
      workflowUrl: values.workflowUrl,
      apiKey: values.apiKey
    } : {
      workflowUrl: values.workflowUrl,
      appId: values.appId,
      appSecret: values.appSecret
    }

    if (templateId) { //有模板id，则表示从模板中添加分类，不保存工作流配置
      values.refTemplateId = templateId
    } else {
      values.workflowConfig = JSON.stringify(workflowConfig)
    }

    delete values?.workflowUrl
    delete values?.apiKey
    delete values?.appId
    delete values?.appSecret
    let res
    if (type == 'edit') {
      res = await updateCategory({
        ...values,
        categoryId: categoryId,
      })
    } else {
      res = await saveCategory({
        ...values,
      })
    }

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
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        readonly={type === 'view'}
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
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{ flex: 1 }}>{listDom}</div>
                      {action}
                    </div>
                  )
                }}>
                <ProFormText
                  name="question"
                  placeholder="请输入开场问题"
                  fieldProps={{
                    style: { width: '100%' },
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
                  precision: 0,
                }}
                rules={[{ required: true, message: '请输入优先级' }]}
              />
            </Col>
          </Row>
        </Card>
        {!templateId && <Card
          title={
            <span>
              授权配置
              <Tooltip title="点击跳转帮助文档">
                <QuestionCircleOutlined
                  style={{
                    marginLeft: '8px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                  onClick={() => window.open('https://trip.larkenterprise.com/wiki/CTcbwdGxEiALX3kPCfCcWuC4nhh', '_blank')}
                />
              </Tooltip>
            </span>
          }
        >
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
                if (workflowPlatform == 'dify') {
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
        </Card>}
        <div className="details_footer">
          <Space size={'large'}>
            {type !== 'view' && <Button type="primary" htmlType="submit" id="btnSubmit">
              保存
            </Button>}
            <Button
              onClick={() => {
                goto('/assistant/type')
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
