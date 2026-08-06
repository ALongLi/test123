import { Button, Card, Col, Form, message, Row, Space,Modal } from 'antd'
import React, { useRef, useState } from 'react'

import ProForm, { ProFormSwitch, ProFormText } from '@ant-design/pro-form'

import { create, edit, view } from '@/services/aggregate'
import './index.scss'

import { withNavigation } from '@/components/BasePage'
import FilterConfig from '@/pages/basicconfig/event-polymers/Detail/FilterConfig'
import { useAsyncEffect } from 'ahooks'
import { useSearchParams } from 'react-router-dom'
import { CodeEditor } from '@/components/CodeEditor'
import {  platform, platformEnum } from '@/utils'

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

function Detail(props) {
  const { goto } = props
  const [form] = Form.useForm()

  const formRef = useRef()

  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  const [details, setDetails] = useState({
    processConditions: [
      {
        keyWord: '',
        keyConfigs: [
          {
            epNo: '',
            queryKey: '',
            filterConditions: [],
          },
        ],
      },
    ],
  })

  useAsyncEffect(async () => {
    const id = searchParams.get('id')
    if (id) {
      const { body } = await view(id)

      setDetails(body)
      const scriptBody=body.scriptBody?.indexOf('高级过滤参数说明：')>-1?(body.scriptBody || ''):
`/**
  *  高级过滤参数说明：
  *  入参：epNo -> 接入点编号
  *  contentMap -> ES存储的索引Map
  *  return false代表不展示
  **/
      `+(body.scriptBody || '')
      form.setFieldsValue({
        enabled: true,
        ...body,
        scriptBody:scriptBody
      })
    }
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const id = searchParams.get('id')
    const save = type === 'edit' ? edit : create
    // 前后端不再使用 fieldName，提交前清掉
    ;(values.processConditions || []).forEach((it) =>
      it.keyConfigs?.forEach((kc) => delete kc.fieldName)
    )
    const { code } = await save({
      ...values,
      ...(type === 'edit' ? { id } : {}),
    })

    if (code === '0') {
      Modal.success({
        title:'保存成功',
        content: '保存成功',
        onOk:()=>{
          goto('/basicconfig/event/polymers')
        }
      });
    }else{
      Modal.error({
        title:'保存失败',
        content: '保存失败',
      });
    }
  }


  // done()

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
     >
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="processName"
                label="名称"
                placeholder="请输入名称"
                rules={[{ required: true, message: '请输入名称' }]}
                disabled={type === 'edit'}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="processCode"
                label="配置编码"
                placeholder="请输入名称"
                rules={[{ required: true, message: '请输入' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormSwitch
                name="enabled"
                layout="vertical"
                label="状态"
                fieldProps={{
                  checkedChildren: '启用',
                  unCheckedChildren: '禁用',
                }}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="desc"
                label="描述"
                placeholder="请输入描述"
                rules={[{ required: true, message: '请输入描述' }]}
              />
            </Col>
          </Row>
        </Card>
        <Card title="配置信息">
          <Row>
            <Col span={24}>
              <FormItem
                label="字段配置:"
                {...customLayout}
                wrapperCol={{
                  span: 22,
                }}>
                <FilterConfig initialProcessConditions={details?.processConditions || ''} formRef={formRef} />
              </FormItem>
            </Col>
          </Row>

          {platform != platformEnum.JD && <Row>
            <Col span={24}>
              <FormItem
                label="高级过滤:"
                {...customLayout}
                name={'scriptBody'}
                wrapperCol={{
                  span: 22,
                }}>
                <CodeEditor
                  side={false}
                  // originalScript={`
                  //  /*
                  //     高级过滤脚本注释文案：
                  //     入参：epNo -> 接入点编号  
                  //     contentMap -> ES存储的索引Map 
                  //     return false代表不展示
                  //  */
               
                  // `}
                  // historyList={historyList}

                  historyType="FUNCTION"
                  ruleNo={details?.processCode}
                  showRight={{
                    compare:false,
                    commit:false,
                    help:false,
                    fullScreen:true
                  }}
                  showFooter={false}></CodeEditor>
              </FormItem>
            </Col>
          </Row>}
        </Card>
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/basicconfig/event/polymers')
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
