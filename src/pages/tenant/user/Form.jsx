import { saveTenant, tenantDetail,getPageList,tenantInit } from '@/services/tenant/user'

import { getUserByAccount } from '@/services/userGroup'
import ProForm, {
  ModalForm,
  ProFormCheckbox,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Button,Col, Form, message, Row, Select } from 'antd'
import { debounce } from 'lodash-es'
import { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import * as clogging from '@/utils/clogging'

const modalLayout = {
  labelCol: {
    span: 5,
  },
  wrapperCol: {
    span: 16,
  },
}
export default (props) => {
  const formItemLayout = {
    labelCol: { span: 4 },
    wrapperCol: { span: 17 },
  }
  const sitesRef = useRef([])
  let { tableRowData, visible } = props
  let { modalType } = tableRowData
  const formRef = useRef()
  const initFormRef = useRef()
  const [modalForm] = Form.useForm()
  const [initForm] = Form.useForm()
  const webSiteList = useSelector(({ common }) => common.webSite.list)
  const [sitesList, setSitesList] = useState([])
  const [initModalVisible, setInitModalVisible] = useState(false)

  // 人员列表
  const [rolePreviewList, setRolePreviewList] = useState([])
  // 详情数据
  const [detail, setDetail] = useState({})

  const [allTenantList,setAllTenantList] = useState([])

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
    // const {  body, code, message: msg } = await getPageList({
    //   page: 1,
    //   pageSize: 1000,
    // })
    // if(code== "0"){
    //    const options = body?.data?.map(item => ({
      
    //     label: item?.name,  // 显示在下拉框中的文本
    //     value: item?.code,  // 实际提交的值
    //   }));
    //   console.log('options',options)
    //   setAllTenantList(options)
    // }
    sitesRef.current = webSiteList
    setSitesList(webSiteList)
  }, [])
  useAsyncEffect(async () => {
    if (visible) {
      if (modalType == 'edit') {
        const {  body:allTenant, code:code1, message: msg1 } = await getPageList({
          page: 1,
          pageSize: 1000,
        })
        if(code1== "0"){
          const options = allTenant?.data?.map(item => ({
         
           label: item?.name,  // 显示在下拉框中的文本
           value: item?.code,  // 实际提交的值
         }));
         console.log('options',options)
         setAllTenantList(options)
       }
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
        initForm.setFieldsValue({
          ...data,
          destTenant: data.code,
          srcTenant:'',
        })
      } else {
        setDetail({})
        setSitesList(sitesRef.current)
        modalForm.resetFields()
        // modalForm.setFieldsValue({})
      }
    }
  }, [visible])

  const handleSearch = debounce(async (value) => {
    if (!value) return setRolePreviewList([])
    const { code, body } = await getUserByAccount(value)
    if (body.account) {
      setRolePreviewList([
        {
          ...body,
          value: body.account,
          label: body.empCode + '-' + body.account + '(' + body.name + ')',
        },
      ])
    } else {
      setRolePreviewList([])
    }
  }, 500)
  const   handleApply = async () => { 
    const values = await formRef.current.validateFields()
    for (const item of Object.keys(values)) {
      if (typeof values[item] === 'string') {
        values[item] = values[item].trim()
      }
    }
    try {
      // await form.validateFields()
      let { code,message:msg } = await saveTenant({
        enabled: false, // 新增时默认不启用
        ...detail,
        ...values,
        administrators: values?.administrators.map((item) => item.value),
        create: modalType == 'create',
      })

      if (code == 0) {
        message.success('提交成功')
        props.reload()
        props.onVisibleChange(false)
        return true
      }else {
        message.error(msg)
        props.onVisibleChange(false)
        return false
      }
    } catch (errorInfo) {
      clogging.custom({
        type: "error",
        title: "提交失败",
        message: errorInfo.message
      })
      props.onVisibleChange(false)
      console.log('Failed:', errorInfo)
    }
  };
 const   handleCancel = () => {
    modalForm.resetFields()
    formRef.current.resetFields()
    props.onVisibleChange(false)
  };

  const  handleInit = () => {
    console.log('handleInitdetail',detail)
    initForm.setFieldsValue({
      srcTenant:'',
      destTenant: detail.code,
    })
     handleApplyChange(true)
    
  };
  const handleApplyChange = (visible) => {
    
    setInitModalVisible(visible)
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
     
        submitter={{
          render: (_, dom) => modalType == 'edit' ? [
            <Button key="init" onClick={handleInit}>
              权限初始化
          </Button>,
             // 自定义取消
             <Button key="cancel" onClick={handleCancel}>
             取消
           </Button>,
            // 自定义提交按钮
            <Button type="primary" key="submit"onClick={handleApply}>
              确认提交
            </Button>,
           
          ]:[// 自定义取消
            <Button key="cancel" onClick={handleCancel}>
            取消
          </Button>,
           // 自定义提交按钮
           <Button type="primary" key="submit"onClick={handleApply}>
             确认提交
           </Button>,],
        }}
        
        
        >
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
            <ProForm.Item
              label="管理员:"
              name="administrators"
              rules={[{ required: true, message: '请输入' }]}>
              <Select
                placeholder="请输入域账户名搜索"
                showSearch
                labelInValue
                // value={rolePreviewValue}
                style={{ width: '100%' }}
                allowClear
                defaultActiveFirstOption={false}
                showArrow={false}
                filterOption={false}
                notFoundContent={null}
                onSearch={handleSearch}
                // onChange={handleChange}
                mode="multiple"
                options={rolePreviewList || []}></Select>
            </ProForm.Item>
            {/* <ProFormSelect
              name="administrators"
              label="管理员"
              className="select"
              showSearch
              fieldProps={{
                // labelInValue: true,
                mode: 'multiple',
                options: rolePreviewList,
                onSearch: handleSearch,
                allowClear: true,
                defaultActiveFirstOption: false,
                showArrow: false,
                filterOption: false,
                notFoundContent: null,
              }}
            /> */}
          </Col>
          <Col span={24}>
            <ProFormTextArea name="desc" label="租户描述" placeholder="请输入" />
          </Col>
          <Col span={24}>
            <ProFormCheckbox.Group name="sites" label="支持站点" options={sitesList} />
          </Col>
        </Row>
      </ModalForm>

       <ModalForm
            title={'权限初始化'}
             key="initModal"
           
            form={initForm}
            formRef={initFormRef}
            width="500px"
            okText="确定"
            visible={initModalVisible}
            onVisibleChange={handleApplyChange}
            {...modalLayout}
            layout="horizontal"
            labelAlign="left"
           
            onFinish={async (values) => {
              console.log('values', values)
              if(values.srcTenant === detail?.code) {
                message.error('源租户不能与目标租户一致')
                return
              }
              try {
                let { code,message:msg } = await tenantInit({
                  destTenant: detail?.code,
                  srcTenant: values?.srcTenant,
                })
                if (code == 0) {
                  message.success(msg || '权限初始化成功')
                  props.reload()
                  initFormRef.current.resetFields()
                  setInitModalVisible(false)
                  return true
                }else{
                 
                  message.error(msg || '权限初始化失败')
                }
              } catch (errorInfo) {
                clogging.custom({
                  type: "error",
                  title: "权限初始化失败",
                  message: errorInfo.message
                })
                console.log('Failed:', errorInfo)
              }
              
            }}
          >


          
            <ProFormSelect
              name="srcTenant"
              label="源租户"
              className="select"
              fieldProps={{
                options: allTenantList,    // 传入转换后的选项
                
              }}
              rules={[{ required: true, message: '请选择' }]}
              showSearch
              // onChange={(val) => handleChange(val, calcIndex)}
              
            />
            <ProFormSelect
              name="destTenant"
              label="目标租户"
              className="select"
              disabled
              // value={rolePreviewValue}
              fieldProps={{
                options: allTenantList,    // 传入转换后的选项
                
              }}
              rules={[{ required: true, message: '请选择' }]}
              showSearch
           
          
          />
         
        </ModalForm>
    
    </>
  )
}
