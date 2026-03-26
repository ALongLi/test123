import React, { useEffect } from 'react'
import { Form, Button, Modal, Input, Select } from 'antd'
import { actionDefinition, getActions } from '@/services/strategy-manage/action'
import { EditableProTable } from '@ant-design/pro-table'
import styles from './EditAction.module.scss'
import { ProFormSelect } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { getTenants, getPushableConfigType } from '@/services/common'

// import { useSetState } from 'ahooks'
const FormItem = Form.Item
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

  const [tenantList, setTenantList] = React.useState([])
  const [pushableConfigTypeOptions, setPushableConfigTypeOptions] = React.useState([])
  const [actionOptions, setActionOptions] = React.useState([])
  // const  filerActions = actionsList.filter(function(v){ return .indexOf(v.key) > -1 })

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

  useAsyncEffect(async () => {
    const { body } = await getTenants()
    setTenantList(body.map((item) => ({ label: item.value, value: item.key })))
    const pushableRes = await getPushableConfigType()
    if (pushableRes?.body && Array.isArray(pushableRes.body)) {
      setPushableConfigTypeOptions(
        pushableRes.body.map((item) => ({ label: item.desc, value: item.code })),
      )
    }
    const actionRes = await getActions()
    if (actionRes.code === '0' && actionRes.body) {
      const options = Object.keys(actionRes.body).map((key) => ({
        value: key,
        label: actionRes.body[key],
      }))
      setActionOptions(options)
    }
  }, [])
  useEffect(() => {
    if (createModalVisible) {
      demandForm.setFieldsValue({
        ...demandFormValues,
      })
      if (!demandFormValues?.pushableConfigTypes?.length && pushableConfigTypeOptions.length > 0) {
        demandForm.setFieldsValue({
          pushableConfigTypes: pushableConfigTypeOptions.map((item) => item.value),
        })
      }
    }

    // demandForm.resetFields()
  }, [demandFormValues, createModalVisible, pushableConfigTypeOptions])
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
            options={actionOptions}
            fieldNames={{ label: 'value', value: 'value' }}
            style={{
              width: '100%',
            }}>
            {/* 不取交集了,直接用前端定义的actions */}
            {/* {actionsList?.map((item) => (
              <Option value={item.key} key={item.key}>
                {item.key}
              </Option>
            ))} */}
          </Select>
        </FormItem>
        <FormItem name="desc" label="描述" rules={[{ required: true, message: '请输入' }]}>
          <Input placeholder="请输入" disabled={true}></Input>
        </FormItem>

        <ProFormSelect
          name="relatedTenantIds"
          label="关联租户"
          showSearch
          fieldProps={{
            options: tenantList,
            // filterOption: (input, option) =>
            //   (option?.value ?? '').toLowerCase().includes(input.toLowerCase()),
            mode: 'multiple',
          }}
          rules={[{ required: true, message: '请选择' }]}></ProFormSelect>

        <ProFormSelect
          name="pushableConfigTypes"
          label="可引用节点"
          showSearch
          tooltip="全部/深度规则/快速规则/决策子流/推送规则"
          fieldProps={{
            options: pushableConfigTypeOptions,
            mode: 'multiple',
            placeholder: '请选择',
          }}
          rules={[{ required: true, message: '请选择' }]}
        />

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
                return [defaultDoms.cancel]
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
      destroyOnHidden={true}
      destroyOnClose={true}
      maskClosable={true}
      open={createModalVisible}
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
