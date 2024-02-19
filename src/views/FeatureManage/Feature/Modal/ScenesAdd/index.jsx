/*
 * @Author: binbinyu
 * @Date: 2023-11-21
 * @LastEditTime: 2023-11-21
 * @LastEditors: binbinyu
 * @Description: 批量添加场景
 */
import React, { useState, useMemo, useEffect,useRef } from 'react'
import { Form, Button, Modal, Input, Select,Descriptions,Space,Tag,Popover } from 'antd'

import { useAsyncEffect, useSetState, useUpdateEffect } from 'ahooks'
import { connect } from 'react-redux'
import { getAllScenesForCPS } from '@/services/common'
import styles from './index.module.scss'
const FormItem = Form.Item

const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 18 },
}
const { Option } = Select
const { TextArea } = Input
function CreateForm(props) {
  const {
    scenesAddVisible,
    setScenesAddVisible,
    eventPointSelect,
    onSubmit,
    onCancel
  } = props

  const [form] = Form.useForm()
   const [editableKeys,setEditableKeys] = useState([]) //可编辑table的key
   const [dataSourceDes,setDataSourceDes] = useState([])
  const [scenes,setScenes]=useState({list:[],map:{}})
  // 详情页回显
  useEffect(() => {
    form.resetFields()
    // // 为每个描述对象添加 id
  }, [])
  /**
   * 提交
   */

  const submit = async () => {
    const fieldsValue = await form.validateFields()
  
   console.log("保存的value",fieldsValue)
   const {attributeCodes,...values} = fieldsValue || {}
   values.attributeCodes = attributeCodes.split(",") || []
    await onSubmit({
      ...values,
     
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
          // }}
          {...formLayout}>
          <FormItem
                label="CP点:"
                name="epNo"
                rules={[{ required: true, message: '请选择接入点' }]}
                >
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                
                  onChange={ async(value)=>{
                    const { list,map} = await getAllScenesForCPS({epNos:[value],ruleNo:'',ruleType:''})
                    console.log("list--",list,map)
                    setScenes({list,map})
                  }}
                  >
                  {eventPointSelect?.map((v) => {
                    return (
                      <Option key={v.key} value={v.key}>
                        {v.value}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
              <FormItem
                label="新增场景:"
                name="sourceScene"
                rules={[{ required: true, message: '请选择新增场景' }]}
                >
                <Select
                  placeholder="请选择新增场景"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                
                 
                  >
                  {scenes?.list?.map((v) => {
                    return (
                      <Option key={v.key} value={v.value}>
                        {v.label}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
              <FormItem
                label="合入场景:"
                name="targetScene"
                rules={[{ required: true, message: '请选择合入场景' }]}
                >
                <Select
                  placeholder="请选择合入场景"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                
                  // disabled={type === 'edit'}
                  >
                  {scenes?.list?.map((v) => {
                    return (
                      <Option key={v.key} value={v.value}>
                        {v.label}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
          <FormItem
            name="attributeCodes"
            label="导入属性"
            rules={[{ required: true, message: '输入要添加的属性名，英文逗号分割' }]}
            >
            <TextArea placeholder="输入要添加的属性名,英文逗号分割" rows={4}  />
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
            setScenesAddVisible(false)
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
      bodyStyle={{ padding: '10px 10px' }}
      destroyOnClose={true}
      maskClosable={false}
      visible={scenesAddVisible}
      wrapClassName={styles.createModal}
      title={'批量添加场景'}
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

export default CreateForm
