import React, { useEffect } from 'react'
import { Form, Button, Modal, Input, Select } from 'antd'
import { actionDefinition } from '@/services/strategy-manage/action'
import { EditableProTable } from '@ant-design/pro-table'
import styles from './EditAction.module.scss'
// import { useSetState } from 'ahooks'
const FormItem = Form.Item
const { Option } = Select
const { TextArea } = Input
const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 14 },
}
const formItemLayout2 = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
}
function CreateForm(props) {
  const { createModalVisible, onSubmit, onCancel, type, actionsList, demandFormValues } = props
  const [demandForm] = Form.useForm()
  const columns = [
    {
      title: '参数名字',
      dataIndex: 'paramName',
      editable: false,
      width: '20%',
      ellipsis: true,
    },
    {
      title: '参数描述',
      dataIndex: 'desc',
      editable: false,
      width: '20%',
      ellipsis: true,
    },
    {
      title: '参数备注',
      dataIndex: 'remark',
      width: '40%',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      valueType: 'option',
      render: (_, record, index, action) => {
        return [
          <a
            key="eidit"
            onClick={() => {
              action?.startEditable(record.paramName)
            }}>
            编辑
          </a>,
        ]
      },
    },
  ]
  useEffect(() => {
    demandForm.setFieldsValue({
      ...demandFormValues,
    })
    // demandForm.resetFields()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demandFormValues])
  /**
   * 提交
   */
  const submit = async () => {
    const fieldsValue = await demandForm.validateFields()
    // demandForm.resetFields();
    await onSubmit({
      ...fieldsValue,
    })
  }
  const handelSelect = async (val) => {
    if (val) {
      let res = await actionDefinition({
        actionName: val,
      })
      if (res.code === '0') {
        const { desc, params = {} } = res.body
        const paramsList = []
        for (const key in params) {
          paramsList.push({
            paramName: key,
            desc: params[key],
            remark: '',
          })
        }
        demandForm.setFieldsValue({
          desc,
          params: paramsList,
        })
      }
    }
  }
  const renderContent = () => {
    return (
      <Form
        name="demandForm"
        form={demandForm}
        preserve={false}
        {...formLayout}
        // initialValues={{
        //   ...demandFormValues,
        // }}
        >
        <FormItem
          name="actionName"
          label="Action名称"
          rules={[{ required: true, message: '请选择' }]}>
          <Select
            allowClear
            placeholder="请选择"
            disabled={type === 'edit'}
            onSelect={handelSelect}
            style={{
              width: '100%',
            }}>
            {actionsList?.map((item) => (
              <Option value={item.key} key={item.key}>
                {item.key}
              </Option>
            ))}
          </Select>
        </FormItem>
        <FormItem name="desc" label="描述" rules={[{ required: true, message: '请输入' }]}>
          <Input placeholder="请输入" disabled={true}></Input>
        </FormItem>
        <FormItem name="remark" label="备注" rules={[{ required: false, message: '请输入' }]}>
          <TextArea rows={4} placeholder="请输入"></TextArea>
        </FormItem>
        <FormItem name="params" label="参数" {...formItemLayout2}>
          <EditableProTable
            recordCreatorProps={false}
            columns={columns}
            rowKey="paramName"
            bordered
            editable={{
              type: 'multiple',
              actionRender: (row, config, defaultDoms) => {
                return [defaultDoms.cancel];
              },
              // actionRender: (row, config, defaultDom) => {
              //   return [defaultDom.save, defaultDom.cancel]
              // },
            }}
            controlled={true}
          />
        </FormItem>
      </Form>
    )
  }
  const renderFooter = () => {
    return (
      <>
        <Button type="primary" onClick={submit}>
          保存
        </Button>
        <Button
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
      width={800}
      centered={true}
      bodyStyle={{ padding: '32px 20px' }}
      destroyOnClose={true}
      maskClosable={true}
      visible={createModalVisible}
      wrapClassName={styles.createModal}
      title={'Action'}
      onCancel={() => {
        onCancel()
      }}
      footer={renderFooter()}>
      {renderContent()}
    </Modal>
  )
}

export default CreateForm
