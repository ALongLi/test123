import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState } from 'react'

import ProForm, { ProFormText } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { getCheckInfo, save, update,getTenantAccess,getAccessTree } from '@/services/userGroup'
import { useAsyncEffect } from 'ahooks'
import { useLocation } from 'react-router-dom'

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 10,
  },
}
const customLayout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 20,
  },
}
function Detail({ goto, query }) {
  const [form] = Form.useForm()
  let location = useLocation()
  const formRef = useRef()

  const { type,tenantId } = query
  const [details, setDetails] = useState(() => location?.state || {})
  console.log('details', details)
  const [accessIdList, setAccessIdList] = useState([])
  const [accessGroupMap,setAccessGroupMap] = useState([])
  const [checkboxMap, setCheckboxMap] = useState({ bizList: [], roleList: [] })

  useAsyncEffect(async () => {
    console.log("query---",query)
    const { userGroupNo } = query
    const { body } = await getCheckInfo(userGroupNo)

    // form.setFieldsValue(body)
    setCheckboxMap(body)
    body.bizList.forEach((item) => {
      form.setFieldsValue({
        [item.value]: item.defaultValue,
      })
    })
    body.roleList.map((item) => {
      form.setFieldsValue({
        [item.value]: item.defaultValue,
      })
    })
 
  }, [])


  useAsyncEffect(async () => {
    const { body:accessIdBody } = await getTenantAccess({
      tenantId
    })
    const  {accessIds} = accessIdBody || {}
    setAccessIdList(accessIds)
    const { body:accessTree } = await getAccessTree()
    setAccessGroupMap(accessTree);
    
  }, [])
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    // checkboxMap.bizListFormKey
    checkboxMap.bizList.map((item) => {
      item.options = []
      item.checkedValues = values[item.value] || []
    })
    checkboxMap.roleList.map((item) => {
      item.options = []
      item.checkedValues = values[item.value] || []
    })
    const { userGroupNo, userGroupName,userGroupDesc } = values
    const params = {
      userGroupNo: 'G' + userGroupNo,
      userGroupName,
      bizCheckBox: checkboxMap.bizList,
      roleCheckBox: checkboxMap.roleList,
      userGroupDesc
    }
    let res
    if (type == 'edit') {
      res = await update(params)
    } else {
      res = await save(params)
    }
    if (res.code === '0') {
      message.success('保存成功')
      goto(-1)
    }
  }

  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{
          ...details,
          userGroupNo: details.userGroupNo?.substring(1),
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="userGroupNo"
                label="权限组编号"
                placeholder="请输入"
                fieldProps={{
                  addonBefore: 'G',
                }}
                rules={[{ required: true, message: '请输入' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="userGroupName"
                label="权限组名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="userGroupDesc"
                label="权限组描述"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
          </Row>
        </Card>

        <Card title="功能权限">
          <Row>
            {checkboxMap?.roleList?.map((roleGroup, index) => (
              <Col span={24} key={roleGroup.value}>
                <FormItem label={roleGroup.label} name={roleGroup.value} {...customLayout}>
                  <Checkbox.Group>
                    <Row>
                      {roleGroup?.options?.map((item) => (
                        <Col span={6} className="mb-1" key={item.value}>
                          <Checkbox value={item.value}>{item.label}</Checkbox>
                        </Col>
                      ))}
                    </Row>
                  </Checkbox.Group>
                </FormItem>
              </Col>
            ))}
          </Row>
        </Card>
        <Card title="数据权限">
          <Row>
            {checkboxMap?.bizList?.map((bizGroup, index) => (
              <Col span={24} key={bizGroup.value}>
                <FormItem label={bizGroup.label} name={bizGroup.value} {...customLayout}>
                  <Checkbox.Group>
                    <Row>
                      {
                        //QA说： 页面上名单库用value显示更直观，其它的用label显示
                        ['scenesNoS','listNoU'].includes(bizGroup.value)? bizGroup?.options?.map((item) => (
                          <Col span={6} className="mb-1" key={item.value}>
                            <Checkbox value={item.value}>{item.value}</Checkbox>
                          </Col>
                        )):bizGroup?.options?.map((item) => (
                          <Col span={6} className="mb-1" key={item.value}>
                            <Checkbox value={item.value}>{item.label}</Checkbox>
                          </Col>
                        ))
                      }
                  
                    </Row>
                  </Checkbox.Group>
                </FormItem>
              </Col>
            ))}
          </Row>
        </Card>
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto(-1)
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Detail)
