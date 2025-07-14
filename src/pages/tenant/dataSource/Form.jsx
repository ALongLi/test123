import { saveTenant, tenantDetail } from '@/services/tenant/user'
import { ModalForm, ProFormCheckbox, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Col, Form, message, Row } from 'antd'
import { useRef, useState } from 'react'
// import ProCard from '@ant-design/pro-card'
import * as clogging from '@/utils/clogging'

export default (props) => {
  const formItemLayout = {
    labelCol: { span: 4 },
    wrapperCol: { span: 17 },
  }

  let { tableRowData, visible } = props
  let { modalType } = tableRowData
  const formRef = useRef()
  const [modalForm] = Form.useForm()
  const [sitesList, setSitesList] = useState([
    { label: 'Ctrip', value: 'Ctrip' },
    { label: 'Trip', value: 'Trip' },
  ])

  // 详情数据
  const [detail, setDetail] = useState({
    sourceType: 'cp',
  })

  const onCancel = () => {
    modalForm.resetFields()
    formRef.current.resetFields()
  }

  useAsyncEffect(async () => {
    if (visible) {
      if (modalType == 'edit') {
        const { body, code, message: msg } = await tenantDetail(tableRowData.code)
        if (code != 0) {
          message.error(msg)
        }
        let data = body || {}
        // let data = {}
        setDetail(data)

        setSitesList(
          data.sites.map((item) => {
            return { label: item, value: item, disabled: true }
          })
        )
        modalForm.setFieldsValue({
          ...data,
        })
      } else {
        modalForm.resetFields()
        // modalForm.setFieldsValue({})
      }
    }
  }, [visible])

  return (
    <>
      <ModalForm
        title={modalType == 'edit' ? '编辑租户' : '新增租户'}
        visible={props.visible}
        onVisibleChange={props.onVisibleChange}
        // initialValues={detail}
        formRef={formRef}
        form={modalForm}
        width="600px"
        key="modalAddAndEdit"
        {...formItemLayout}
        layout="horizontal"
        labelAlign="left"
        modalProps={{
          onCancel: onCancel,
        }}
        onFinish={async (values) => {
          try {
            // await form.validateFields()
            let { code } = await saveTenant(values)

            if (code == 0) {
              message.success('提交成功')
              props.reload()
              return true
            }
          } catch (errorInfo) {
            clogging.custom({
              type: "error",
              title: "编辑|新增租户失败",
              message: errorInfo.message
            })
            console.log('Failed:', errorInfo)
          }
        }}>
        <Row>
          <Col span={24}>
            <ProFormText name="code" label="租户编码" placeholder="租户编码自动生成" disabled />
          </Col>
          <Col span={24}>
            <ProFormText
              name="abbreviation"
              label="租户简称"
              disabled={modalType == 'edit'}
              placeholder="请输入租户简称，如酒店HTL,用于CP前缀"
              rules={[{ required: true, message: '不能为空' }]}
            />
          </Col>
          <Col span={24}>
            <ProFormText
              name="signatureVerificationKey"
              label="验签key"
              disabled={modalType == 'edit'}
              placeholder="请输入"
              rules={[{ required: true, message: '不能为空' }]}
            />
          </Col>
          <Col span={24}>
            <ProFormText
              name="name"
              label="租户名称"
              disabled={modalType == 'edit'}
              placeholder="请输入"
              rules={[{ required: true, message: '不能为空' }]}
            />
          </Col>
          <Col span={24}>
            <ProFormText
              name="administrator"
              label="管理员"
              placeholder="请输入管理员邮箱前缀"
              rules={[{ required: true, message: '不能为空' }]}
            />
          </Col>
          <Col span={24}>
            <ProFormTextArea name="desc" label="租户描述" placeholder="请输入" />
          </Col>
          <Col span={24}>
            <ProFormCheckbox.Group name="sites" label="支持站点" options={sitesList} />
          </Col>
        </Row>
      </ModalForm>
    </>
  )
}

{
  /* <Card title="数据源管理">
<ProForm.Group title="Kafaka(CTRIP)">
  <Row>
    <Col span={24}>
      <ProFormText
        name={['Ctrip', 'kafakaTopic']}
        label="topic"
        placeholder="请输入"
        rules={[{ required: true, message: '请输入' }]}
        disabled={type === 'edit'}
      />
    </Col>
  </Row>
</ProForm.Group>
<ProForm.Group title="Kafaka(TRIP)">
  <Row>
    <Col span={24}>
      <ProFormText
        name={['Trip', 'kafakaTopic']}
        label="topic"
        placeholder="请输入"
        rules={[{ required: true, message: '请输入' }]}
        disabled={type === 'edit'}
      />
    </Col>
  </Row>
</ProForm.Group> */
}
