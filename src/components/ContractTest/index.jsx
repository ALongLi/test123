import React from 'react';
import { Modal, Form, Select, Button } from 'antd';

const ContractTest = ({ open, onClose, epNoEnum }) => {
  const [form] = Form.useForm();
  console.log("🚀 ~ ContractTest ~ epNoEnum:", epNoEnum)
  const handleSubmit = () => {
    form.validateFields().then(values => {
      // onTest(values) // 执行测试逻辑
      onClose() // 关闭弹窗
    })
  }

  return (
    <Modal
      title="测试配置"
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button key="submit" type="primary" onClick={handleSubmit}>
          测试
        </Button>,
      ]}
    >
      <Form
        name="basic"
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 20 }}
        style={{ maxWidth: 600 }}
      >
        <Form.Item
          label="CP名称"
          name="epNos"
          rules={[{ required: true, message: '请选择CP点' }]}
        >
          <Select mode="multiple" />
        </Form.Item>
      </Form>
    </Modal>
  )
}


export default ContractTest
