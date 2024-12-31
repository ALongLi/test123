import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useEffect, useRef, useState } from 'react'

import ProForm, { ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useParams, useRouteLoaderData, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { withNavigation } from '@/components/BasePage'
import { saveUserAdd, saveUserEdit, getAllRoleGroup, getUserDetail } from '@/services/userGroup'
import { getTenantUserInfo } from '@/services/common'
import { useAsyncEffect } from 'ahooks'
import { isCanOption } from '@/components/AuthWrapper/index'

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
function Detail({ goto, query, roles, userInfo }) {
  const [form] = Form.useForm()
  const { rsk_tenant_id } = useRouteLoaderData('root-layout')
  const { account, userName } = userInfo
  const { tenantId } = useParams()
  let location = useLocation()
  const formRef = useRef()

  const { type } = query
  const [details, setDetails] = useState(() => location?.state || {})
  const [isAdmin, setIsAdmin] = useState(details.isAdmin === 'true' ? true : false)

  // 详情
  const [roleDetail, setRoleDetail] = useState({})

  console.log('details', details, tenantId, type)
  console.log('rsk_tenant_id', rsk_tenant_id)
  // 角色下拉
  const [roleGroupList, setRoleGroupList] = useState([])

  useAsyncEffect(async () => {
    const { body: roleGroup } = await getAllRoleGroup({
      tenantId: type === 'edit' ? rsk_tenant_id : tenantId,
    })
    const idMapObjects = roleGroup?.map(({ id, roleName, roleId }) => ({
      value: id,
      label: roleId + ' - ' + roleName,
    }))

    setRoleGroupList(idMapObjects)

    if (details && details?.id) {
      const { body: detailMes } = await getUserDetail({ id: details?.id })
      setRoleDetail(detailMes)
      form.setFieldsValue({
        ...detailMes,
        userId: detailMes && detailMes?.userId ? detailMes?.userId : account,
        userName: detailMes && detailMes?.userName ? detailMes?.userName : userName,
        roleIds:
          detailMes?.roles && detailMes?.roles?.length > 0
            ? detailMes?.roles.map((role) => role?.id)
            : [],
      })
    }
  }, [])

  // 偶现的bug 一进来就先set一下
  useEffect(() => {
    form.setFieldsValue({
      userId: account,
      userName: userName,
    })
  }, [account])

  // 处理权限组
  function buildParamsFunc(functionIds, accessGroupList) {
    console.log('accessGroupList', accessGroupList, functionIds)
    if (
      !accessGroupList ||
      !functionIds ||
      accessGroupList?.length <= 0 ||
      functionIds?.length <= 0
    ) {
      return {}
    }

    const filteredList = accessGroupList?.filter((item) => functionIds?.includes(item.value))

    const paramsFunc = Object.fromEntries(filteredList?.map((item) => [item.value, item.label]))

    return paramsFunc
  }
  function isEmptyObject(obj) {
    if (!obj) return false
    return Object.keys(obj).length > 0
  }
  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log('values--', values)
    const { userName, userId, roleIds, applyReason } = values || {}

    const roleParam = buildParamsFunc(roleIds, roleGroupList)

    console.log('roleParam', roleParam)
    if (!isEmptyObject(roleParam)) {
      if (type === 'edit') {
        message.error('请给当前用户勾选角色')
      } else {
        message.error('请勾选要申请的角色')
      }

      return
    }
    const params = {
      id: type === 'edit' ? details?.id : undefined,
      tenantId: type != 'edit' ? tenantId : undefined,
      applyReason: type != 'edit' ? applyReason : undefined,
      userId,
      userName,
      adminFlag: type === 'edit' ? (isAdmin ? 'true' : 'false') : undefined,
      roleIds: roleParam,
    }
    let res
    if (type == 'edit') {
      res = await saveUserEdit(params)
    } else {
      res = await saveUserAdd(params)
    }
    if (res.code === '0') {
      if (type == 'edit') {
        message.success('保存成功')
        goto('/access-manage/user-manage')
      } else {
        message.success('您已提交角色申请，请等待管理员审批，审核通过后，请刷新页面。')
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
        initialValues={{
          userId: account,
          userName: userName,
        }}
        onFinish={submit}>
        <Card
          title={
            <>
              <div>
              基础信息
                <span style={{ fontSize: 14, color: '#000', marginLeft: 10 }}>
                  (租户：{tenantId || rsk_tenant_id})
                </span>
              </div>
              {rsk_tenant_id === tenantId && (
                  <div
                  style={{
                    color: '#999',
                    fontSize: 14,
                    marginTop: 10,
                  }}
                >您当前已拥有系统用户权限，如需新增权限，请前往
                <a
                 key="view"
                  onClick={() => {
                    window.open(`/approval/permission/application`)
                  }}>
                  权限申请页
                </a>
                
                </div>
                )
              
              }


              
            </>
          }>
          
          <Row>
            <Col span={24}>
              <ProFormText
                name="userId"
                label="用户名"
                placeholder="请输入"
                disabled
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormText
                name="userName"
                label="姓名"
                disabled
                placeholder="请输入"
                rules={[{ required: true, message: '请输入' }]}
              />
            </Col>
            {type === 'edit' && isCanOption(roles, 'administrator') && (
              <Col span={24}>
                <FormItem label="系统管理员:" name="adminFlag">
                  <Checkbox
                    checked={isAdmin}
                    disabled={roleDetail?.tenantBindFlag === 'true'}
                    onPressEnter={(e) => e.preventDefault()}
                    onChange={() => setIsAdmin(!isAdmin)}></Checkbox>
                </FormItem>
              </Col>
            )}
          </Row>
        </Card>

        <Card title="角色信息">
          <Row>
            <Col span={2}></Col>
            <Col span={22}>
              <FormItem {...customLayout} name="roleIds">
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
        {type !== 'edit' && (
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
              {tenantId ? '提交申请' : '保存'}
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
