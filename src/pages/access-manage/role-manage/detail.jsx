import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState } from 'react'

import ProForm, { ProFormText } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { getCheckInfo, save, update,getAllAccessGroup,getAllDomains } from '@/services/userGroup'
import { useAsyncEffect } from 'ahooks'
import { useLocation } from 'react-router-dom'
import { data } from 'autoprefixer'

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

  const { type } = query
  const [details, setDetails] = useState(() => location?.state || {})
  console.log('details', details)
  // 功能权限组列表
  const  [accessGroupList,setAccessGroupList] = useState([])

  // 数据权限列表
  const [dataGroupList,setDataGroupList] = useState([])
 // 查看 编辑 发布
 const  TYPELIST = [
   {
    name:'allowViewRiskDomain',
    label: '允许查看风险域',
   },
   {
    name:'allowEditRiskDomain',
    label: '允许编辑风险域',
   },
   {
    name:'allowPublishRiskDomain',
    label: '允许发布风险域',
   },
 
 ]

  const [checkboxMap, setCheckboxMap] = useState({ bizList: [], roleList: [] })

  useAsyncEffect(async () => {
    const { body:accessGroupBody } = await getAllAccessGroup(
      {
        tenantId:'rsk_binbinyu'
      }
    )
    // 存权限组的list
    setAccessGroupList(accessGroupBody)
    const { body:dataGroupBody } = await getAllDomains()
    console.log("dataGroupBody",dataGroupBody)
    // 存数据权限的list
    setDataGroupList(dataGroupBody)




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
    console.log("checkboxMap---",body)
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log("values--",values)
    const {functionIds,allowViewRiskDomain,
            allowEditRiskDomain,allowPublishRiskDomain} = values || {}
      
    // checkboxMap.bizListFormKey
    // checkboxMap.bizList.map((item) => {
    //   item.options = []
    //   item.checkedValues = values[item.value] || []
    // })
    // checkboxMap.roleList.map((item) => {
    //   item.options = []
    //   item.checkedValues = values[item.value] || []
    // })
    // const { userGroupNo, userGroupName,userGroupDesc } = values
    // const params = {
    //   userGroupNo: 'R' + userGroupNo,
    //   userGroupName,
    //   bizCheckBox: checkboxMap.bizList,
    //   roleCheckBox: checkboxMap.roleList,
    //   userGroupDesc
    // }
    // let res
    // if (type == 'edit') {
    //   res = await update(params)
    // } else {
    //   res = await save(params)
    // }
    // if (res.code === '0') {
    //   message.success('保存成功')
    //   goto('/accessManage/accessGroup')
    // }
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
          roleNo: details.roleNo?.substring(1),
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="roleNo"
                label="角色编号"
                placeholder="请输入"
                fieldProps={{
                  addonBefore: 'R',
                }}
                rules={[{ required: true, message: '请输入' }]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="roleName"
                label="角色名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="roleDesc"
                label="角色描述"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="roleReviewer"
                label="角色审批人"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
          </Row>
        </Card>

        <Card title="功能权限组">
          <Row>
             <Col span={2}></Col>
             <Col  span={22}>
                <FormItem {...customLayout}  name='functionIds'>
                   <Checkbox.Group>
                      <Row>
                        {accessGroupList?.map((accessItem, index) => (
                          <Col span={4} className="mb-1" key={accessItem.accessGroupNum}>
                            <Checkbox value={accessItem.accessGroupNum}>{accessItem.accessGroupNameZh}</Checkbox>
                          </Col>
                        ))}
                      </Row>
              
                   </Checkbox.Group>

                </FormItem>
             </Col>
          </Row>
        </Card>

        <Card title="数据权限">
          <Row>
            {TYPELIST?.map((domainType) => (
               <Col span={24}>
                 <FormItem label={domainType.label} name={domainType?.name} {...customLayout}>
                    <Checkbox.Group>
                      {dataGroupList?.map((dataGroup, index) => (
                          <Row gutter={8} style={{marginTop:5}}>
                                <Col span={4} style={{fontWeight:400,color:'#666'}}>{dataGroup?.teamName}</Col>
                                {dataGroup?.domainVos?.map((domain, index)=>(
                                  <Col span={4} className="mb-1" key={domain.domainCode}>
                                    <Checkbox value={domain.domainCode}>{domain.domainName}</Checkbox>
                                  </Col>
                                ))}
                          </Row>
                        ))}
                      </Checkbox.Group>
                    {/* <Row>
                      {dataGroupList?.map((dataGroup, index) => () => (
                        <Col>{dataGroup?.teamName}</Col>
                      
                      ))}
                      
                    </Row> */}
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
