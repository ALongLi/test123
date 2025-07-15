import { typeMap } from '@/components/ProFormTree/index'
import { saveTenant, tenantDetail } from '@/services/tenant/user'
import {
  addAccess,
  getAccessTree,
  saveAccess,
  saveSyncAccess,
  updateAccess,
} from '@/services/userGroup'
import { getEnv, getEnvMap } from '@/utils/env'
import { ModalForm, ProFormSelect, ProFormText, ProFormTreeSelect } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Col, Form, message, Row } from 'antd'
import { useRef, useState } from 'react'
import * as clogging from '@/utils/clogging'

export default (props) => {
  const formItemLayout = {
    labelCol: { span: 5 },
    wrapperCol: { span: 17 },
  }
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
    if (visible) {
      const { body } = await getAccessTree(
        {
           system:'nse'
        }
      )
      setTreeData(body || [])
      if (modalType == 'edit') {
        // const { body, code, message: msg } = await tenantDetail(tableRowData.code)
        // if (code != 0) {
        //   message.error(msg)
        // }
        // let data = body || {}
        let data = {}
        setDetail(data)

        modalForm.setFieldsValue({
          ...tableRowData,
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
        title={modalType == 'edit' ? '编辑功能权限' : '新增功能权限'}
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
        submitter={{
          // 配置按钮文本
          searchConfig: {
            submitText: getEnv() == 'pro' ? '保存并同步到FWS环境' : '保存',
            // submitText: 'pro' == 'pro' ? '保存并同步到FWS环境' : '保存',
          },
          // 配置按钮的属性
          // resetButtonProps: {
          //   style: {
          //     // 隐藏重置按钮
          //     display: 'none',
          //   },
          // },
          // render: (props, doms) => {
          //   return doms
          // },
        }}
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
            // await form.validateFields()
            const { code, body } = await saveAccess({
              ...detail,
              ...values,
              system: 'nse',
            })
            if (code == 0) {
              // if (getEnv() == 'pro') {
              // if (window.domainMap.tacFwsWeb) {
              // 同步到FWS环境
              // 此接口废弃不用 2025.05.09
              // const { code } = await saveSyncAccess({
              //   ...body,
              // })
              // 生产环境配置完成后  需要自动同步到FWS环境  调一个接口 域名为fuw环境的 自动同步
              if (getEnv() == 'pro' && window.domainMap.tacFwsWeb){
                const { code } = await saveSyncAccess({
                  ...body,
                })
              }

              message.success('操作成功')
              props.reload()
              return true
              // } else {
              //   message.success('操作成功')
              //   props.reload()
              //   return true
              // }
              // message.success('操作成功')
              // props.reload()
              // return true
            }
          } catch (errorInfo) {
            clogging.custom({
              type: "error",
              title: "编辑|新增功能权限失败",
              message: errorInfo.message
            })
            console.log('Failed:', errorInfo)
          }
        }}>
        <Row>
          <Col span={24}>
            <ProFormSelect
              name="type"
              label="分类"
              showSearch
              valueEnum={typeMap}
              disabled={modalType == 'edit'}
            />
          </Col>

          <Col span={24}>
            <ProFormTreeSelect
              name="parentCode"
              label="父级"
              allowClear
              fieldProps={{
                treeData: treeData,
                showSearch: true,
                treeNodeFilterProp: 'zhName',
                fieldNames: {
                  label: 'zhName',
                  value: 'code',
                },
              }}
            />
          </Col>

          <Col span={24}>
            <ProFormText
              name="zhName"
              label="功能权限名称"
              placeholder="请输入"
              rules={[{ required: true, message: '不能为空' }]}
            />
          </Col>
          <Col span={24}>
            <ProFormText name="code" label="权限编码" disabled placeholder="权限编码自动生成" />
          </Col>
        </Row>
      </ModalForm>
    </>
  )
}
