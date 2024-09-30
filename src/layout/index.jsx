import { getEnumAndEP, getInfo, tenantAndDomain, getWebSite } from '@/store/stateSlice/commonSlice'
import {
  CaretDownFilled,
  ExclamationCircleOutlined,
  ExportOutlined,
  EyeInvisibleOutlined,
  RightCircleTwoTone,
  SettingFilled,
  ArrowUpOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons'
import { ModalForm, ProFormText } from '@ant-design/pro-form'
import { Dropdown, Layout, Menu, message, Modal, Form, Select, BackTop, Button } from 'antd'
const { Option } = Select
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Link,
  matchRoutes,
  Outlet,
  useLocation,
  useMatch,
  useNavigate,
  useRouteLoaderData,
} from 'react-router-dom'

import { isCanOption } from '@/components/AuthWrapper'
import ScrollBar from '@/components/ScrollBar'
import NoForbidden from '@/pages/forbidden'
import { routeList } from '@/routers'
import {
  filterMenuRoutes,
  getAuthDomainKey,
  getEnv,
  isTeant,
  platform,
  platformEnum,
} from '@/utils'
import LinkButton from '@/components/LinkButton'
import { getOpenSite } from '@/config/website'
import { getDefaultImg, logOut } from '@/utils/member'
import { getTenantGenerate, domainGenerate } from '@/services/tenant/tenAndUser'
import { setCookie } from '@ctrip/nfes-util'
import './index.ctc.css'
import './index.less'
import { modifyPassword } from '@/services/user'
import multiplePlatformText from '@/config/multiplePlatformText'
const { Header, Sider, Content } = Layout
const style = {
  height: 40,
  width: 40,
  lineHeight: '40px',
  borderRadius: '20px',
  backgroundColor: '#00000073',
  color: '#fff',
  textAlign: 'center',
  fontSize: 20,
  fontWeight: 'bold',
}
const { title, subTitle, headBackground } = multiplePlatformText[platform]
export default function Index() {
  const [form] = Form.useForm()
  const [collapsed, setCollapsed] = useState(false)
  const { userInfo } = useSelector(({ common }) => {
    const { userInfo } = common
    return {
      userInfo,
    }
  })
  const { roles } = userInfo || {}
  const tenantDomain = useRouteLoaderData('root-layout') || {}
  const { rsk_tenant_id = '' } = tenantDomain
  let uselocation = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const env = getEnv()
  // const match = useMatch(uselocation.pathname)
  //test test
  const [defaultSelectedKeys, setDefaultSelectedKeys] = useState(uselocation.pathname)
  const routes = matchRoutes(routeList, uselocation.pathname) // 返回匹配到的路由数组对象，每一个对象都是一个路由对象
  const lastRoute = routes[routes.length - 1]
  document.title = `${lastRoute?.route?.label || ''} ${subTitle}`
  let forbidden = false
  if (lastRoute.route?.role) {
    if (userInfo.userName && !isCanOption(roles, lastRoute.route?.role)) {
      //用户信息返回了，再判断下有没权限
      forbidden = true
      // navigate('/403', { replace: true })
    }
  }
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

  const filetRouteList = filterMenuRoutes(roles, routeList)
  const navOrLink = (sideMenuList) => {
    sideMenuList.forEach((item) => {
      item.label = <span className="fwb">{item.label}</span>
      const labTitle = item.label
      if (
        item.key.indexOf('event-query') > -1 ||
        item.key.indexOf('app-list') > -1 ||
        !item.children
      ) {
        //事件查询没有子菜单就一级，给它加个LinkButton, 其它一级目录不加
        item.label = (
          <LinkButton
            key="edit"
            href={item.key}
            onClick={() => {
              navigate(item.key)
            }}>
            {labTitle}
          </LinkButton>
        )
      }
      item.children?.forEach((childItem) => {
        childItem.label = <span className="fwb">{childItem.label}</span>
        const labTitle = childItem.label
        if (childItem.children) {
          childItem.children.forEach((threeItem) => {
            threeItem.label = (
              <LinkButton
                key="edit"
                href={threeItem.key}
                onClick={() => {
                  navigate(threeItem.key)
                }}>
                <span className="fwb">{threeItem.label}</span>
              </LinkButton>
            )
          })
        } else {
          childItem.label = (
            <LinkButton
              key="edit"
              href={childItem.key}
              onClick={() => {
                navigate(childItem.key)
              }}>
              {labTitle}
            </LinkButton>
          )
        }
      })
    })
    return sideMenuList
  }
  // 侧边栏菜单，约定只取数组第一项
  const sideMenuList = filetRouteList[0]?.children
  const newLabel = sideMenuList ? navOrLink(sideMenuList) : []
  const toggle = () => {
    setCollapsed(!collapsed)
  }

  useEffect(() => {
    dispatch(getInfo(tenantDomain?.rsk_tenant_token))
    dispatch(getEnumAndEP())
    // if (!isTeant) {
    dispatch(getWebSite())
    // }
  }, [])

  const handleStorageChange = (event) => {
    if (event.key == 'domainId') {
      // ctrlDownRef.current = false
    }
  }
  useEffect(() => {
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('vite:preloadError', (event) => {
      console.log('preloadError', event)
      window.location.reload() // 例如，刷新页面
    })
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  useEffect(() => {
    setDefaultSelectedKeys(uselocation.pathname)
  }, [location.href])
  function trimUrl(url) {
    // 使用 URL 对象解析传入的 URL 字符串
    const parsedUrl = new URL(url)
    // 构造新的 URL 字符串，仅保留协议、主机名和端口
    return `${parsedUrl.protocol}//${parsedUrl.host}`
  }
  const handleChange = (value) => {
    const url = getOpenSite(value, env)
    window.open(url)
  }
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
      onOk: async (close) => {
        setCookie(
          authDomainKey,
          JSON.stringify(domainObj),
          new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 7),
          '/',
          ''
        )
        localStorage.setItem('domainId', authDomain[0])

        //切换风险域时重新调下接口
        const result = await domainGenerate({ domainId: authDomain[0] })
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
  const authTenantChange = ({ key }) => {
    Modal.confirm({
      title: '确认切换租户吗？',
      icon: <ExclamationCircleOutlined />,
      content: '租户切换后刷新当前页面',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        //切换风险域时重新调下接口
        const tenToken = await getTenantGenerate({ tenantId: key })
        const newOriginUrl = trimUrl(location.href)
        console.log('newOriginUrl', newOriginUrl)
        location.href = newOriginUrl
        // const matchArr = location.href.match(
        //   /flow|feature-manage|detailsView|details|strategy-manage|type=add/g
        // )
        // if (matchArr && matchArr.length == 2) {
        //   //  在查看或者编辑页面切换风险域 移除 url 种最后 detailsView 或 details
        //   const hrefArr = location.href.split('/')
        //   hrefArr.pop()
        //   location.href = hrefArr.join('/')
        // } else {
        //   location.reload()
        // }
        close()
      },
    })
  }
  const renderRiskDomain = () => {
    const riskDomain = tenantDomain.domainList?.map((item) => {
      return {
        key: `${item.domainId}-${item.domainName}`,
        label: item.domainName,
      }
    })
    return riskDomain
  }
  const renderTenand = () => {
    const tenand = tenantDomain.tenantList?.map((item) => {
      return {
        key: item.tenantId,
        label: item.tenantName,
      }
    })
    return tenand
  }

  const dropMenu = (
    <Menu
      items={[
        {
          key: '1',
          icon: <SettingFilled />,
          label: <Link to="/user/profile">个人资料</Link>,
        },
        {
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
                      const pPattern = /^.*(?=.{6,})(?=.*\d)(?=.*[A-Za-z]).*$/
                      if (getFieldValue('oldPassword') == value) {
                        return Promise.reject(new Error('新密码不能与旧密码一样!'))
                      } else if (pPattern.test(value)) {
                        return Promise.resolve()
                      } else {
                        return Promise.reject(new Error('最少6位，至少包含英文字母和数字!'))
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
        },
        {
          key: '4',
          icon: <ExportOutlined />,
          label: <a onClick={() => logOut()}>退出登录</a>,
        },
      ]}
    />
  )

  const dropMenuItem = [
    {
      key: '1',
      icon: <SettingFilled />,
      label: <Link to="/user/profile">个人资料</Link>,
    },
    // {
    //   key: '2',
    //   icon: <EyeInvisibleOutlined />,
    //   label: (
    //     <ModalForm
    //       title="修改密码"
    //       trigger={<a>修改密码</a>}
    //       form={form}
    //       autoFocusFirstInput
    //       modalProps={{
    //         destroyOnClose: true,
    //         onCancel: () => console.log('run'),
    //       }}
    //       submitTimeout={2000}
    //       onFinish={async (values) => {
    //         const { code } = await modifyPassword(values)
    //         console.log(values.name)
    //         if (code != -1) {
    //           form.resetFields()
    //           message.success('修改成功，请重新登录')
    //           return true
    //         }
    //       }}>
    //       <ProFormText.Password
    //         name="oldPassword"
    //         label="旧密码"
    //         placeholder={'请输入旧密码'}
    //         rules={[
    //           {
    //             required: true,
    //             message: '请输入旧密码',
    //           },
    //         ]}
    //       />

    //       <ProFormText.Password
    //         name="newPassword"
    //         label="新密码"
    //         dependencies={['oldPassword']}
    //         placeholder={'请输入新密码'}
    //         rules={[
    //           {
    //             required: true,
    //             message: '请输入新密码！',
    //           },
    //           //密码强度正则，最少6位，包括至少1个大写字母，1个小写字母，1个数字，1个特殊字符 var pPattern = /^.*(?=.{6,})(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*? ]).*$/;
    //           ({ getFieldValue }) => ({
    //             validator(_, value) {
    //               const pPattern = /^.*(?=.{6,})(?=.*\d)(?=.*[A-Za-z]).*$/
    //               if (getFieldValue('oldPassword') == value) {
    //                 return Promise.reject(new Error('新密码不能与旧密码一样!'))
    //               } else if (pPattern.test(value)) {
    //                 return Promise.resolve()
    //               } else {
    //                 return Promise.reject(new Error('最少6位，至少包含英文字母和数字!'))
    //               }
    //             },
    //           }),
    //         ]}
    //       />

    //       <ProFormText.Password
    //         name="confirmPassword"
    //         label="确认密码"
    //         dependencies={['newPassword']}
    //         placeholder={'请再次输入新密码！'}
    //         rules={[
    //           {
    //             required: true,
    //             message: '请再次输入新密码！',
    //           },
    //           ({ getFieldValue }) => ({
    //             validator(_, value) {
    //               if (!value || getFieldValue('newPassword') === value) {
    //                 return Promise.resolve()
    //               }
    //               return Promise.reject(new Error('两次输入密码不匹配!'))
    //             },
    //           }),
    //         ]}
    //       />
    //     </ModalForm>
    //   ),
    // },
    {
      key: '4',
      icon: <ExportOutlined />,
      label: <a onClick={() => logOut()}>退出登录</a>,
    },
  ]
  return (
    <>
      <section className=" h-screen layout">
        <Header
          className="header h-14"
          style={{
            height: '54px',
            background: headBackground,
            position: 'fixed',
          }}>
          <div className="pl20 pr20 df h100b aic ml-4">
            <div className="cFFFFFF mr10 fs20 fwb" style={{ fontStyle: 'italic' }}>
              {title}
            </div>
            <div className="cFFFFFF mr10 fs14 mr20 pt3">{subTitle}</div>
            <img className="w20 h14" src={'/img/sidebar-toggle-light.png'} onClick={toggle} />
            <div className="df w48 h30 bgcf36a5a aic jcc cFFF ml20">{env.toUpperCase()}</div>

            {isCanOption(roles, ['system_tools_c:view', 'B00000254']) && (
              <div className="w200 ml20">
                <Select
                  placeholder={'决策引擎版本切换'}
                  style={{ width: '100%' }}
                  onSelect={(val) => handleChange(val)}>
                  <Option value="infosec">反欺诈平台</Option>
                  <Option value="nse">新版决策引擎(NSE)</Option>
                  <Option value="base">决策引擎管理平台</Option>
                </Select>
              </div>
            )}

            <div className="pa df r50 aic jcc">
              {platformEnum.TENANT == platform ? null : (
                <>
                  {tenantDomain && tenantDomain['rsk_tenant_id'] ? (
                    <>
                      <Dropdown
                        // overlay={renderRiskDomain()}
                        menu={{ items: renderTenand(), onClick: authTenantChange }}
                        placement="bottomRight">
                        <div className="cFFFFFF mr20 fwb">
                          <RightCircleTwoTone className="fs16" />
                          <span className="ml5">当前租户：</span>
                          <span className="fwb">{tenantDomain['rsk_tenant_name']}</span>
                          <CaretDownFilled className="fs11" />
                        </div>
                      </Dropdown>
                    </>
                  ) : (
                    <div className="cFFFFFF mr20 fwb">
                      <RightCircleTwoTone className="fs16" />
                      <span className="ml5">切换租户：</span>
                      <span className="fwb">没有租户</span>
                      <CaretDownFilled className="fs11" />
                    </div>
                  )}
                  {tenantDomain && tenantDomain['rsk_domain_id'] ? (
                    <>
                      <Dropdown
                        // overlay={renderRiskDomain()}
                        menu={{ items: renderRiskDomain(), onClick: authDomainsChange }}
                        placement="bottomRight">
                        <div className="cFFFFFF mr20 fwb">
                          <RightCircleTwoTone className="fs16" />
                          <span className="ml5">当前风险域：</span>
                          <span className="fwb">{`${tenantDomain['rsk_domain_name']}`}</span>
                          <CaretDownFilled className="fs11" />
                        </div>
                      </Dropdown>
                    </>
                  ) : (
                    <div className="cFFFFFF mr20 fwb">
                      <RightCircleTwoTone className="fs16" />
                      <span className="ml5">当前风险域：</span>
                      <span className="fwb">没有风险域权限</span>
                      <CaretDownFilled className="fs11" />
                    </div>
                  )}
                </>
              )}
              {/* 管理平台只有退出登陆 */}
              <Dropdown
                menu={{ items: platformEnum.TENANT == platform ? [dropMenuItem[1]] : dropMenuItem }}
                placement="bottomRight">
                <div className="fs14 cFFFFFF mr10 flex items-center">
                  {userInfo?.userName}
                  <img
                    className="w39 h39 br50b mr10 ml10 ml-3"
                    src={userInfo?.userImg}
                    onError={(event) => getDefaultImg(event)}
                  />
                </div>
              </Dropdown>

              {!isTeant && (
                <LinkButton
                  key="edit"
                  href={`${rsk_tenant_id}`}
                  onClick={() => {
                    navigate(`${rsk_tenant_id}`)
                  }}
                  style={{ cursor: 'pointer' }}>
                  <UsergroupAddOutlined title="权限申请" style={{ fontSize: '25px' }} />
                </LinkButton>
              )}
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
                mode="inline"
                defaultSelectedKeys={defaultSelectedKeys}
                selectedKeys={defaultSelectedKeys}
                defaultOpenKeys={defaultOpenKeys}
                items={newLabel}></Menu>
            </ScrollBar>
          </Sider>
          <Content id="content" className="p-6 relative">
            {forbidden ? <NoForbidden /> : <Outlet key={location.pathname + location.search} />}
          </Content>
        </Layout>
        <BackTop
          visibilityHeight={400}
          target={() => document.getElementById('content')}
          style={{
            bottom: '20px',
            right: '20px',
          }}>
          <div style={style}>
            <ArrowUpOutlined />
          </div>
        </BackTop>
      </section>
    </>
  )
}
