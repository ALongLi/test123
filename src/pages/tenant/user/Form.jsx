import { getWebSites } from '@/services/common'
import { saveTenant, tenantDetail } from '@/services/tenant/user'
import { getEmpInfo } from '@/services/userGroup'
import {
  ModalForm,
  ProFormCheckbox,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Col, Form, message, Row } from 'antd'
import { useRef, useState } from 'react'
import { useSelector } from 'react-redux'

export default (props) => {
  const formItemLayout = {
    labelCol: { span: 4 },
    wrapperCol: { span: 17 },
  }
  const sitesRef = useRef([])
  let { tableRowData, visible } = props
  let { modalType } = tableRowData
  const formRef = useRef()
  const [modalForm] = Form.useForm()
  const webSiteList = useSelector(({ common }) => common.webSite.list)
  const [sitesList, setSitesList] = useState([])

  // 人员列表
  const [rolePreviewList, setRolePreviewList] = useState([])
  // 详情数据
  const [detail, setDetail] = useState({})

  const onCancel = () => {
    modalForm.resetFields()
    formRef.current.resetFields()
  }

  useAsyncEffect(async () => {
    // const { body, code, message: msg } = await getWebSites()
    // const sitesList = body.map((item) => ({
    //   label: item.name,
    //   value: item.name,
    // }))
    sitesRef.current = webSiteList
    setSitesList(webSiteList)
  }, [])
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
          sitesList.map((item) => {
            return { ...item, disabled: data.sites.includes(item.value) }
          })
        )
        modalForm.setFieldsValue({
          ...data,
        })
      } else {
        setDetail({})
        setSitesList(sitesRef.current)
        modalForm.resetFields()
        // modalForm.setFieldsValue({})
      }
    }
  }, [visible])

  const fetchRoleReview = (value, callback) => {
    let timeout = null
    let currentValue = ''
    if (timeout) {
      clearTimeout(timeout)
      timeout = null
    }
    currentValue = value

    const getRoleName = async () => {
      const { body: accountInfo } = await getEmpInfo({ account: value })
      const { name, account, empCode } = accountInfo
      if (name && account && empCode) {
        const data = [
          {
            value: empCode + '-' + account + '(' + name + ')',
            text: empCode + '-' + account + '(' + name + ')',
          },
        ]
        callback(data)
      }
    }

    timeout = setTimeout(getRoleName, 300)
  }
  const handleSearch = (newValue) => {
    if (newValue) {
      console.log('newValue', newValue)

      fetchRoleReview(newValue, setRolePreviewList)
    } else {
      setRolePreviewList([])
    }
  }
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
          for (const item of Object.keys(values)) {
            if (typeof values[item] === 'string') {
              values[item] = values[item].trim()
            }
          }
          try {
            // await form.validateFields()
            let { code } = await saveTenant({
              ...detail,
              ...values,
              isCreate: modalType == 'create',
            })

            if (code == 0) {
              message.success('提交成功')
              props.reload()
              return true
            }
          } catch (errorInfo) {
            console.log('Failed:', errorInfo)
          }
        }}>
        <Row>
          <Col span={24}>
            <ProFormText
              name="code"
              label="租户编码"
              placeholder="租户编码若不填，则自动生成"
              rules={[
                {
                  validator: async (_, val) => {
                    // 字母开头，只能包含字母、数字,为空后端生成
                    if (!/^$|[a-z][a-z0-9]*$/.test(val)) {
                      return Promise.reject(new Error('小写字母开头，由小写字母和数字组成'))
                    } else {
                      return Promise.resolve()
                    }
                  },
                },
              ]}
              disabled={modalType == 'edit'}
            />
          </Col>
          <Col span={24}>
            <ProFormText
              name="abbreviation"
              label="租户简称"
              disabled={modalType == 'edit'}
              placeholder="请输入1到3位大写英文字母，如酒店HTL,用于CP前缀"
              rules={[
                { required: true, message: '不能为空' },
                {
                  validator: async (_, val, callback) => {
                    if (!/^[A-Z]{1,3}$/.test(val)) {
                      return Promise.reject(new Error('1到3位大写英文字母'))
                    } else {
                      return Promise.resolve()
                    }
                  },
                },
              ]}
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
              name="signatureKey"
              label="加签key"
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
            {/* <ProFormText
              name="administrator"
              label="管理员"
              disabled={modalType == 'edit'}
              placeholder="请输入管理员邮箱前缀"
              rules={[{ required: true, message: '不能为空' }]}
            /> */}
            <ProFormSelect
              name="administrator"
              label="管理员"
              className="select"
              showSearch
              fieldProps={{
                options: rolePreviewList,
                onSearch: handleSearch,
              }}
              // onChange={(val) => handleChange(val, calcIndex)}
              // valueEnum={eventPointSelectEnum}
              // request={async (params) => [
              //   { label: params.name, value: 'all' },
              //   { label: 'Unresolved', value: 'open' },
              //   { label: 'Resolved', value: 'closed' },
              //   { label: 'Resolving', value: 'processing' },
              // ]}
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
