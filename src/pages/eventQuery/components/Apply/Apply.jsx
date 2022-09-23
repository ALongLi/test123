import React, { useEffect, useRef } from 'react'
import { ModalForm, ProFormTextArea, ProFormSelect } from '@ant-design/pro-form'
// import { message } from 'antd'
const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 18,
  },
}
export default function Apply(props) {
  const {
    batchType,
    batchVisible,
    setBatchVisible,
    // reload,
    // selectedRowKeys,
    // setSelectedRowKeys,
    handleBatchONOFF,
  } = props
  const formRef = useRef()
  useEffect(() => {
    formRef?.current?.setFieldsValue({
      comment: '',
    })
  }, [])

  const handleChange = (visible) => {
    if (visible) {
      formRef?.current?.resetFields()
    }
    setBatchVisible(visible)
  }
  return (
    <ModalForm
      title={'加入案件库'}
      formRef={formRef}
      width="500px"
      visible={batchVisible}
      onFinish={async (val) => {
        await handleBatchONOFF(val)
      }}
      onVisibleChange={handleChange}
      {...layout}
      layout="horizontal"
      labelAlign="left">
      <ProFormSelect
        name="mark"
        valueEnum={{
          0: '黑',
          1: '白',
          2: '灰',
        }}
        label="标记"
        rules={[{ required: true, message: '不能为空' }]}
      />

      <ProFormSelect
        name="type"
        valueEnum={{
          0: '黑',
          1: '白',
          2: '灰',
        }}
        label="分类"
        rules={[{ required: true, message: '不能为空' }]}
      />
      <ProFormTextArea
        width="xl"
        label="来源"
        name="comment"
        rules={[{ required: true, message: '请输入来源' }]}
      />
    </ModalForm>
  )
}
