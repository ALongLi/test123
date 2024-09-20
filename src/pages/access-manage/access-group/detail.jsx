import { Button, Card, Checkbox, Col, Form, message, Row, Tag,Space, Tooltip } from 'antd'
import React, { useEffect, useRef, useState } from 'react'

import ProForm, { ProFormText } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { getTenantAccess, getAccessTree, saveAccessGroup } from '@/services/userGroup'
import { useAsyncEffect } from 'ahooks'
import { useLocation ,useRouteLoaderData} from 'react-router-dom'
import { useSelector } from 'react-redux'
import ProFormTree from '@/components/ProFormTree/index'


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

  const [accessIdList, setAccessIdList] = useState([])
  const [accessGroupAll, setAccessGroupAll] = useState([])
  const [showAccessMap, setShowAccessMap] = useState([])
  const [editDetail, setEditDetail] = useState({})
  const accessGroupIdMap= details?.accessGroupMap || {}
  const {rsk_tenant_id} =  useRouteLoaderData('root-layout') 

  // 初始化进入页面  获取权限组列表
  useAsyncEffect(async () => {
    const { body: accessIdBody } = await getTenantAccess({
      tenantId: rsk_tenant_id,
    })
    const { accessIds } = accessIdBody || {}
    setAccessIdList(accessIds)
    const { body: accessTree } = await getAccessTree()
    setAccessGroupAll(accessTree)

    const showAccessList = filterTree(accessTree, accessIds)
    console.log('showAccessList', showAccessList)
    setShowAccessMap(showAccessList)

    const accessArr = Object.keys(accessGroupIdMap)
    const accessArrIds = filterLeafCodes(accessTree, accessArr); 
    
    form.setFieldsValue({
      ...details,
      accessMapIds: accessArrIds
      
    })
  }, [rsk_tenant_id])

  function filterChildCodes(tree, allIds) {  
    // 创建一个Set来存储所有子节点的code  
    const childCodes = new Set();  
  
    // 递归函数来收集所有子节点的code  
    function collectChildCodes(nodes) {  
        for (let node of nodes) {  
            if (node.children) {  
                for (let child of node.children) {  
                    childCodes.add(child.code);  
                    collectChildCodes(child.children); // 递归收集更深层次的子节点  
                }  
            }  
        }  
    }  
  
    // 收集所有子节点的code  
    collectChildCodes(tree);  
  
    // 过滤allIds，只保留在childCodes中的元素  
    return allIds.filter(id => childCodes.has(id));  
}  

function filterLeafCodes(tree, allIds) {  
  // 创建一个Set来存储所有叶子节点的code  
  const leafCodes = new Set();  

  // 递归函数来收集所有叶子节点的code  
  function collectLeafCodes(nodes) {  
      for (let node of nodes) {  
          if (node.children && node.children.length === 0) {  
              // 如果当前节点没有子节点，则它是一个叶子节点  
              leafCodes.add(node.code);  
          } else if (node.children) {  
              // 如果有子节点，则递归收集子树中的叶子节点  
              collectLeafCodes(node.children);  
          }  
      }  
  }  

  // 收集所有叶子节点的code  
  collectLeafCodes(tree);  

  // 过滤allIds，只保留在leafCodes中的元素  
  return allIds.filter(id => leafCodes.has(id));  
}  
 // 递归函数过滤目标对象
function filterTree(tree, accessIds) {
  return tree.reduce((acc, node) => {
      // 深拷贝当前节点并过滤子节点
      let filteredNode = { ...node };
      if (filteredNode.children && filteredNode.children.length > 0) {
          filteredNode.children = filterTree(filteredNode.children, accessIds);
      }
      // 保留在 accessIds 中或者其子节点中包含目标对象的节点
      if (accessIds.includes(filteredNode.code) || (filteredNode.children && filteredNode.children.length > 0)) {
          acc.push(filteredNode);
      }
      return acc;
  }, []);
}
  function findAliases(tree, accessIds, accessMap) {  
    tree.forEach(node => {  
        if (accessIds.includes(node.code)) {  
            accessMap[node.code] = node.alias;  
        }  
        if (node.children && node.children.length > 0) {  
            findAliases(node.children, accessIds, accessMap);  
        }  
    });  
} 

function findParentCodes(tree, accessIds) {  
  // 创建一个映射来快速查找每个code的节点  
  const nodeMap = new Map();  

  // 递归函数来构建nodeMap  
  function buildNodeMap(nodes) {  
      for (let node of nodes) {  
          nodeMap.set(node.code, node);  
          if (node.children) {  
              buildNodeMap(node.children);  
          }  
      }  
  }  

  // 递归函数来收集从给定code到根节点的所有codes  
  function collectPath(code) {  
      let currentNode = nodeMap.get(code);  
      let path = [currentNode.code];  
      while (currentNode.parentCode) {  
          currentNode = nodeMap.get(currentNode.parentCode);  
          if (!currentNode) break; // 如果找不到父节点（理论上不会发生，除非数据不一致）  
          path.unshift(currentNode.code);  
      }  
      return path;  
  }  

  // 构建nodeMap  
  buildNodeMap(tree);  

  // 初始化结果数组  
  let result = [];  

  // 遍历accessIds并收集路径  
  for (let code of accessIds) {  
      let path = collectPath(code);  
      // 将路径中的每个code添加到结果数组中（如果需要去重）  
      for (let pc of path) {  
          if (!result.includes(pc)) {  
              result.push(pc);  
          }  
      }  
  }  

  return result;  
}  

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log('values---提交', values)

    const { accessGroupNum, accessGroupDesc, accessGroupNameZh, accessMapIds = [] } = values || {}
 
    const allCheckIDs = findParentCodes(accessGroupAll, accessMapIds);
    console.log("allCheckIDs--",allCheckIDs)


    const  accessIdsParams = {}
    findAliases(accessGroupAll, allCheckIDs, accessIdsParams);

    console.log("accessIdsParams--",accessIdsParams)

    if(accessMapIds?.length === 0 || Object.keys(accessIdsParams).length === 0){
      return message.error('请选择功能权限项')
   }
    const params = {
      id: type == 'edit' ? details?.id : undefined,
      tenantId: rsk_tenant_id,
      accessGroupNum: type == 'edit' ?  accessGroupNum : undefined,
      accessGroupDesc,
      accessGroupNameZh,
      accessGroupMap: accessIdsParams,
    }
    console.log('params--入参', params)
   
    const res = await saveAccessGroup(params)

    if (res.code === '0') {
      message.success('保存成功')
      goto('/accessManage/accessGroup')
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
        //   ...editDetail,
        //   accessGroupNum: details.accessGroupNum?.substring(1),

        // }}
      >
        <Card title="基础信息">
          <Row>
            {type === 'edit' && (
              <Col span={24}>
                <ProFormText
                  name="accessGroupNum"
                  label="权限组编号"
                  placeholder="请输入"
                  
                  rules={[{ required: true, message: '请输入' }]}
                  disabled={type === 'edit'}
                />
              </Col>
            )}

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
               
              />
            </Col>
          </Row>
        </Card>
        <Card title="功能权限项">
          <Row>
              <Col span={4}>
              </Col>
              <Col span={20}>
              <ProForm.Item name="accessMapIds">
                <ProFormTree treeData={showAccessMap}></ProFormTree>
              </ProForm.Item>
              </Col>
          </Row>
           
        </Card>

        <div className="details_footer">
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/accessManage/accessGroup')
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
