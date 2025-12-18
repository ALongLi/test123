/*
 * @Author: hyhua
 * @Date: 2022-1-24
 * @LastEditTime: 2022-1-24
 * @LastEditors: hyhua
 * @Description: 规则分类
 */
import React, { useState, useMemo, useEffect } from 'react'
import { Form, Button, Modal, Input, Select, TreeSelect } from 'antd'
// import { generateDemandId, saveDemandInfo, submitDemandInfo } from '@/services/bench'
// import { PlusOutlined } from '@ant-design/icons'
import { connect } from 'react-redux'
import styles from './index.module.scss'
const FormItem = Form.Item
// const { Option } = Select
// const { TreeNode } = TreeSelect
const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 18 },
}
const { TextArea } = Input
// const levelOptions = [
//   {
//     label: '一级分类',
//     value: 'levelOne',
//   },
//   {
//     label: '二级分类',
//     value: 'levelTwo',
//   },
//   {
//     label: '三级分类',
//     value: 'levelThree',
//   },
// ]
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
              treeDefaultExpandAll
              treeNodeFilterProp="title"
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
        <Button id="demandFormSubmit" type="primary" onClick={submit}>
          保存
        </Button>
        <Button
          id="demandFormCancel"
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
      wrapClassName={styles.createModal}
      title={'规则分类字典'}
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
    ruleCategoryList: { levelTwoListNew: levelTwoList },
  } = state.common
  return {
    levelTwoList,
  }
}
export default connect(mapStateToProps)(CreateForm)
