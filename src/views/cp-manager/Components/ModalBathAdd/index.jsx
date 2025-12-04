/*
 * @Author: zhenwangYang
 * @Date: 2023-1-11
 * @LastEditTime: 2023-2-3
 * @LastEditors: zhenwangYang
 * @Description: 批量添加-缓存字段
 */
import React from 'react'
import { Form, Button, Modal, Input } from 'antd'
// import { PlusOutlined } from '@ant-design/icons'
const FormItem = Form.Item
const formLayout = {
  labelCol: { span: 2 },
  wrapperCol: { span: 22 },
}
const { TextArea } = Input
function Index(props) {
  const { addModalVisible, setAddModalVisible, onSubmit } = props
  const [form] = Form.useForm()
  const submit = async () => {
    const fieldsValue = await form?.validateFields()
    await onSubmit(fieldsValue)
  }

  const renderContent = () => {
    return (
      <Form name="form" form={form} preserve={false} {...formLayout}>
        <FormItem
          name="cachedFieldsString"
          label="属性"
          rules={[{ required: true, message: '请输入' }]}>
          <TextArea placeholder="请输入多个属性名,多个换行分隔" rows={6} />
        </FormItem>
      </Form>
    )
  }
  const renderFooter = () => {
    return (
      <>
        <Button type="primary" onClick={submit}>
          确定
        </Button>
        <Button
          onClick={() => {
            setAddModalVisible(false)
          }}>
          取消
        </Button>
      </>
    )
  }
  return (
    <Modal
      centered={true}
      width={600}
      bodyStyle={{ padding: '32px 20px' }}
      destroyOnHidden={true}
      destroyOnClose={true}
      maskClosable={false}
      open={addModalVisible}
      title={'批量添加缓存字段'}
      zIndex={1001}
      onCancel={() => {
        setAddModalVisible(false)
      }}
      afterClose={() => {
        setAddModalVisible(false)
      }}
      footer={renderFooter()}>
      {renderContent()}
    </Modal>
  )
}

export default Index
