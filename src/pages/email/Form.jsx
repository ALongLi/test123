import { save } from '@/services/email'
import { ModalForm, ProFormText } from '@ant-design/pro-form'
import { Col, Form, message, Row } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
// import ProCard from '@ant-design/pro-card'
import * as clogging from '@/utils/clogging'

export default (props) => {
  const formItemLayout = {
    labelCol: { span: 4 },
    wrapperCol: { span: 17 },
  }

  let { tableRowData, visible } = props
  let { modalType, sourceNo } = tableRowData
  const formRef = useRef()
  const [form] = Form.useForm()
  const [modalForm] = Form.useForm()

  // 详情数据
  const [detail] = useState({
    sourceType: 'cp',
  })

  const onCancel = () => {
    formRef.current.resetFields()
  }

  // 获取详情
  useEffect(() => {
    if (visible) {
      if (modalType == 'edit') {
        ;(async () => {
          // const {
          //   body,
          //   code,
          //   message: msg,
          // } = await getDetail({
          //   sourceNo,
          // })
          // if (code != 0) {
          //   message.error(msg)
          // }
          // let data = body || {}
          let data = {}
          // setDetail(data)

          modalForm.setFieldsValue(data)
        })()
      } else {
        modalForm.setFieldsValue({
          sourceType: 'cp',
        })
      }
    }
  }, [sourceNo, visible])

  return (
    <>
      <ModalForm
        title={props.title}
        visible={props.visible}
        onVisibleChange={props.onVisibleChange}
        initialValues={detail}
        formRef={formRef}
        form={modalForm}
        width="600px"
        key="modalAddAndEdit"
        {...formItemLayout}
        layout="horizontal"
        labelAlign="left"
        modalProps={{
          onCancel: onCancel,
        }}
        onFinish={async (values) => {
          try {
            await form.validateFields()
            let { code } = await save(values)

            if (code == 0) {
              message.success('提交成功')
              props.reload()
              return true
            }
          } catch (errorInfo) {
            clogging.custom({
              type: "error",
              title: "email页面提交失败",
              message: errorInfo.message,
            })
            console.log('Failed:', errorInfo)
          }
        }}>
        <Row>
          <Col span={24}>
            <ProFormText
              name="groupName"
              label="邮件组名称"
              placeholder="请输入"
              rules={[{ required: true, message: '不能为空' }]}
            />
          </Col>

          <Col span={24}>
            <ProFormText
              name="groupEmail"
              label="邮件组地址"
              placeholder="请输入"
              rules={[{ required: true, message: '不能为空' }]}
            />
          </Col>
        </Row>
      </ModalForm>
    </>
  )
}
