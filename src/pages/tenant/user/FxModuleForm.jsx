import ProFormTree from '@/components/ProFormTree/index'
import { getAccessTree, getTenantAccess, saveTenantAccess } from '@/services/userGroup'
import ProForm, { ModalForm } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Col, Form, message, Row } from 'antd'
import { useRef, useState } from 'react'
// import ProCard from '@ant-design/pro-card'
import * as clogging from '@/utils/clogging'

const formatTreeData = (data, accessIds = []) => {
  return data.map((item) => {
    if (item.children?.length > 0) {
      item.children = formatTreeData(item.children, accessIds)
    }
    return {
      ...item,
      children: item.children,
      disabled: accessIds.includes(item.code),
    }
  })
}

const formItemLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 17 },
}
export default function FxModuleForm(props) {
  let { tableRowData, visible } = props
  let { modalType } = tableRowData
  const formRef = useRef()
  const [modalForm] = Form.useForm()
  const [treeData, setTreeData] = useState([])

  // 详情数据
  const [detail, setDetail] = useState({})

  const onCancel = () => {
    modalForm.resetFields()
    formRef.current.resetFields()
  }

  useAsyncEffect(async () => {
    const { body } = await getAccessTree(
      {
        system:'nse',
      }
    )

    setTreeData(body)
  }, [])
  useAsyncEffect(async () => {
    if (visible) {
      if (modalType == 'edit') {
        const {
          body,
          code,
          message: msg,
        } = await getTenantAccess({
          system:'nse',
          tenantId: tableRowData.code,
        })
        if (code != 0) {
          message.error(msg)
        }
        let data = body || {}
        // let data = {}
        setDetail(data)
        const accessIds = data.accessIds || []
        const formatTree = formatTreeData(treeData, accessIds)
        setTreeData(formatTree)
        modalForm.setFieldsValue({
          accessIds: accessIds,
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
        title={`租户(${tableRowData.name || ''})功能权限配置`}
        visible={props.visible}
        onVisibleChange={props.onVisibleChange}
        // initialValues={detail}
        formRef={formRef}
        form={modalForm}
        width="800px"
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
            let { code } = await saveTenantAccess({
              ...detail,
              ...values,
              tenantId: tableRowData.code,
              system:'nse',
            })

            if (code == 0) {
              message.success('保存成功')
              props.reload()
              return true
            }
          } catch (errorInfo) {
            clogging.custom({
              type: "error",
              title: "保存失败",
              message: errorInfo.message
            })
            console.log('Failed:', errorInfo)
          }
        }}>
        <Row>
          {/* <Col span={24}>
            <ProForm.Item label="功能模块" name="functionModules">
              <Checkbox.Group>
                <Row>
                  {fxModuleList?.map((item) => (
                    <Col span={24} key={item.name}>
                      <Checkbox value={item.name}>{item.desc}</Checkbox>
                    </Col>
                  ))}
                </Row>
              </Checkbox.Group>
            </ProForm.Item>
          </Col> */}
          <Col span={24}>
            <ProForm.Item name="accessIds" label="功能权限配置">
              <ProFormTree treeData={treeData} accessIds={detail.accessIds}></ProFormTree>
            </ProForm.Item>
          </Col>
        </Row>
      </ModalForm>
    </>
  )
}
