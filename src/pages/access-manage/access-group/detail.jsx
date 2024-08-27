import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState } from 'react'

import ProForm, { ProFormText } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { getCheckInfo, save, update,
  getTenantAccess,getAccessTree,
  saveAccessGroup 
} from '@/services/userGroup'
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
  
  // 初始化进入页面  获取权限组列表
  useAsyncEffect(async () => {
    const { body:accessIdBody } = await getTenantAccess({
      tenantId: tenantId?tenantId:'rsk_binbinyu'
    })
    const  {accessIds} = accessIdBody || {}
    setAccessIdList(accessIds)
    const { body:accessTree } = await getAccessTree()
    setAccessGroupMap(accessTree);
    
  }, [])

  // 处理提交的code
  function findAliasByCode(tree, code) {  
    for (const item of tree) {  
        if (item.code === code) {  
            return item.alias;  
        }  
        if (item.children && item.children.length > 0) {  
            const alias = findAliasByCode(item.children, code);  
            if (alias !== undefined) {  
                return alias;  
            }  
        }  
    }  
    return undefined;  
}  
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log("values---提交",values)
    const { accessGroupNum, accessGroupDesc,accessGroupNameZh,...groupCheckMap } = values
    console.log("groupCheckMap",groupCheckMap)

    let paramsMap = {};  
    for (const key in groupCheckMap) {  
       console.log("key---",key)
      for (const code of groupCheckMap[key]) {  

          const alias = findAliasByCode(accessGroupMap, code);  
          if (alias !== undefined) {  
            paramsMap[code] = alias;  
          }  
      }  
      // 同时也将顶层key的alias加入，如果groupCheckMap中有对应的顶层key  
      if (groupCheckMap.hasOwnProperty(key) && findAliasByCode(accessGroupMap, key) !== undefined) {  
        paramsMap[key] = findAliasByCode(accessGroupMap, key);  
      }  
    } 

  console.log("paramsCheckMap---",paramsMap)
   const params = {
      id: type == 'edit' ? details?.id : undefined,
       tenantId: tenantId?tenantId:'rsk_binbinyu' ,
      accessGroupNum: 'G' + accessGroupNum,
      accessGroupDesc,
      accessGroupNameZh,
      accessGroupMap:paramsMap
    }
    console.log("params--入参",params)
    const  res = await saveAccessGroup(params)
  
    if (res.code === '0') {
      message.success('保存成功')
      // goto(-1)
    }
    
    // const { userGroupNo, userGroupName,userGroupDesc } = values
    // const params = {
    //   userGroupNo: 'G' + userGroupNo,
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
    //   goto(-1)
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
          accessGroupNum: details.accessGroupNum?.substring(1),
          
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="accessGroupNum"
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
                name="accessGroupNameZh"
                label="权限组名称"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="accessGroupDesc"
                label="权限组描述"
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
          </Row>
        </Card>
        <Card title="功能权限项">
          {accessGroupMap?.map((groupItem, index) =>{

            return (
              <Card
               title={groupItem?.zhName}
               key={groupItem?.code}
               bordered={false}
              
            >
               <FormItem  
                     name={groupItem?.code} 
                     {...customLayout}>
                 <Checkbox.Group>
                  {groupItem?.children?.map((item, index) => {
                    return (
                  
                        <Row  key={index} gutter={[20,20]}
                           style={{marginBottom:10}}
                        >
                           <Col span={6} className="mb-1" key={item.code}
                             
                           >
                              <Checkbox value={item.code}
                               style={{fontSize:16,marginBottom:15}}
                              >{item.zhName}</Checkbox>
                              {/* <div>
                                <Row>
                              {item?.children?.map((child) => (
                                <Col span={8} className="mb-1" key={child.code}>
                                  <Checkbox value={child.code}>{child.zhName}</Checkbox>
                                </Col>
                              ))}
                              </Row>
                              </div> */}
                            </Col>
                            <Col span={18} 
                               className="mb-1"
                           >
                               <Row>
                              {item?.children?.map((child) => (
                                <Col span={8} className="mb-1" key={child.code}>
                                  <Checkbox value={child.code}>{child.zhName}</Checkbox>
                                </Col>
                              ))}
                              </Row>
                           </Col>
                        
                        </Row>
            
                    
                    )

               })}
                </Checkbox.Group>
               </FormItem>
             

            </Card>
            )
          })}
            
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
