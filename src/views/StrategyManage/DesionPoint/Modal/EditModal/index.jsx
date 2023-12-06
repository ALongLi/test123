/*
 * @Author: binbinyu
 * @Date: 2023-11-21
 * @LastEditTime: 2023-11-21
 * @LastEditors: binbinyu
 * @Description: 决策分管理新增and编辑
 */
import React, { useState, useMemo, useEffect,useRef } from 'react'
import { Form, Button, Modal, Input, Select,Descriptions,Space,Tag,Popover } from 'antd'
import { EditableProTable } from '@ant-design/pro-table'
import { useAsyncEffect, useSetState, useUpdateEffect } from 'ahooks'
import { connect } from 'react-redux'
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
    createModalVisible,
    setCreateModalVisible,
    demandFormValues,
    onSubmit,
    onCancel,
    type,
    list
  } = props
  const editorFormRefTP = useRef()
  const [form] = Form.useForm()
   const [editableKeys,setEditableKeys] = useState([]) //可编辑table的key
   const [dataSourceDes,setDataSourceDes] = useState([])

  const [ formTP] = Form.useForm()
  
  // 详情页回显
  useEffect(() => {
    console.log('demandFormValues---',demandFormValues,type)
   
    if(demandFormValues && demandFormValues.descriptions && type === 'edit'){
       const updatedDemandFormValues = {
        ...demandFormValues,
        descriptions: demandFormValues?.descriptions ?  demandFormValues?.descriptions?.map((description, index) => ({
          ...description,
          id: `00${index + 1}`, // 使用递增的数值作为 id
        })) : "" ,
      };
      console.log("updatedDemandFormValues--",updatedDemandFormValues)
      form.setFieldsValue({
        ...demandFormValues,
        ...updatedDemandFormValues
      })
      setDataSourceDes(updatedDemandFormValues?.descriptions)
    }
    // // 为每个描述对象添加 id 属性
   
  
   
  }, [ demandFormValues,form,type])
  /**
   * 提交
   */

  const submit = async () => {
    const fieldsValue = await form.validateFields()
   // const  tableValue = await formTP.validateFields()
 
    console.log("fieldsValue---",fieldsValue)
    if(!fieldsValue?.descriptions  || fieldsValue?.descriptions?.length == 0){
      Modal.error({
        title: '提示',
        content: '请至少添加一条决策结果',
      })
      return
    }
    
    const fieldsSubValue = {
      ...fieldsValue,
      descriptions: fieldsValue.descriptions.map(({ id, ...rest }) => rest),
    };
    await onSubmit({
      ...fieldsSubValue,
      id:demandFormValues?.id || ''
    })
  }
  const columnsTP = [
    {
      title: '决策分',
      dataIndex: 'levelRange',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项;请输入决策分，例如90，[0,100),[200,)' }],
        }
      },
      fieldProps: {
        placeholder: '[200,+)',
      },
      ellipsis: true,
    },
    {
      title: '决策结果名称',
      dataIndex: 'code',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项;请输入决策结果描述,例如：pass,reject，valid' }],
        }
      },
      fieldProps: {
        placeholder: 'pass,reject，valid',
      },
      ellipsis: true,
    },
    {
      title: '决策结果描述',
      dataIndex: 'name',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项;请输入决策结果描述，例如通过、拒绝' }],
        }
      },
      fieldProps: {
        placeholder: '通过、拒绝',
      },
      ellipsis: true,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (from, { rowKey }) => {
        const value = from.getFieldValue([rowKey]) || {}
        const isEqualsBegin = /^=/.test(value.body)
        return {
          style: {
            border: isEqualsBegin ? '3px solid #003dbb' : '',
          },
        }
      },
      ellipsis: true,
      valueType: 'textarea',
    },
    {
      title: '操作',
      valueType: 'option',
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            console.log("record编辑",record,action)
            action?.startEditable?.(record.id)
          }}>
          编辑
        </a>,
        <a
          key="delete"
          onClick={() => {
            console.log("record删除",record,dataSourceDes)
            const newDataSourseDes = dataSourceDes.filter((item) => item.id!== record.id)
            setDataSourceDes(
              newDataSourseDes
            )
            console.log("record删除后",newDataSourseDes,dataSourceDes)
            demandFormValues.descriptions = newDataSourseDes
            console.log("demandFormValues1111---",demandFormValues)
            form.setFieldsValue({
              ...demandFormValues,
            })
          }}
        
          >
          删除
        </a>,
      ],
    },
  ]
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
                label="接入点:"
                name="epNos"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  mode="multiple"
                  // disabled={type === 'edit'}
                  >
                  {list?.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
        
          <FormItem
            name="remark"
            label="备注"
            // rules={[{ required: true, message: '请输入备注！' }]}
            >
            <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
          </FormItem>
          <FormItem
            name="descriptions"
            label="分数说明"
            // rules={[{ required: true, message: '请输入备注！' }]}
            >
            <EditableProTable
                rowKey="id"
                editableFormRef={editorFormRefTP}
                value={dataSourceDes}
                onChange={(val) => {
                   setDataSourceDes(val)
                  console.log("dataSourceDes--",val,dataSourceDes)
                }}
               
                recordCreatorProps={{
                  position: 'bottom',
                  newRecordType: 'dataSource',
                  record: () => ({ id: `0${Date.now()}` }),
                  creatorButtonText: '新增分数说明项',
                }}
              
                columns={columnsTP}
                editable={{
                  type: 'multiple',
                  form:formTP ,
                  editableKeys: editableKeys,// 哪些项是可编辑的项
                  onChange: (val) => {
                    setEditableKeys(val)
                    console.log("editableKeys-",editableKeys,val)
                  },
                  actionRender: (row, config, defaultDom) => {
                    return [defaultDom.delete || defaultDom.cancel]
                  },
                }}
                controlled={true}
                bordered
              />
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
      width={1000}
      bodyStyle={{ padding: '10px 10px' }}
      destroyOnClose={true}
      maskClosable={false}
      visible={createModalVisible}
      wrapClassName={styles.createModal}
      title={'决策分管理'}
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
