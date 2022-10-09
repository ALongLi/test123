import { setEnumAndEP, setInfo } from '@/store/stateSlice/commonSlice'
import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { matchRoutes, Outlet, useLocation, useMatch, useNavigate, Link } from 'react-router-dom'

import {
  CaretDownFilled,
  ExclamationCircleOutlined,
  RightCircleTwoTone,
  SettingFilled,
} from '@ant-design/icons'
import { Dropdown, Layout, Menu, Modal } from 'antd'

const { SubMenu } = Menu

import { isCanOption } from '@/components/AuthWrapper'
import ScrollBar from '@/components/ScrollBar'
import { routeList } from '@/routers'
import { getEventPoint, getViConfigSelectList } from '@/services/common'
import { getUserInfo, ssoUser } from '@/services/user'
import { filterMenuRoutes, getEnv } from '@/utils'
import { getDefaultImg, logOut } from '@/utils/member'
import { setCookie } from '@ctrip/nfes-util'
import './index.ctc.css'
import './index.less'
const { Header, Sider, Content } = Layout

// const getUserInfo = (time) => {
//   return new Promise((resolve) => {
//     setTimeout(() => {
//       resolve(data.body)
//     }, time)
//   })
// }
export default function Index() {
  const [collapsed, setCollapsed] = useState(false)
  const [roles, setRoles] = useState([])
  const [userInfo, setUserInfo] = useState({})
  let uselocation = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const env = getEnv()
  // const token = localStorage.getItem('token')
  // if (!token) {
  //   navigate('/login')
  //   return <Navigate to="/login" replace />
  // }
  const match = useMatch(uselocation.pathname)
  const [defaultSelectedKeys, setDefaultSelectedKeys] = useState(uselocation.pathname)
  const routes = matchRoutes(routeList, uselocation.pathname) // 返回匹配到的路由数组对象，每一个对象都是一个路由对象
  const lastRoute = routes[routes.length - 1]
  document.title = lastRoute?.route?.title || '风控决策引擎'
  if (lastRoute.route?.role && roles.length > 0) {
    if (!isCanOption(roles, lastRoute.route?.role)) {
      navigate('/403', { replace: true })
    }
  }
  // console.log('matchRoutes', routes)
  const pathArr = []
  if (routes !== null) {
    routes.forEach((item) => {
      const path = item.pathname
      if (path) {
        pathArr.push(path)
      }
    })
  }
  const [defaultOpenKeys, setDefaultOpenKeys] = useState(pathArr)

  // console.log(uselocation)
  // console.log('match', match)

  const filetRouteList = filterMenuRoutes(roles, routeList)
  // 侧边栏菜单，约定只取数组第一项
  const sideMenuList = filetRouteList[0].children
  const toggle = () => {
    setCollapsed(!collapsed)
  }
  useEffect(() => {
    ;(async () => {
      // debugger
      // const sso = await ssoUser()
      const userData = await getUserInfo()
      //const userInfo=mock_UserInfo
      const { administrator, roles } = userData
      setUserInfo(userData)
      if (administrator) roles.push('administrator')
      setRoles(roles)
      dispatch(setInfo(userData))
      const [{ body: valueEnumData }, cpNo] = await Promise.all([
        getViConfigSelectList(),
        getEventPoint(),
      ])
      let enumList, eventPoint
      enumList = { ...valueEnumData }
      if (cpNo.list.length > 0) {
        eventPoint = { ...cpNo }
      }
      dispatch(setEnumAndEP({ enumList, eventPoint }))
    })()
  }, [])
  useEffect(() => {
    // console.log('uselocation.pathname', uselocation.pathname)
    const routes = matchRoutes(routeList, uselocation.pathname) // 返回匹配到的路由数组对象，每一个对象都是一个路由对象

    console.log('matchRoutes', routes)
    const pathArr = []
    if (routes !== null) {
      routes.forEach((item) => {
        const path = item.pathname
        if (path) {
          pathArr.push(path)
        }
      })
    }
    // console.log('pathArr', pathArr)
    setDefaultOpenKeys(pathArr)
    setDefaultSelectedKeys(uselocation.pathname)
  }, [location.href])
  const onClick = ({ key }) => {
    switch (key) {
      case 'logout':
        // TODO: 退出登录
        handleLogout()
        break
      default:
        break
    }
  }
  const handleLogout = (token) => {
    Modal.confirm({
      title: '注销',
      content: '确定要退出系统吗?',
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        // logout(token);
        navigate('login')
      },
    })
  }

  // 菜单渲染
  const getMenuNodes = (menuList) => {
    // 得到当前请求的路由路径
    return menuList.reduce((pre, item) => {
      if (item?.title) {
        if (!item.children) {
          pre.push(
            <Menu.Item key={item.path || item.key} icon={item?.icon}>
              {/* <Link to={item.path}> */}
              <span>{item.title}</span>
              {/* </Link> */}
            </Menu.Item>
          )
        } else {
          // console.log('SubMenu', item)
          // 向pre添加<SubMenu>
          pre.push(
            <SubMenu
              key={item.path || item.key}
              icon={item?.icon}
              title={<span>{item.title}</span>}>
              {getMenuNodes(item.children)}
            </SubMenu>
          )
        }
      }

      return pre
    }, [])
  }
  const menu = (
    <Menu onClick={onClick}>
      {/* <Menu.Item key="0">
        <a href="https://www.antgroup.com">1st menu item</a>
      </Menu.Item>
      <Menu.Item key="1">
        <a href="https://www.aliyun.com">2nd menu item</a>
      </Menu.Item> */}
      <Menu.Divider />
      <Menu.Item key="logout">
        <span className="nametest">退出登录</span>
      </Menu.Item>
    </Menu>
  )
  const authDomainsChange = async ({ key }) => {
    // const authDomainKey = getAuthDomainKey()
    const authDomain = key.split('-')
    const { dispatch, env } = this.props
    const domainObj = { code: authDomain[0], title: authDomain[1] }
    Modal.confirm({
      title: '确认切换风险域吗？',
      icon: <ExclamationCircleOutlined />,
      content: '风险域切换后刷新当前页面',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        setCookie(
          // authDomainKey,
          JSON.stringify(domainObj),
          new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 7),
          '/',
          env == 'pro' ? '.ctripcorp.com' : '.qa.nt.ctripcorp.com'
        )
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
            <div className="w60">{childItem.title}</div>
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

        // {
        //   key: '4',
        //   label: <a onClick={() => logOut()}>退出登录</a>,
        // },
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
            <img
              className="w20 h14"
              src="https://images3.c-ctrip.com/creditcard/risk/sidebar-toggle-light.png"
              onClick={toggle}
            />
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
                  {userInfo.userName}{' '}
                  <img
                    className="w39 h39 br50b mr10 ml-2"
                    src={userInfo.userImg}
                    onError={(event) => getDefaultImg(event)}
                  />
                </div>
              </Dropdown>

              <div className="cFFFFFF df aic" onClick={() => logOut()}>
                <a className="cFFFFFF a_right mr5">退出</a>
                <CaretDownFilled className="fs11" />
              </div>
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
                // openKeys={defaultOpenKeys}
                onClick={({ item, key, keyPath }) => {
                  if (key === match.pattern.path) return
                  navigate(key)
                }}>
                {getMenuNodes(sideMenuList)}
              </Menu>
            </ScrollBar>
          </Sider>

          <Content id="content" className="p-6 relative">
            <Outlet></Outlet>
          </Content>
        </Layout>
      </section>
    </>
  )
}
