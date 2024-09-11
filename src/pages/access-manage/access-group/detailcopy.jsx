import { Button, Card, Checkbox, Col, Form, message, Row, Tag,Space, Tooltip } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import ProFormTree from '@/components/ProFormTree/index'
import ProForm, { ProFormText } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { getTenantAccess, getAccessTree, saveAccessGroup } from '@/services/userGroup'
import { useAsyncEffect } from 'ahooks'
import { useLocation ,useRouteLoaderData} from 'react-router-dom'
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
const groupCheckTypeMap = {
  'MODULE': '模块',
  'MENU': '菜单',
  'BUTTON': '操作',
}
function Detail({ goto, query }) {
  const [form] = Form.useForm()
  let location = useLocation()
  const formRef = useRef()

  const { type } = query
  const [details, setDetails] = useState(() => location?.state || {})
  console.log('details', details)

  const [accessIdList, setAccessIdList] = useState([])
  const [accessGroupMap, setAccessGroupMap] = useState([])
  const [showAccessMap, setShowAccessMap] = useState([])
  const [editDetail, setEditDetail] = useState({})
  const param1 = details?.accessGroupMap || {}
  const {rsk_tenant_id} =  useRouteLoaderData('root-layout') 

  // 初始化进入页面  获取权限组列表
  useAsyncEffect(async () => {
    const { body: accessIdBody } = await getTenantAccess({
      tenantId: rsk_tenant_id,
    })
    const { accessIds } = accessIdBody || {}
    setAccessIdList(accessIds)
    const { body: accessTree } = await getAccessTree()
    setAccessGroupMap(accessTree)

    const showAccessList = filterTree(accessTree, accessIds)
    console.log('showAccessList', showAccessList)
    setShowAccessMap(showAccessList)

    const result = {}
    accessTree.forEach((rootNode) => traverseTree(rootNode, rootNode.code, result))

    console.log('result--', result)

    form.setFieldsValue({
      ...details,
      ...result,
      
    })
  }, [rsk_tenant_id])

  // 处理详情回显code
  function traverseTree(node, parent, result) {
    if (!node) return

    // Update the param1 with the outermost parentCode
    if (node.code in param1) {
      param1[node.code] = parent
      if (!result[parent]) {
        result[parent] = []
      }
      result[parent].push(node.code)
    }

    // Recursively traverse child nodes
    if (node.children) {
      node.children.forEach((child) => traverseTree(child, parent || node.code, result))
    }
  }

  // 过滤展示的权限组
  function filterAccessList(arr, accessIds) {
    const filtered = []

    // 递归函数，用于过滤元素及其子元素
    function filterRecursive(items) {
      const filteredItems = []

      for (const item of items) {
        // 检查当前元素是否在accessIds中
        if (accessIds.includes(item.code)) {
          // 如果在，则保留，并递归过滤其子元素
          if (item.children && item.children.length > 0) {
            item.children = filterRecursive(item.children)
          }
          filteredItems.push(item)
        } else if (item.children && item.children.length > 0) {
          // 如果当前元素不在accessIds中，但子元素可能有符合条件的，则递归过滤子元素
          // 并检查过滤后的子元素数组是否为空，如果不为空，则保留父元素（空壳）
          const filteredChildren = filterRecursive(item.children)
          if (filteredChildren.length > 0) {
            // 复制当前元素（不包含原始children），并设置新的filteredChildren
            const newItem = { ...item }
            newItem.children = filteredChildren
            filteredItems.push(newItem)
          }
        }
      }

      return filteredItems
    }

    // 调用递归函数
    return filterRecursive(arr)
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
  // 处理提交的code
  function findAliasByCode(tree, code) {
    for (const item of tree) {
      if (item.code === code) {
        return item.alias
      }
      if (item.children && item.children.length > 0) {
        const alias = findAliasByCode(item.children, code)
        if (alias !== undefined) {
          return alias
        }
      }
    }
    return undefined
  }
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log('values---提交', values)
    const { accessGroupNum, accessGroupDesc, accessGroupNameZh, ...groupCheckMap } = values
    console.log('groupCheckMap', groupCheckMap)

    let paramsMap = {}
    for (const key in groupCheckMap) {
      console.log('key---', key)
      for (const code of groupCheckMap[key]) {
        const alias = findAliasByCode(accessGroupMap, code)
        if (alias !== undefined) {
          paramsMap[code] = alias
        }
      }
      // 同时也将顶层key的alias加入，如果groupCheckMap中有对应的顶层key
      if (groupCheckMap.hasOwnProperty(key) && findAliasByCode(accessGroupMap, key) !== undefined) {
        paramsMap[key] = findAliasByCode(accessGroupMap, key)
      }
    }

    console.log('paramsCheckMap---', paramsMap)
    const params = {
      id: type == 'edit' ? details?.id : undefined,
      tenantId: rsk_tenant_id,
      accessGroupNum: type == 'edit' ?  accessGroupNum : undefined,
      accessGroupDesc,
      accessGroupNameZh,
      accessGroupMap: paramsMap,
    }
    console.log('params--入参', params)
    if(!paramsMap || Object.keys(paramsMap).length === 0){
       return message.error('请选择功能权限项')
    }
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
          <ProForm.Item name="accessIds" label="权限分配">
              <ProFormTree treeData={accessGroupMap} accessIds={accessIdList}></ProFormTree>
            </ProForm.Item>
          {/* {showAccessMap?.map((groupItem, index) => {
            return (
              <Card
                title={
                  <>
                
                  <span style={{
                    fontSize:'20px',fontWeight:600,
                    marginRight:'10px'
                    }}>{groupItem?.zhName}</span>
                  <Tag color='blue'>{groupCheckTypeMap[groupItem?.type]}</Tag>
                  </>
                }
                key={groupItem?.code}
                bordered={false}
                
             
                >
                <FormItem name={groupItem?.code} {...customLayout}>
                  <Checkbox.Group>
                    {groupItem?.children?.map((item, index) => {
                      return (
                        <Row key={index} gutter={[20,20]} 
                        style={{marginBottom: '20px',borderBottom:'1px solid #ccc'}}>
                          <Col span={24} className="mb-1" key={item.code} data-code={item.code}
                            title={item.code}
                            style={{marginBottom: '20px'}}
                          >
                            <>
                            <Checkbox value={item.code}>{item.zhName}</Checkbox>
                            <Tag color='blue'>{groupCheckTypeMap[item?.type]}</Tag>
                            </>
                            
                          </Col>
                          <Col span={2} ></Col>
                          <Col span={20} className="mb-1">
                            <Row gutter={[20,20]}>
                              {item?.children?.map((child) => (
                                <>
                                <Col
                                  span={24}
                                  className="mb-1"
                                  key={child.code}
                                  data-code={child.code}>
                                  <Tooltip title={child.code}>
                                    <Checkbox value={child.code}>{child.zhName}</Checkbox>
                                    <Tag color='blue'>{groupCheckTypeMap[child?.type]}</Tag>
                                  </Tooltip>
                                </Col>
                                <Col span={2} ></Col>
                                <Col span={20} className="mb-1">
                                  <Row>
                                    {child?.children?.map((child2) => (
                                      <Col
                                        span={8}
                                        className="mb-1"
                                        key={child2.code}
                                        data-code={child2.code}>
                                        <Tooltip title={child2.code}>
                                          <Checkbox value={child2.code}>{child2.zhName}</Checkbox>
                                          <Tag color='blue'>{groupCheckTypeMap[child2?.type]}</Tag>
                                        </Tooltip>
                                      </Col>
                                    ))}
                                  </Row>
                                </Col>
                                </>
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
          })} */}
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
