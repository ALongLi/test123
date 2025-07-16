import { saveRiskDomain } from '@/services/common'
import {
  ModalForm,
  ProFormDependency,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Col, Form, message, Row } from 'antd'
import { useRef } from 'react'
// import ProCard from '@ant-design/pro-card'
import * as clogging from '@/utils/clogging'

export default (props) => {
  const formItemLayout = {
    labelCol: { span: 5 },
    wrapperCol: { span: 17 },
  }
  let { tableRowData, visible, categoryList } = props
  let { modalType } = tableRowData
  const formRef = useRef()
  const [modalForm] = Form.useForm()

  const onCancel = () => {
    modalForm.resetFields()
    formRef.current.resetFields()
  }

  useAsyncEffect(async () => {
    if (visible) {
      if (modalType == 'edit') {
        modalForm.setFieldsValue({
          ...tableRowData,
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
        title={'风险域管理'}
        visible={props.visible}
        onVisibleChange={props.onVisibleChange}
        // initialValues={detail}
        formRef={formRef}
        form={modalForm}
        width="600px"
        key="modalAddAndEdit"
        {...formItemLayout}
        layout="horizontal"
        labelAlign="right"
        modalProps={{
          onCancel: onCancel,
        }}
        onFinish={async (values) => {
          for (const item of Object.keys(values)) {
            if (typeof values[item] === 'string') {
              values[item] = values[item].trim()
            }
          }
          try {
            let { code } = await saveRiskDomain({
              ...tableRowData,
              ...values,
            })

            if (code == 0) {
              message.success('提交成功')
              props.reload()
              return true
            }
          } catch (errorInfo) {
            clogging.custom({
              type: "error",
              title: "提交失败",
              message: errorInfo.message,
            })
            console.log('Failed:', errorInfo)
          }
        }}>
        <Row>
          <Col span={24}>
            <ProFormSelect
              name="level"
              label="风险域等级"
              placeholder="请选择风险域等级"
              valueEnum={{
                1: '一级',
                2: '二级',
              }}
              rules={[{ required: true, message: '不能为空' }]}
              disabled={modalType == 'edit'}
            />
          </Col>

          <ProFormDependency name={['level']}>
            {({ level }) => {
              if (level == '1') {
                return (
                  <>
                    <Col span={24}>
                      <ProFormText
                        name="domainCategoryName"
                        label="风险域分类"
                        placeholder=""
                        disabled={modalType == 'edit'}
                        rules={[{ required: true, message: '不能为空' }]}
                      />
                    </Col>
                    <Col span={24}>
                      <ProFormTextArea
                        name="desc"
                        label="描述"
                        placeholder="请输入"
                        rules={[{ required: true, message: '不能为空' }]}
                      />
                    </Col>
                  </>
                )
              } else if (level == '2') {
                return (
                  <>
                    <Col span={24}>
                      <ProFormSelect
                        name="categoryId"
                        label="风险域分类"
                        placeholder="请选择风险域分类"
                        fieldProps={{
                          options: categoryList,
                          fieldNames: { label: 'domainCategoryName', value: 'domainCategoryId' },
                        }}
                        disabled={modalType == 'edit'}
                        rules={[{ required: true, message: '不能为空' }]}
                      />
                    </Col>
                    <Col span={24}>
                      <ProFormText
                        name="name"
                        label="风险域名称"
                        placeholder=""
                        rules={[{ required: true, message: '不能为空' }]}
                      />
                    </Col>
                    <Col span={24}>
                      <ProFormText
                        name="code"
                        label="风险域英文名"
                        placeholder=""
                        rules={[
                          { required: true, message: '不能为空' },
                          {
                            validator: (rule, value) => {
                              // 首字母小写，全英文
                              if (!/^[a-z][a-z_]*$/.test(value)) {
                                return Promise.reject(
                                  new Error('小写字母开头的全小写英文字符和下划线')
                                )
                              } else {
                                return Promise.resolve()
                              }
                            },
                          },
                        ]}
                      />
                    </Col>
                  </>
                )
              }
            }}
          </ProFormDependency>
        </Row>
      </ModalForm>
    </>
  )
}
