import React, { useEffect, useRef } from 'react'
// import { applyEnable } from '@/services/feature-manage'
import { ModalForm, ProFormTextArea } from '@ant-design/pro-form'
// import { message } from 'antd'
const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 18,
  },
}
function Index(props) {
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
    if(visible) {
      formRef?.current?.resetFields()
    }
    setBatchVisible(visible)
  }
  return (
    <ModalForm
      title={batchType === 'online' ? '确认提交上线?' : '确认提交下线?'}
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
      <ProFormTextArea
        width="xl"
        label="变更日志"
        name="comment"
        rules={[{ required: true, message: '请输入变更日志' }]}
      />
    </ModalForm>
  )
}
export default Index
