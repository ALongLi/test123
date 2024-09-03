import { Button, Card, Checkbox, Col, Form, message, Row, Space,Input,Select } from 'antd'
import React, { useEffect, useRef, useState } from 'react'

import ProForm, { ProFormText } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { saveRoleAdd, saveRoleEdit,getAllAccessGroup,
  getAllDomains,getEmpInfo ,
  getRoleDetail} from '@/services/userGroup'
import { useAsyncEffect } from 'ahooks'
import { useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'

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
  const tenantDomain = useSelector(({ common }) => common?.tenantDomain)
  const { type } = query
  const [details, setDetails] = useState(() => location?.state || {})
  console.log('details', details)
  const {rsk_tenant_id = ''} = tenantDomain || {}
  // 功能权限组列表
  const  [accessGroupList,setAccessGroupList] = useState([])

  // 数据权限列表
  const [dataGroupList,setDataGroupList] = useState([])

  // 角色审批人列表
  const [rolePreviewList, setRolePreviewList] = useState([])
  const [rolePreviewValue, setRolePreviewValue] = useState([]);

  // 详情
  const [roleDetail, setRoleDetail] = useState({})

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

  useAsyncEffect(async () => {
    const { body:accessGroupBody } = await getAllAccessGroup(
      {
        tenantId:rsk_tenant_id
      }
    )
   
    // 存权限组的list
    setAccessGroupList(accessGroupBody)
    const { body:dataGroupBody } = await getAllDomains()
    console.log("dataGroupBody",dataGroupBody)
    // 存数据权限的list
    setDataGroupList(dataGroupBody)
    if(details && details?.id){
      const { body:detailMes } = await getRoleDetail({id:details?.id })
      setRoleDetail(detailMes)
      form.setFieldValue({
        ...detailMes,
        roleName: detailMes.roleName,
        roleDesc: detailMes.roleDesc,
        roleNo: detailMes.roleId?.substring(1),
        roleReviewer: detailMes?.reviewerIds ? Object.keys(detailMes?.reviewerIds).map(key => `${key}-${detailMes?.reviewerIds[key]}`) : [], 
      
      "functionIds": detailMes?.functionGroupInfos ? Object.keys(detailMes?.functionGroupInfos):[],
      "allowViewRiskDomain": detailMes?.allowViewRiskDomain ? Object.keys(detailMes?.allowViewRiskDomain) : [],
      "allowEditRiskDomain": detailMes?.allowEditRiskDomain ? Object.keys(detailMes?.allowEditRiskDomain) : [],
      "allowPublishRiskDomain": detailMes?.allowPublishRiskDomain ? Object.keys(detailMes?.allowPublishRiskDomain) : [],
      })
    }
    
   

  }, [rsk_tenant_id,details?.id])


  // 处理权限组
  function buildParamsFunc(functionIds, accessGroupList) {  
    console.log("accessGroupList",accessGroupList,functionIds)
    if(!accessGroupList || !functionIds || accessGroupList?.length <=0 || functionIds?.length <=0){
      return {};
    }
    
    const filteredList = accessGroupList?.filter(item => functionIds?.includes(item.id));  
  
    
    const paramsFunc = Object.fromEntries(filteredList?.map(item => [item.id, item.accessGroupNameZh]));  
  
    return paramsFunc;  
}
// 处理数据权限
  function mapRiskDomainsToNames(allowViewRiskDomain, dataGroupList) {  
    if(!allowViewRiskDomain || !dataGroupList || allowViewRiskDomain?.length <=0 || dataGroupList?.length <=0){
      return {};
    }
    const paramRiskDomain = {};
    // 遍历 allowViewRiskDomain 中的每个 code  
    allowViewRiskDomain.forEach(code => {  
        let found = false; // 标记是否找到匹配的 domainCode  

        // 遍历 dataGroupList 查找匹配的 domainCode  
        for (const group of dataGroupList) {  
            for (const domain of group.domainVos) {  
                if (domain.domainCode === code) {  
                    // 如果找到匹配，将 code 和对应的 domainName 存储在 paramRiskDomain 中  
                    paramRiskDomain[code] = domain.domainName;  
                    found = true; // 标记为已找到  
                    break; // 找到匹配后跳出内层循环  
                }  
            }  

            if (found) {  
                break; // 如果已经找到匹配的 code，跳出外层循环  
            }  
        }  
    });  

    return paramRiskDomain; // 返回映射后的对象  
  } 


  // const handleEnter = async(e) => {  
  //   e.preventDefault()
   
  //   const  accountName = e?.target?.value;
  //   console.log('Enter键被按下',accountName);  
  //   const {body: accountInfo} = await getEmpInfo({account: accountName});
  //   const  {name,account,empCode} = accountInfo;
  //   if(name && account && empCode){
  //     form?.setFieldValue('roleReviewer', `${empCode}-${account}(${name})`);
  //   }else{
  //     message.error('未找到该用户');
  //   }
    
  // };  

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log("values--",values)
    const {roleNo,roleName,roleDesc,roleReviewer,functionIds,allowViewRiskDomain,
            allowEditRiskDomain,allowPublishRiskDomain} = values || {}
         
  const paramsFunctionIds = buildParamsFunc(functionIds, accessGroupList);  
  console.log('paramsFunctionIds--',paramsFunctionIds)
   const paramRiskDomainView = mapRiskDomainsToNames(allowViewRiskDomain, dataGroupList);
   const paramRiskDomainEdit = mapRiskDomainsToNames(allowEditRiskDomain, dataGroupList);
   const paramRiskDomainPublish = mapRiskDomainsToNames(allowPublishRiskDomain, dataGroupList);
 
  // 使用 reduce 方法来构建对象  
  const roleObj = roleReviewer?.reduce((acc, curr) => {  
    // 分割当前字符串为两部分，使用 '-' 作为分隔符  
    const [key, value] = curr.split('-');  
   
    acc[key] = value;  
    // 返回累加器以便下一次迭代  
    return acc;  
  }, {}); 
//   
    console.log("roleReviewerList",roleObj)
  

//   // 提交入参
 const params = {
       id:type === 'edit' ? details?.id : undefined,
       roleNo: type === 'edit' ? 'R' + roleNo :undefined,
       roleName,
       roleDesc,
       roleReviewer:roleObj,
       functionIds:paramsFunctionIds,
       allowViewRiskDomain:paramRiskDomainView,
       allowEditRiskDomain:paramRiskDomainEdit,
       allowPublishRiskDomain:paramRiskDomainPublish
    }
    console.log("params---",params)
    let res
    if (type == 'edit') {
      res = await saveRoleEdit(params)
    } else {
      res = await saveRoleAdd(params)
    }
    if (res.code === '0') {
      message.success('保存成功')
      goto(-1)
    }
    
  }
  const fetchRoleReview = (value, callback) => {
    let timeout = null;
    let currentValue = '';
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    currentValue = value;
  
    const getRoleName = async() => {
      const {body: accountInfo} = await getEmpInfo({account: value});
      const  {name,account,empCode} = accountInfo;
      if(name && account && empCode){
        const  data = [
          {
            value: empCode + '-' + account + '(' + name + ')',
            text: empCode + '-' + account + '(' + name + ')',
          }
        ]
        callback(data);
      }
     
    
      
      
    };
  
    timeout = setTimeout(getRoleName, 300);
  };
  const handleSearch =  (newValue) => {
    if (newValue) {
      console.log("newValue",newValue)
   
      fetchRoleReview(newValue, setRolePreviewList);
    } else {
      setRolePreviewList([]);
    }
  };

  const handleChange = (newValue) => {
    
    setRolePreviewValue(newValue);
  };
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
         
         roleName: details.roleName,
         roleDesc: details.roleDesc,
         roleNo: details.roleId?.substring(1),
         roleReviewer: details?.reviewerIds ? Object.keys(details?.reviewerIds).map(key => `${key}-${details?.reviewerIds[key]}`) : [], 
        
        "functionIds": details?.functionGroupInfos ? Object.keys(details?.functionGroupInfos):[],
        "allowViewRiskDomain": details?.allowViewRiskDomain ? Object.keys(details?.allowViewRiskDomain) : [],
        "allowEditRiskDomain": details?.allowEditRiskDomain ? Object.keys(details?.allowEditRiskDomain) : [],
        "allowPublishRiskDomain": details?.allowPublishRiskDomain ? Object.keys(details?.allowPublishRiskDomain) : [],
       
       
        }}
        >
        <Card title="基础信息">
          <Row>
            { type == 'edit' &&  (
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
            )}
           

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
            {/* <Col span={24}>
             <FormItem 
              label="角色审批人:" name="roleReviewer"
              rules={[{ required: true, message: '请输入' }]}
              >
                 <Input placeholder="请输入域账户名,按enter确认"      
                  onPressEnter={handleEnter} />
                
             </FormItem>
             
            </Col> */}
            <Col span={24}>
             <FormItem 
              label="角色审批人:" name="roleReviewer"
              rules={[{ required: true, message: '请输入' }]}
              >
                
                 <Select
                  placeholder="请输入域账户名搜索"
                  showSearch
                  value={rolePreviewValue}
                  style={{ width: '100%' }}
                  allowClear
                  defaultActiveFirstOption={false}
                  showArrow={false}
                  filterOption={false}
                  notFoundContent={null}
                  onSearch={handleSearch}
                  onChange={handleChange}
                  mode="tags"
                  options={(rolePreviewList || []).map(d => ({
                    value: d.value,
                    label: d.text,
                  }))}
                 
                 >
                 
                </Select>
             </FormItem>
             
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
                          <Col span={4} className="mb-1" key={accessItem.id}>
                            <Checkbox value={accessItem.id}>{accessItem.accessGroupNameZh}</Checkbox>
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
