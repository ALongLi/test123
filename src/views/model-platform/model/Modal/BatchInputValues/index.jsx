import React, { useState, useEffect, useRef } from 'react'
import { Modal, message, notification } from 'antd'
import { connect } from 'react-redux'
import { batchInputValues } from '@/services/model-platform'
import ProForm, { ProFormTextArea, ModalForm } from '@ant-design/pro-form'

const formItemLayout = {
  wrapperCol: {
    span: 24,
  },
}

const BatchInputValues = (props) => {
  const { form, modalVisible, setModalVisible } = props
  const modalForm = useRef()

  const submit = async (values) => {
    const params = form?.current?.getFieldValue('inputs')
    const content = values?.content
    if (!params) {
      message.error('输入参数不可为空！')
      return
    }

    let res = await batchInputValues({ params, content })
    if (res.code === '0') {
      res?.body?.map((param) => (param.valueSelect = [param.valueType, param.value]))
      message.success('添加成功！')
      form.current.setFieldsValue({ inputs: res?.body })
      setModalVisible(false)
      modalForm.current.setFieldsValue({ content: '' })
    } else {
      notification['error']({
        message: '添加失败!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }

  return (
    <ModalForm
    formRef={modalForm}
      title="批量入参添加"
      width={1000}
      visible={modalVisible}
      onFinish={submit}
      modalProps={{
        onCancel: () => setModalVisible(false),
      }}
      layout="horizontal">
      <ProFormTextArea
        name="content"
        placeholder="参数名          属性/特征类型(feature/attribute)           特征/属性名           描述（非必填）"
        fieldProps={{ rows: 12 }}
        rules={[{ required: true, message: '请输入变更日志' }]}
      />
    </ModalForm>
  )
}
export default BatchInputValues
