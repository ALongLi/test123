import { getEnumAndEP, getInfo } from '@/store/stateSlice/commonSlice'
import {
  CaretDownFilled,
  ExclamationCircleOutlined,
  ExportOutlined,
  EyeInvisibleOutlined,
  LockOutlined,
  RightCircleTwoTone,
  SettingFilled,
} from '@ant-design/icons'
import { ModalForm, ProFormText } from '@ant-design/pro-form'
import { Dropdown, Layout, Menu, message, Modal, Form } from 'antd'
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, matchRoutes, Outlet, useLocation, useMatch, useNavigate } from 'react-router-dom'

import { isCanOption } from '@/components/AuthWrapper'
import ScrollBar from '@/components/ScrollBar'
import { routeList } from '@/routers'
import { filterMenuRoutes, getAuthDomainKey, getEnv, platform } from '@/utils'
import { logOut } from '@/utils/member'
import { setCookie } from '@ctrip/nfes-util'
import './index.ctc.css'
import './index.less'
import { modifyPassword } from '@/services/user'
const { Header, Sider, Content } = Layout

export default function Index() {
  const [form] = Form.useForm()

  const [collapsed, setCollapsed] = useState(false)
  const userInfo = useSelector(({ common }) => common?.userInfo)
  const { roles } = userInfo
  let uselocation = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const env = getEnv()
  const match = useMatch(uselocation.pathname)
  const [defaultSelectedKeys, setDefaultSelectedKeys] = useState(uselocation.pathname)
  const routes = matchRoutes(routeList, uselocation.pathname) // 返回匹配到的路由数组对象，每一个对象都是一个路由对象
  const lastRoute = routes[routes.length - 1]
  document.title = `${lastRoute?.route?.label || ''} 风控决策引擎`
  if (lastRoute.route?.role && roles?.length > 0) {
    if (!isCanOption(roles, lastRoute.route?.role)) {
      navigate('/403', { replace: true })
    }
  }
  // console.log('matchRoutes', routes)
  const pathArr = []
  if (routes !== null) {
    routes.forEach((item) => {
      const { key } = item.route
      const path_test = key ? key : item.pathname
      if (path_test) {
        pathArr.push(path_test)
      }
    })
  }
  const defaultOpenKeys = pathArr
  // console.log(uselocation)
  // console.log('match', match)

  const filetRouteList = filterMenuRoutes(roles, routeList)
  // 侧边栏菜单，约定只取数组第一项
  const sideMenuList = filetRouteList[0].children
  const toggle = () => {
    setCollapsed(!collapsed)
  }
  // 获取用户信息和应用全局初始化
  useEffect(() => {
    dispatch(getInfo())
    dispatch(getEnumAndEP())
  }, [])

  useEffect(() => {
    setDefaultSelectedKeys(uselocation.pathname)
  }, [location.href])

  const authDomainsChange = ({ key }) => {
    const authDomainKey = getAuthDomainKey()
    console.log('this---', this)
    const authDomain = key.split('-')
    const domainObj = { code: authDomain[0], title: authDomain[1] }
    Modal.confirm({
      title: '确认切换风险域吗？',
      icon: <ExclamationCircleOutlined />,
      content: '风险域切换后刷新当前页面',
      okText: '确认',
      cancelText: '取消',
      onOk: (close) => {
        setCookie(
          authDomainKey,
          JSON.stringify(domainObj),
          new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 7),
          '/',
          ''
        )
        //test
        // await dispatch(setAuthDomain(domainObj))
        // await dispatch(getFeatureTreeData())
        // await dispatch(getRuleCategory())
        // await dispatch(getDecisionCode())
        const matchArr = location.href.match(
          /flow|feature-manage|detailsView|details|strategy-manage|type=add/g
        )
        if (matchArr && matchArr.length == 2) {
          //  在查看或者编辑页面切换风险域 移除 url 种最后 detailsView 或 details
          const hrefArr = location.href.split('/')
          hrefArr.pop()
          location.href = hrefArr.join('/')
        } else {
          location.reload()
        }
        close()
      },
    })
  }
  const renderRiskDomain = () => {
    let riskDomain = []
    userInfo?.authDomainTree?.forEach((item) => {
      //let children=[]
      const children = item.children.map((childItem) => {
        return (
          <Menu.Item key={`${childItem?.code}-${childItem?.title}`}>
            <div className="w60" style={{ wordBreak: 'keep-all' }}>
              {childItem.title}
            </div>
          </Menu.Item>
        )
      })
      riskDomain.push(
        <Menu.ItemGroup key={item.code} title={item.title}>
          {children}
        </Menu.ItemGroup>
      )
    })
    return <Menu onClick={authDomainsChange}>{riskDomain}</Menu>
  }

  const dropMenu = (
    <Menu
      items={[
        {
          key: '1',
          icon: <SettingFilled />,
          label: <Link to="/user/profile">个人资料</Link>,
        },
        platform == 'sc'
          ? {
              key: '2',
              icon: <EyeInvisibleOutlined />,
              label: (
                <ModalForm
                  title="修改密码"
                  trigger={<a>修改密码</a>}
                  form={form}
                  autoFocusFirstInput
                  modalProps={{
                    destroyOnClose: true,
                    onCancel: () => console.log('run'),
                  }}
                  submitTimeout={2000}
                  onFinish={async (values) => {
                    const { code } = await modifyPassword(values)
                    console.log(values.name)
                    if (code != -1) {
                      form.resetFields()
                      message.success('修改成功，请重新登录')
                      return true
                    }
                  }}>
                  <ProFormText.Password
                    name="oldPassword"
                    label="旧密码"
                    placeholder={'请输入旧密码'}
                    rules={[
                      {
                        required: true,
                        message: '请输入旧密码',
                      },
                    ]}
                  />

                  <ProFormText.Password
                    name="newPassword"
                    label="新密码"
                    dependencies={['oldPassword']}
                    placeholder={'请输入新密码'}
                    rules={[
                      {
                        required: true,
                        message: '请输入新密码！',
                      },
                      //密码强度正则，最少6位，包括至少1个大写字母，1个小写字母，1个数字，1个特殊字符 var pPattern = /^.*(?=.{6,})(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*? ]).*$/;
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          const pPattern =
                            /^.*(?=.{6,})(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*? ]).*$/
                          if (getFieldValue('oldPassword') == value) {
                            return Promise.reject(new Error('新密码不能与旧密码一样!'))
                          } else if (pPattern.test(value)) {
                            return Promise.resolve()
                          } else {
                            return Promise.reject(
                              new Error(
                                '最少6位，至少1个大写字母，1个小写字母，1个数字，1个特殊字符!'
                              )
                            )
                          }
                        },
                      }),
                    ]}
                  />

                  <ProFormText.Password
                    name="confirmPassword"
                    label="确认密码"
                    dependencies={['newPassword']}
                    placeholder={'请再次输入新密码！'}
                    rules={[
                      {
                        required: true,
                        message: '请再次输入新密码！',
                      },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('newPassword') === value) {
                            return Promise.resolve()
                          }
                          return Promise.reject(new Error('两次输入密码不匹配!'))
                        },
                      }),
                    ]}
                  />
                </ModalForm>
              ),
            }
          : null,
        {
          key: '4',
          icon: <ExportOutlined />,
          label: <a onClick={() => logOut()}>退出登录</a>,
        },
      ]}
    />
  )
  return (
    <>
      <section className=" h-screen layout">
        <Header
          className="header h-14"
          style={{ height: '54px', background: '#0049B0', position: 'fixed' }}>
          <div className="pl20 pr20 df h100b aic ml-4">
            <div className="cFFFFFF mr10 fs20 fwb" style={{ fontStyle: 'italic' }}>
              NSE
            </div>
            <div className="cFFFFFF mr10 fs14 mr20 pt3">新版决策引擎</div>
            <img className="w20 h14" src={'/img/sidebar-toggle-light.png'} onClick={toggle} />
            <div className="df w48 h30 bgcf36a5a aic jcc cFFF ml20">{env.toUpperCase()}</div>
            <div className="pa df r50 aic jcc">
              {userInfo.currentDomain?.title ? (
                <Dropdown overlay={renderRiskDomain()} placement="bottomRight">
                  <div className="cFFFFFF mr20 fwb">
                    <RightCircleTwoTone className="fs16" />
                    <span className="ml5">切换当前风险域：</span>
                    <span className="fwb">{`${userInfo.currentDomain?.title}(${userInfo.currentDomain?.code})`}</span>
                    <CaretDownFilled className="fs11" />
                  </div>
                </Dropdown>
              ) : (
                <div className="cFFFFFF mr20 fwb">
                  <RightCircleTwoTone className="fs16" />
                  <span className="ml5">切换当前风险域：</span>
                  <span className="fwb">没有风险域权限</span>
                  <CaretDownFilled className="fs11" />
                </div>
              )}
              <Dropdown overlay={dropMenu} placement="bottomRight">
                <div className="fs14 cFFFFFF mr10 flex items-center">
                  {userInfo.userName}
                  <img
                    className="w39 h39 br50b mr10 ml10 ml-3"
                    //src={userInfo.userImg}
                    src={'/img/default-user.jpg'}
                  />
                </div>
              </Dropdown>

              {/* <div className="cFFFFFF df aic" onClick={() => logOut()}>
                <a className="cFFFFFF a_right mr5">退出</a>
                <CaretDownFilled className="fs11" />
              </div> */}
            </div>
          </div>
        </Header>
        <Layout className="site-layout-background layoutContent">
          <Sider
            // trigger={null}
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
            className="side overflow-auto site-layout-background">
            <ScrollBar
              options={{
                // Disabled horizontal scrolling, https://github.com/utatti/perfect-scrollbar#options
                suppressScrollX: true,
              }}>
              <Menu
                // theme="dark"
                mode="inline"
                defaultSelectedKeys={defaultSelectedKeys}
                selectedKeys={defaultSelectedKeys}
                defaultOpenKeys={defaultOpenKeys}
                items={sideMenuList}
                onClick={({ key }) => {
                  if (key === match.pattern.path) return
                  navigate(key)
                }}></Menu>
            </ScrollBar>
          </Sider>

          <Content id="content" className="p-6 relative">
            <Outlet key={location.pathname + location.search} />
          </Content>
        </Layout>
      </section>
    </>
  )
}
