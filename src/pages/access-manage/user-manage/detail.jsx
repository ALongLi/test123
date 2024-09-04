import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useEffect, useRef, useState } from 'react'

import ProForm, { ProFormText,ProFormTextArea } from '@ant-design/pro-form'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { withNavigation } from '@/components/BasePage'
import { saveUserAdd, saveUserEdit ,
  getAllRoleGroup,getUserDetail

} from '@/services/userGroup'
import { getTenantUserInfo } from '@/services/common'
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


  const {userInfo, tenantDomain} = useSelector(({ common }) => common)
  const {rsk_tenant_id} = tenantDomain || {}
  const { tenantId } = useParams()
  let location = useLocation()
  const formRef = useRef()
  
  const { type  } = query
  const [details, setDetails] = useState(() => location?.state || {})
  const [addUseInfo,setAddUseInfo] = useState({})
  const [isAdmin, setIsAdmin] = useState(details.isAdmin === "true" ? true : false)

  // 详情
  const [roleDetail, setRoleDetail] = useState({})

  console.log('details', details,userInfo,tenantId,type)
    // 角色下拉
    const [roleGroupList, setRoleGroupList] = useState([])
 

  useAsyncEffect(async () => {
   const {body:useInfoMes }= await getTenantUserInfo()

    const { body:roleGroup } = await getAllRoleGroup({
      tenantId:type=== 'edit' ? rsk_tenant_id :  tenantId,
    })
    const idMapObjects = roleGroup?.map(({id, roleName,roleId}) => ({ 
      value:id, 
      label:roleId + ' - ' + roleName
    }));  
     

    setAddUseInfo(useInfoMes)

    setRoleGroupList(idMapObjects)

    if(details && details?.id){
      const { body:detailMes } = await getUserDetail({id:details?.id })
      setRoleDetail(detailMes)
      form.setFieldsValue({
        ...detailMes,
        userId:detailMes && detailMes?.userId ? detailMes?.userId  : addUseInfo?.account ,
        userName:detailMes && detailMes?.userName ? detailMes?.userName  : addUseInfo?.userName ,
        roleIds:(detailMes?.roles && detailMes?.roles?.length >0) ? detailMes?.roles.map(role => role?.id) : []
      })
    }else{
      form.setFieldsValue({ 
        userId: addUseInfo?.account ,
        userName:addUseInfo?.userName ,
      })
    }
    
  }, [rsk_tenant_id,tenantId,details?.id,type,addUseInfo?.account])


  // 处理权限组
  function buildParamsFunc(functionIds, accessGroupList) {  
    console.log("accessGroupList",accessGroupList,functionIds)
    if(!accessGroupList || !functionIds || accessGroupList?.length <=0 || functionIds?.length <=0){
      return {};
    }
    
    const filteredList = accessGroupList?.filter(item => functionIds?.includes(item.value));  
  
    
    const paramsFunc = Object.fromEntries(filteredList?.map(item => [item.value, item.label]));  
  
    return paramsFunc;  
}



  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log("values--",values)
    const {userName,userId,roleIds,applyReason
    } = values || {}

    const  roleParam = buildParamsFunc(roleIds, roleGroupList)

    console.log("roleParam",roleParam)
    const params = {
      id: type === 'edit' ? details?.id : undefined,
      tenantId:type != 'edit' ? tenantId : undefined,
      applyReason:type != 'edit' ? applyReason : undefined,
      userId,
      userName,
      adminFlag:type === 'edit' ? isAdmin? 'true' : 'false' : undefined, 
      roleIds:roleParam


    }
    let res
    if (type == 'edit') {
      res = await saveUserEdit(params)
    } else {
      res = await saveUserAdd(params)
    }
    if (res.code === '0') {
      message.success('保存成功')
      if(type == 'edit'){
        goto('/access-manage/user-manage')
      }
      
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
        // initialValues={{
        //   ...details,
        //   userId:details && details?.userId ? details?.userId  : userInfo?.account ,
        //   userName:details && details?.userName ? details?.userName  : userInfo?.userName ,
        //   roleIds:(details?.roles && details?.roles?.length >0) ? details?.roles.map(role => role.roleId) : []
        // }}
        
        >
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="userId"
                label="用户名"
                placeholder="请输入"
                // disabled = {type !== 'edit'}
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="userName"
                label="姓名"
                // disabled = {type !== 'edit'}
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            {type === 'edit' && (
               <Col span={24}>
                <FormItem label="系统管理员:" name="adminFlag">
                  <Checkbox 
                    checked={isAdmin} 
                  
                    onPressEnter={(e)=>e.preventDefault()} 
                    onChange={() => setIsAdmin(!isAdmin)}
                    
                    >
                    
                  </Checkbox>
                </FormItem>
             </Col>

            )}
           
          </Row>
        </Card>

        <Card title="角色信息">
          <Row>
             <Col span={2}></Col>
             <Col  span={22}>
                <FormItem {...customLayout}  name='roleIds'>
                   <Checkbox.Group>
                      <Row>
                        {roleGroupList?.map((accessItem, index) => (
                          <Col span={6} className="mb-1" key={accessItem.value}>
                            <Checkbox value={accessItem.value}>{accessItem.label}</Checkbox>
                          </Col>
                        ))}
                      </Row>
              
                   </Checkbox.Group>

                </FormItem>
             </Col>
          </Row>
        </Card>
        {type !==  'edit' &&(
          <Card title="申请原因">
            <Row>
                <Col span={24}>
                  <ProFormTextArea
                    name="applyReason"
                    label="申请原因"
                    placeholder="请输入申请原因"
                    
                    rules={[{ required: true, message: '请输入申请原因' }]}
                  
                  />
                </Col>
                
                
              </Row>

          </Card>
      )}
       
        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/access-manage/user-manage')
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
