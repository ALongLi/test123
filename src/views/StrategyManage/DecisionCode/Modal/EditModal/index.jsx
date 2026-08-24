/*
 * @Author: hyhua
 * @Date: 2022-1-24
 * @LastEditTime: 2022-1-24
 * @LastEditors: hyhua
 * @Description: 决策码管理
 */
import React, { useState, useMemo, useEffect } from 'react'
import { Form, Button, Modal, Input, Select, TreeSelect, Radio } from 'antd'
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
              treeNodeFilterProp="title"
              placeholder="请选择父级分类"
              treeDefaultExpandAll
              disabled={type === 'update'}
            />
          </FormItem>
          <FormItem
            name="name"
            label="分类名称"
            rules={[{ required: true, message: '请输入分类名称！' }]}>
            <Input placeholder="请输入分类名称" disabled={type === 'update'}></Input>
          </FormItem>
          <FormItem
            name="desc"
            label={
              <span style={{ whiteSpace: 'break-spaces', paddingTop: '10px' }}>描述(风险说明)</span>
            }
            labelAlign={'left'}
            rules={[{ required: true, message: '请输入描述！' }]}>
            <TextArea placeholder="请输入描述" rows={4} maxLength={256} />
          </FormItem>
          {/* 22年加的，现在策略和offline都不用这个，你改完我测一下就好，不需要qa */}
          {/* <FormItem name="externalDesc" label="对外描述">
            <TextArea placeholder="请输入" rows={4} maxLength={256} />
          </FormItem> */}
          <Form.Item label="信息分级" name="informationLevel">
            <Radio.Group>
              <Radio value="Common"> 公共 </Radio>
              <Radio value="Internal"> 内部 </Radio>
              <Radio value="Secret"> 秘密</Radio>
            </Radio.Group>
          </Form.Item>
          <FormItem name="contactName" label="联系人名称">
            <Input placeholder="请输入"></Input>
          </FormItem>
          <FormItem name="contactEmail" label="联系人邮箱">
            <Input placeholder="请输入"></Input>
          </FormItem>
          <FormItem
            name="contactIQ"
            label="联系人IQ链接"
            rules={[
              {
                validator(_, value) {
                  if (!value || /^https?:\/\/.+/.test(value)) {
                    return Promise.resolve()
                  } else {
                    return Promise.reject(new Error('请输入正确的IQ链接!'))
                  }
                },
              },
            ]}>
            <Input placeholder="请输入"></Input>
          </FormItem>
          <FormItem name="handlingTip" label="处理提示">
            <Input placeholder="请输入风控处理提示"></Input>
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
      title={'决策码管理'}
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
    decisionCodeList: { levelTwoListNew: levelTwoList },
  } = state.common
  return {
    levelTwoList,
  }
}
export default connect(mapStateToProps)(CreateForm)
