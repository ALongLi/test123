import { getDetail, queryAllDefinition, save } from '@/services/fact-monitor/dashboard'
import { ModalForm, ProFormSelect, ProFormText } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Form } from 'antd'
import { useRef, useState } from 'react'
// import ProCard from '@ant-design/pro-card'
import * as clogging from '@/utils/clogging'

export default ({ rowData, visible, type, onCancel, reload, riskDomainEnum }) => {
  const formItemLayout = {
    labelCol: { flex: '80px' },
    wrapperCol: { span: 17 },
  }

  const formRef = useRef()
  const [form] = Form.useForm()
  const [modalForm] = Form.useForm()
  // 详情数据
  const [detail] = useState(rowData)
  const [definitionList, setDefinitionList] = useState([])

  // 获取详情
  useAsyncEffect(async () => {
    if (visible) {
      const { body } = await queryAllDefinition()

      setDefinitionList(body)
      if (type == 'edit') {
        const { body: detail } = await getDetail(rowData?.id)

        modalForm.setFieldsValue({
          ...rowData,
          ...detail,
        })
      } else {
        modalForm.setFieldsValue({})
      }
    }
  }, [visible])

  return (
    <>
      <ModalForm
        title={type == 'edit' ? '编辑' : '新增'}
        visible={visible}
        initialValues={detail}
        formRef={formRef}
        form={modalForm}
        width="650px"
        key="modalAddAndEdit"
        {...formItemLayout}
        layout="horizontal"
        labelAlign="left"
        modalProps={{
          onCancel: () => {
            formRef.current.resetFields()
            onCancel()
          },
        }}
        onFinish={async (values) => {
          try {
            await form.validateFields()

            let params = {
              ...rowData,
              ...values,
            }

            await save(params)
            onCancel()
            reload()
            return true
          } catch (errorInfo) {
            clogging.custom({
              type: "error",
              title: "编辑|新增失败",
              message: errorInfo.message
            })
            console.log('Failed:', errorInfo)
          }
        }}>
        <ProFormText name="name" label="名称" />

        <ProFormSelect
          name="widgets"
          showSearch
          mode="multiple"
          options={definitionList}
          label="图表"
        />

        <ProFormSelect name="riskDomain" showSearch valueEnum={riskDomainEnum} label="风险域" />
      </ModalForm>
    </>
  )
}
