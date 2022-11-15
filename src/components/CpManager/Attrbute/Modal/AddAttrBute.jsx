import React from 'react'
import { Form, Button, Modal, Input } from 'antd'
import styles from './EditAttrBute.module.scss'
const FormItem = Form.Item

const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 18 },
}
function CreateForm(props) {
  const { attrVisible, setAttrVisible, onSubmit, onCancel } = props
  const [demandForm] = Form.useForm()
  /**
   * 提交
   */

  const submit = async () => {
    const fieldsValue = await demandForm.validateFields()
    await onSubmit({
      ...fieldsValue,
    })
  }

  const renderContent = () => {
    return (
      <>
        <Form name="demandForm" form={demandForm} preserve={false} {...formLayout}>
          <FormItem
            name="categoryCode"
            label="分类名称"
            rules={[{ required: true, message: '请输入分类名称！' }]}>
            <Input id="categoryCodeNew" placeholder="请输入分类名称(英文)"></Input>
          </FormItem>
          <FormItem
            name="categoryName"
            label="分类描述"
            rules={[{ required: true, message: '请输入分类描述！' }]}>
            <Input id="categoryNameNew" placeholder="请输入分类描述(中文)"></Input>
          </FormItem>
        </Form>
      </>
    )
  }
  const renderFooter = () => {
    return (
      <>
        <Button id="categorySubmitBtn" type="primary" onClick={submit}>
          保存
        </Button>
        <Button
          id="categoryCancelBtn"
          onClick={() => {
            onCancel()
          }}>
          取消
        </Button>
      </>
    )
  }
  return (
    <Modal
      //   forceRender
      centered={true}
      bodyStyle={{ padding: '32px 20px' }}
      destroyOnClose={true}
      maskClosable={true}
      visible={attrVisible}
      wrapClassName={styles.createModal}
      title={'属性分类'}
      onCancel={() => {
        onCancel()
      }}
      footer={renderFooter()}>
      {renderContent()}
    </Modal>
  )
}

export default CreateForm
