import React, { useEffect } from 'react'
import { Form, Button, Modal, Input, TreeSelect } from 'antd'
// import { generateDemandId, saveDemandInfo, submitDemandInfo } from '@/services/bench'
// import { PlusOutlined } from '@ant-design/icons'
import { connect } from 'react-redux'
const FormItem = Form.Item
// const { Option } = Select
// const { TreeNode } = TreeSelect
const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 18 },
}
const { TextArea } = Input
function CreateForm(props) {
  const {
    createModalVisible,
    setCreateModalVisible,
    demandFormValues,
    onSubmit,
    onCancel,
    levelTwoList,
    type,
  } = props
  const [form] = Form.useForm()
  useEffect(() => {
    form.setFieldsValue({
      ...demandFormValues,
    })
  }, [demandFormValues, form])
  /**
   * 提交
   */

  const submit = async () => {
    const fieldsValue = await form.validateFields()
    await onSubmit({
      // ...demandFormValues,
      ...fieldsValue,
      code: demandFormValues?.code,
    })
  }

  const renderContent = () => {
    return (
      <>
        <Form
          name="demandForm"
          form={form}
          preserve={false}
          // initialValues={{
          //   ...demandFormValues,
          //   levelType: 'levelOne',
          // }}
          {...formLayout}>
          <FormItem
            name="parentCode"
            label="父级"
            rules={[{ required: true, message: '请选择父级分类！' }]}>
            <TreeSelect
              style={{ width: '100%' }}
              styles={{
                popup: {
                  root: {
                    maxHeight: 400,
                    overflow: 'auto',
                  },
                },
              }}
              treeData={levelTwoList}
              showSearch
              placeholder="请选择父级分类"
              treeNodeFilterProp="title"
              treeDefaultExpandAll
              disabled={type === 'update'}
            />
          </FormItem>
          <FormItem
            name="name"
            label="分类名称"
            rules={[{ required: true, message: '请输入分类名称！' }]}>
            <Input placeholder="请输入分类名称"></Input>
          </FormItem>
          <FormItem name="desc" label="描述" rules={[{ required: true, message: '请输入描述！' }]}>
            <TextArea placeholder="请输入描述" rows={4} maxLength={256} />
          </FormItem>
        </Form>
      </>
    )
  }
  const renderFooter = () => {
    return (
      <>
        <Button type="primary" onClick={submit} id="btnSave">
          保存
        </Button>
        <Button
          id="btnClose"
          onClick={() => {
            setCreateModalVisible(false)
          }}>
          关闭
        </Button>
      </>
    )
  }
  return (
    <Modal
      // forceRender
      centered={true}
      width={600}
      bodyStyle={{ padding: '32px 20px' }}
      destroyOnHidden={true}
      destroyOnClose={true}
      maskClosable={false}
      open={createModalVisible}
      title={'特征分类字典'}
      onCancel={() => {
        onCancel()
      }}
      afterClose={() => {
        onCancel()
      }}
      footer={renderFooter()}>
      {renderContent()}
    </Modal>
  )
}
function mapStateToProps(state) {
  const {
    featureList: { levelTwoListNew },
  } = state.common
  return {
    levelTwoList: levelTwoListNew,
  }
}
export default connect(mapStateToProps)(CreateForm)
