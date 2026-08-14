import { getEnumAndEP, getInfo, getWebSite } from '@/store/stateSlice/commonSlice'
import {
  ArrowUpOutlined,
  CaretDownFilled,
  ExclamationCircleOutlined,
  ExportOutlined,
  EyeInvisibleOutlined,
  RightCircleTwoTone,
  SettingFilled,
  UsergroupAddOutlined,
} from '@ant-design/icons'
import { ModalForm, ProFormText } from '@ant-design/pro-form'
import {
  Dropdown,
  FloatButton,
  Form,
  Layout,
  Menu,
  message,
  Modal,
  Space,
} from 'antd'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Link,
  matchRoutes,
  Outlet,
  useBlocker,
  useLocation,
  useNavigate,
  useRouteLoaderData,
} from 'react-router-dom'

import LinkButton from '@/components/LinkButton'
import ScrollBar from '@/components/ScrollBar'
import multiplePlatformText from '@/config/multiplePlatformText'
import { getOpenSite } from '@/config/website'
import NoForbidden from '@/pages/forbidden'
import { isStrategyRouter, routeList } from '@/routers'
import { getQConfig } from '@/services/common'
import { domainGenerate, getTenantGenerate } from '@/services/tenant/tenAndUser'
import { modifyPassword } from '@/services/user'
import {
  filterMenuRoutes,
  getAuthDomainKey,
  getEnv,
  getEnvMap,
  isGoogleTrans,
  isTeant,
  platform,
  platformEnum,
} from '@/utils'
import { handleCopyInfo } from '@/utils/expression'
import { getDefaultImg, logOut } from '@/utils/member'
import { consumeSafeNavigation } from '@/utils/navigationGuard'
import * as metric from '@/utils/metric'
import { getFCP, getLCP } from '@/utils/performance'
import { querystring, setCookie } from '@ctrip/nfes-util'
import './index.less'
import { isCanOption } from '@/components/AuthWrapper'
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

  const [notice, setNotice] = useState({})
  const { userInfo, eventPoint } = useSelector(({ common }) => {
    const { userInfo = {}, eventPoint = {} } = common
    return {
      userInfo,
      eventPoint,
    }
  })
  const { roles } = userInfo || {}
  const tenantDomain = useRouteLoaderData('root-layout') || {}
  const { rsk_tenant_id = '' } = tenantDomain
  let uselocation = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const env = getEnv()
  const { fatEnv } = getEnvMap()
  console.log('env---', fatEnv)
  // const match = useMatch(uselocation.pathname)
  //test test
  const [defaultSelectedKeys, setDefaultSelectedKeys] = useState(uselocation.pathname)
  const routes = matchRoutes(routeList, uselocation.pathname) // 返回匹配到的路由数组对象，每一个对象都是一个路由对象
  const lastRoute = routes[routes.length - 1]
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

  //左上角系统title逻辑
  const displaySubTitle = useMemo(() => {
    let tmpTitle = subTitle //默认值
    const pathname = location.pathname
    const engine = querystring('engineType', location.href) || ''

    if (rsk_tenant_id === 'risklabel') {
      tmpTitle = '实时画像标签平台'
      return tmpTitle
    }
    if (title != 'NSE') {
      return tmpTitle
    } //非nse的用默认值即可
    if (pathname == '/') {
      //首页区分下策略平台还是运维平台
      if (engine == 'strategy' || engine == '') {
        tmpTitle = '决策引擎策略平台'
      } else if (engine == 'ops') {
        tmpTitle = '决策引擎运维平台'
      }
      return tmpTitle
    }
    //非首页的检查
    if (isStrategyRouter) {
      tmpTitle = '决策引擎策略平台'
    } else {
      tmpTitle = '决策引擎运维平台'
    }
    return tmpTitle
  }, [])
  document.title = `${lastRoute?.route?.label || ''} ${displaySubTitle}`
  const filetRouteList = filterMenuRoutes(roles, routeList)
  const navOrLink = (sideMenuList) => {
    sideMenuList.forEach((item) => {
      item.label = <span className="font-bold">{item.label}</span>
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
              if (item.key.indexOf('http') > -1) {
                window.open(item.key)
                return
              }
              navigate(item.key)
            }}>
            {labTitle}
          </LinkButton>
        )
      }
      item.children?.forEach((childItem) => {
        childItem.label = <span className="font-bold">{childItem.label}</span>
        const labTitle = childItem.label
        if (childItem.children) {
          childItem.children.forEach((threeItem) => {
            threeItem.label = (
              <LinkButton
                key={threeItem.key}
                href={threeItem.key}
                onClick={() => {
                  if (threeItem.key.indexOf('http') > -1) {
                    window.open(threeItem.key)
                    return
                  }
                  navigate(threeItem.key)
                }}>
                <span className="font-bold">{threeItem.label}</span>
              </LinkButton>
            )
          })
        } else {
          childItem.label = (
            <LinkButton
              key={childItem.key}
              href={childItem.key}
              onClick={() => {
                if (childItem.key.indexOf('http') > -1) {
                  window.open(childItem.key)
                  return
                }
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
    console.log('[layout] dispatch getInfo/getEnumAndEP', {
      hasTenantToken: !!tenantDomain?.rsk_tenant_token,
      tenantId: tenantDomain?.rsk_tenant_id,
      tenantListLen: tenantDomain?.tenantList?.length,
    })
    dispatch(getInfo(tenantDomain?.rsk_tenant_token))
    dispatch(getEnumAndEP())
    // if (!isTeant) {
    dispatch(getWebSite())
    // }
  }, [])

  // 白屏排查：门禁条件变化时打印
  useEffect(() => {
    const canRender =
      !(tenantDomain.tenantList?.length > 0) ||
      (!!userInfo?.account && eventPoint?.code == '0')
    console.log('[layout] content gate', {
      canRender,
      hasTenantList: tenantDomain.tenantList?.length > 0,
      account: userInfo?.account,
      userName: userInfo?.userName,
      rolesLen: userInfo?.roles?.length,
      eventPointCode: eventPoint?.code,
      forbidden,
      path: uselocation.pathname,
    })
  }, [
    userInfo?.account,
    userInfo?.userName,
    userInfo?.roles?.length,
    eventPoint?.code,
    tenantDomain?.tenantList?.length,
    forbidden,
    uselocation.pathname,
  ])

  useEffect(() => {
    try {
      // 保存原始方法
      const originalRemoveChild = Node.prototype.removeChild
      const originalInsertBefore = Node.prototype.insertBefore
      const rewriteNode = () => {
        // 重写 removeChild 方法
        Node.prototype.removeChild = function (child) {
          try {
            if (child.parentNode === this) {
              return originalRemoveChild.call(this, child)
            }
            return child
          } catch (e) {
            console.warn('removeChild error caught (likely due to Google Translate):', e)
            return child
          }
        }

        // 重写 insertBefore 方法
        Node.prototype.insertBefore = function (newNode, referenceNode) {
          try {
            if (!referenceNode || referenceNode.parentNode === this) {
              return originalInsertBefore.call(this, newNode, referenceNode)
            }
            return this.appendChild(newNode)
          } catch (e) {
            console.warn('insertBefore error caught (likely due to Google Translate):', e)
            return this.appendChild(newNode)
          }
        }
      }

      // 1. 创建观察器实例
      const observer = new MutationObserver((mutations) => {
        const isTransGoogle = isGoogleTrans()
        if (isTransGoogle) {
          rewriteNode()
        } else {
          Node.prototype.removeChild = originalRemoveChild
          Node.prototype.insertBefore = originalInsertBefore
        }
      })
      // 2. 配置观察选项
      const config = {
        childList: true, // 监听子节点变化
        subtree: true, // 监听所有后代节点
      }

      const targetNode = document.getElementById('current_tenant')
      if (targetNode) {
        observer.observe(targetNode, config)
      }
    } catch (err) {
      console.error(err)
    }
  }, [])

  const handleStorageChange = (event) => {
    if (event.key == 'domainId') {
      // ctrlDownRef.current = false
    }
  }
  useEffect(() => {
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('vite:preloadError', (event) => {
      console.warn('vite:preloadError', event)
    })
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  useEffect(() => {
    const pageName = window.location.pathname
    let timeOut = null
    getFCP((value) => {
      if (value < 5000) {
        //发现有很大的值比如：6676768787， 很大的一看就不正常，就不发送了
        metric.add({ type: 'FCP', pageName: pageName }, value)
      }
    })
    timeOut = getLCP((value) => {
      metric.add({ type: 'LCP', pageName: pageName }, value)
    })
    return () => {
      clearTimeout(timeOut)
    }
  }, [])

  useEffect(() => {
    setDefaultSelectedKeys(uselocation.pathname)
  }, [location.href])

  const shouldIntercept = useMemo(() => {
    const type = querystring('type', location.href) || ''
    const isDetailPage = /detailsView|details/i.test(uselocation.pathname)
    return ['edit', 'copy', 'add'].includes(type) && isDetailPage
  }, [uselocation.pathname, uselocation.search])

  const confirmOpenRef = useRef(false)
  const blocker = useBlocker(shouldIntercept)
  useEffect(() => {
    if (blocker.state !== 'blocked' || confirmOpenRef.current) {
      return
    }

    // 保存成功等场景触发的安全导航，直接放行不拦截
    if (consumeSafeNavigation()) {
      blocker.proceed()
      return
    }

    confirmOpenRef.current = true
    Modal.confirm({
      title: '是否确认退出?',
      okText: '确认退出',
      cancelText: '返回修改',
      onOk: () => {
        confirmOpenRef.current = false
        blocker.proceed()
      },
      onCancel: () => {
        confirmOpenRef.current = false
        blocker.reset()
      },
    })
  }, [blocker.state])

  useEffect(() => {
    if (!shouldIntercept) {
      return
    }

    const beforeUnload = (e) => {
      const confirmationMessage = '当前有未保存的信息，是否确认退出?'
      e.preventDefault()
      ;(e || window.event).returnValue = confirmationMessage
      return confirmationMessage
    }

    window.addEventListener('beforeunload', beforeUnload)
    return () => {
      window.removeEventListener('beforeunload', beforeUnload)
    }
  }, [shouldIntercept])
  function trimUrl(url) {
    // 使用 URL 对象解析传入的 URL 字符串
    const parsedUrl = new URL(url)
    // 构造新的 URL 字符串，仅保留协议、主机名和端口
    return `${parsedUrl.protocol}//${parsedUrl.host}`
  }
  useEffect(() => {
    const getconfig = async () => {
      const { code, data } = await getQConfig('notice')
      if (code == '0' && Object.keys(data).length > 0) {
        setNotice(data)
      }
    }
    getconfig()
  }, [])
  const handleChange = (value) => {
    const url = getOpenSite(value, env)
    const nseurl = getOpenSite('nse', env)
    switch (value) {
      case 'nse-strategy':
        window.open(`${nseurl}?engineType=strategy`)
        break
      case 'nse-system':
        window.open(`${nseurl}?engineType=ops`)
        break
      case 'tenant':
      case 'optimize':
      case 'infosec':
        window.open(url)
        break
    }
    // const url = getOpenSite(value, env)
    // window.open(url)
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

        close()
      },
    })
  }
  const renderRiskDomain = () => {
    let riskDomain = []
    userInfo?.authDomainTree?.forEach((item) => {
      const children = item.children.map((childItem) => {
        return {
          key: `${childItem?.code}-${childItem?.title}`,
          label: <div style={{ wordBreak: 'keep-all' }}>{childItem.title}</div>,
          // type: 'group',
        }
      })
      riskDomain.push({
        key: item.code,
        children,
        label: item.title,
        type: 'group',
      })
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

  const renderPlatformMenu = () => {
    let arr = [
      {
        key: 'nse-strategy',
        label: (
          <div className={`platform-card ${isStrategyRouter && 'platform-card-pickon'}`}>
            <div className="platform-card-content">
              <div className="platform-card-title">
                {rsk_tenant_id === 'risklabel' ? '实时画像标签平台' : '决策引擎策略平台'}{' '}
              </div>
              <div className="platform-card-desc">新一代智能决策系统</div>
            </div>
            <div className="platform-card-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8Z" />
              </svg>
            </div>
          </div>
        ),
      },
      rsk_tenant_id == 'finance' && {
        key: 'infosec',
        label: (
          <div className="platform-card">
            <div className="platform-card-content">
              <div className="platform-card-title">反欺诈平台(旧引擎)</div>
              <div className="platform-card-desc">智能风控与反欺诈检测</div>
            </div>
            <div className="platform-card-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M12,7C13.4,7 14.8,8.6 14.8,10V11.5C15.4,11.9 16,12.4 16,13V16C16,17.1 15.1,18 14,18H10C8.9,18 8,17.1 8,16V13C8,12.4 8.4,11.9 9,11.5V10C9,8.6 10.6,7 12,7M12,8.2C11.2,8.2 10.2,9.2 10.2,10V11.5H13.8V10C13.8,9.2 12.8,8.2 12,8.2Z" />
              </svg>
            </div>
          </div>
        ),
      },
      {
        key: 'nse-system',
        label: (
          <div className={`platform-card ${isStrategyRouter == false && 'platform-card-pickon'}`}>
            <div className="platform-card-content">
              <div className="platform-card-title">决策引擎运维平台</div>
              <div className="platform-card-desc">提供引擎中系统运维相关功能</div>
            </div>
            <div className="platform-card-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8Z" />
              </svg>
            </div>
          </div>
        ),
      },
    ]
    if (rsk_tenant_id == 'finance') {
      arr.push(
        ...[
          {
            key: 'tenant',
            label: (
              <div className="platform-card">
                <div className="platform-card-content">
                  <div className="platform-card-title">决策引擎管理平台</div>
                  <div className="platform-card-desc">决策引擎租户管理</div>
                </div>
                <div className="platform-card-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.22,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.22,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.68 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z" />
                  </svg>
                </div>
              </div>
            ),
          },
          {
            key: 'optimize',
            label: (
              <div className="platform-card">
                <div className="platform-card-content">
                  <div className="platform-card-title">策略主动优化平台</div>
                  <div className="platform-card-desc">策略主动优化</div>
                </div>
                <div className="platform-card-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16,6L18.29,8.29L13.41,13.17L9.41,9.17L2,16.59L3.41,18L9.41,12L13.41,16L19.71,9.71L22,12V6H16Z" />
                  </svg>
                </div>
              </div>
            ),
          },
        ]
      )
    }
    return arr
  }
  const renderContent = () => {
    if (forbidden) return <NoForbidden />
    if (tenantDomain.tenantList?.length > 0) {
      //有租户，还要等用户信息，CP点数据都返回后再显示， code=='0'说明eventpoint接口已返回了
      if (userInfo.account && eventPoint?.code == '0') {
        return <Outlet key={location.pathname + location.search} />
      }
      console.warn('[layout] renderContent blank', {
        account: userInfo?.account,
        eventPointCode: eventPoint?.code,
        reason: !userInfo?.account
          ? 'missing userInfo.account'
          : eventPoint?.code != '0'
            ? 'eventPoint.code != 0'
            : 'unknown',
      })
    } else {
      //没有租户，可直接显示
      return <Outlet key={location.pathname + location.search} />
    }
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
                destroyOnHidden: true,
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
          <div className="pl-[20px] pr-[20px] flex h-full items-center  ml-[-4px]">
            {/* risklabel租户展示实时画像标签平台 */}
            {/* {rsk_tenant_id === 'risklabel' ?
            <div className="c-#FFFFFF  mr-[10px] text-[16px] mr-[20px] pt0 font-bold">{displaySubTitle}</div>
            :
            <div className="c-#FFFFFF  mr-[10px] fs14 mr-[20px] pt3">{displaySubTitle}</div>
          } */}
            <Dropdown
              menu={{
                items: renderPlatformMenu(),
                onClick: ({ key }) => handleChange(key),
              }}
              trigger={['hover', 'click']}
              placement="bottomLeft"
              overlayClassName="platform-switch-dropdown">
              <div
                className="platform-title-trigger"
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                {rsk_tenant_id === 'risklabel' ? (
                  <></>
                ) : (
                  <div
                    className="c-#FFFFFF mr-[10px] text-20px  font-bold"
                    style={{ fontStyle: 'italic' }}>
                    {title}
                  </div>
                )}

                <div className="c-#FFFFFF  text-14px  mr-[5px] pt-[2px]">{displaySubTitle}</div>
                <CaretDownFilled className="ml-[5px] text-13px" />
              </div>
            </Dropdown>

            <img
              className="w-[20px] h-[14px]"
              src={'/img/sidebar-toggle-light.png'}
              onClick={toggle}
            />
            <div className="flex w-[48px] h-[30px] bg-[#f36a5a] items-center justify-center c-#FFF ml-[20px]">
              {env.toUpperCase()}
            </div>

            <div className="pl-[20px]">{notice.showTitle == true && notice.title}</div>

            <div className="absolute flex right-[50px] items-center justify-center">
              {platformEnum.TENANT == platform ? null : (
                <>
                  {tenantDomain && tenantDomain['rsk_tenant_id'] ? (
                    <>
                      <Dropdown
                        // overlay={renderRiskDomain()}
                        menu={{ items: renderTenand(), onClick: authTenantChange }}
                        placement="bottomRight">
                        <div className="c-#FFFFFF  mr-[20px] font-bold">
                          <RightCircleTwoTone className=" text-[16px]" />
                          <span className="ml-[5px]" id="current_tenant">
                            当前租户：
                          </span>
                          <span className="font-bold">{tenantDomain['rsk_tenant_name']}</span>
                          <CaretDownFilled className=" text-[11px]" />
                        </div>
                      </Dropdown>
                    </>
                  ) : (
                    <div className="c-#FFFFFF  mr-[20px] font-bold">
                      <RightCircleTwoTone className="text-[16px]" />
                      <span className="ml-[5px]">切换租户：</span>
                      <span className="font-bold">没有租户</span>
                      <CaretDownFilled className="text-[11px]" />
                    </div>
                  )}
                  {tenantDomain && tenantDomain['rsk_domain_id'] ? (
                    <>
                      <Dropdown
                        // overlay={renderRiskDomain()}
                        menu={{
                          items: renderRiskDomain(),
                          onClick: authDomainsChange,
                          style: {
                            maxHeight: 'calc(100vh - 150px)',
                            overflowY: 'auto',
                          },
                        }}
                        placement="bottomRight">
                        <div className="c-#FFFFFF  mr-[20px] font-bold">
                          <RightCircleTwoTone className="text-[16px]" />
                          <span className="ml-[5px]">当前风险域：</span>
                          <span className="font-bold">{`${tenantDomain['rsk_domain_name']}`}</span>
                          <CaretDownFilled className="text-[11px]" />
                        </div>
                      </Dropdown>
                    </>
                  ) : (
                    <div className="c-#FFFFFF  mr-[20px] font-bold">
                      <RightCircleTwoTone className="text-[16px]" />
                      <span className="ml-[5px]">当前风险域：</span>
                      <span className="font-bold">没有风险域权限</span>
                      <CaretDownFilled className="text-[11px]" />
                    </div>
                  )}
                </>
              )}
              {/* 管理平台只有退出登陆 */}
              <Dropdown
                menu={{ items: platformEnum.TENANT == platform ? [dropMenuItem[1]] : dropMenuItem }}
                placement="bottomRight">
                <div className="text-14px  c-#FFFFFF  mr-[10px] flex items-center">
                  {userInfo?.userName}
                  <img
                    className="w-[39px] h-[39px]  rounded-[50%]   mr-[10px] ml-[10px]"
                    src={userInfo?.userImg}
                    onError={(event) => getDefaultImg(event)}
                  />
                </div>
              </Dropdown>

              {!isTeant && (
                <Space>
                  <a
                    key="edit"
                    href={`https://c.ctrip.cn/s/e/TPHL00078`}
                    target="_blank"
                    style={{ cursor: 'pointer' }}
                    title="一键报障"
                    rel="noreferrer">
                    <svg
                      width="24px"
                      height="24px"
                      id="图层_1"
                      x="0px"
                      y="0px"
                      viewBox="0 0 30 30"
                      xmlSpace="preserve"
                      className="jss48">
                      <g>
                        <path
                          d="M0.5,20.825l29,3v-17L2.843,3.149C1.604,2.978,0.5,3.94,0.5,5.191V20.825z"
                          // style="fill: rgb(213, 224, 238);"
                          style={{ fill: 'rgb(213, 224, 238)' }}></path>
                        <path
                          d="M0.5,9.761v14.874c0,0.637,0.551,1.133,1.184,1.068l20.892-2.161 c0.225-0.023,0.451,0.025,0.647,0.138l5.389,3.111c0.395,0.228,0.888-0.057,0.888-0.513v-3.453v-6V6.057 c0-0.651-0.575-1.152-1.22-1.063L1.427,8.697C0.896,8.771,0.5,9.225,0.5,9.761z"
                          // style="fill: rgb(40, 123, 247);"
                          style={{ fill: 'rgb(40, 123, 247)' }}></path>
                        <g>
                          <path
                            d="M5.224,13.384v4.591H4.021v-4.591H2.649v-1.02h3.947v1.02H5.224z"
                            style={{ fill: 'rgb(255, 255, 255)' }}></path>
                          <path
                            d="M7.7,15.181c0.11-0.365,0.268-0.639,0.473-0.819c0.206-0.182,0.46-0.272,0.765-0.272 c0.069,0,0.183,0.013,0.341,0.038c0.031,0.006,0.054,0.01,0.069,0.012l-0.165,1.173c-0.082-0.033-0.164-0.059-0.247-0.075 s-0.17-0.024-0.263-0.024c-0.332,0-0.571,0.085-0.716,0.255c-0.146,0.17-0.218,0.454-0.218,0.853v1.655H6.646v-3.759h1.077 L7.7,15.181z"
                            style={{ fill: 'rgb(255, 255, 255)' }}></path>
                          <path
                            d="M9.788,12.671c0-0.174,0.062-0.323,0.188-0.448c0.125-0.125,0.274-0.188,0.448-0.188 c0.176,0,0.328,0.062,0.454,0.186s0.189,0.274,0.189,0.45c0,0.177-0.063,0.327-0.189,0.452s-0.278,0.188-0.454,0.188 c-0.174,0-0.323-0.064-0.448-0.192C9.851,12.992,9.788,12.843,9.788,12.671z M9.884,17.975v-3.759h1.088v3.759H9.884z"
                            style={{ fill: 'rgb(255, 255, 255)' }}></path>
                          <path
                            d="M12.08,19.684v-5.468h1.046v0.62c0.143-0.25,0.319-0.438,0.527-0.562 c0.208-0.123,0.451-0.186,0.727-0.186c0.534,0,0.952,0.177,1.253,0.531c0.302,0.354,0.452,0.847,0.452,1.48 c0,0.61-0.151,1.101-0.456,1.47c-0.304,0.369-0.704,0.554-1.199,0.554c-0.299,0-0.553-0.056-0.761-0.167 c-0.208-0.11-0.387-0.285-0.535-0.522c0.013,0.095,0.022,0.197,0.029,0.309c0.006,0.11,0.01,0.237,0.01,0.381v1.56H12.08z  M13.076,16.089c0,0.34,0.084,0.604,0.251,0.794c0.167,0.188,0.4,0.283,0.7,0.283c0.299,0,0.532-0.095,0.699-0.283 c0.167-0.189,0.251-0.454,0.251-0.794c0-0.339-0.085-0.607-0.255-0.803s-0.404-0.293-0.703-0.293 c-0.289,0-0.518,0.099-0.688,0.295C13.161,15.485,13.076,15.752,13.076,16.089z"
                            style={{ fill: 'rgb(255, 255, 255)' }}></path>
                          <path
                            d="M17.012,17.975v-5.61h1.379c0.736,0,1.279,0.141,1.631,0.422s0.527,0.715,0.527,1.303 c0,0.544-0.178,0.971-0.531,1.28c-0.354,0.309-0.844,0.463-1.47,0.463h-0.329v2.143H17.012z M18.219,14.898h0.172 c0.327,0,0.565-0.067,0.713-0.203c0.148-0.136,0.223-0.353,0.223-0.651c0-0.276-0.074-0.478-0.223-0.604 c-0.147-0.127-0.386-0.189-0.713-0.189h-0.172V14.898z"
                            style={{ fill: 'rgb(255, 255, 255)' }}></path>
                          <path
                            d="M24.768,17.975H23.71l0.016-0.54c-0.148,0.237-0.327,0.412-0.535,0.522 c-0.208,0.111-0.462,0.167-0.761,0.167c-0.498,0-0.899-0.186-1.205-0.556c-0.305-0.37-0.458-0.859-0.458-1.468 c0-0.634,0.15-1.127,0.45-1.48c0.301-0.354,0.718-0.531,1.252-0.531c0.278,0,0.522,0.062,0.733,0.188 c0.211,0.126,0.388,0.312,0.53,0.56v-0.62h1.035V17.975z M23.772,16.089c0-0.337-0.085-0.604-0.255-0.801 c-0.17-0.196-0.399-0.295-0.688-0.295c-0.296,0-0.529,0.098-0.699,0.293s-0.255,0.464-0.255,0.803c0,0.34,0.084,0.604,0.251,0.794 c0.168,0.188,0.399,0.283,0.696,0.283c0.301,0,0.535-0.095,0.701-0.283C23.689,16.693,23.772,16.429,23.772,16.089z"
                            style={{ fill: 'rgb(255, 255, 255)' }}></path>
                          <path
                            d="M25.837,17.975v-5.939h1.088v5.939H25.837z"
                            style={{ fill: 'rgb(255, 255, 255)' }}></path>
                        </g>
                      </g>
                    </svg>
                  </a>
                  <LinkButton
                    key="permission"
                    href={`nse/${rsk_tenant_id}`}
                    onClick={() => {
                      const hostName = window.location.host
                      handleCopyInfo(hostName + '/nse/' + rsk_tenant_id, 'permission')
                      //const site=getOpenSite('permission',env)
                      //  window.open(`${site}nse/${rsk_tenant_id}`)
                    }}
                    style={{ cursor: 'pointer' }}>
                    <UsergroupAddOutlined title="权限申请" style={{ fontSize: '25px' }} />
                  </LinkButton>
                </Space>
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
          <Content id="content" className="p-[30px] relative">
            {renderContent()}
          </Content>
        </Layout>
        <FloatButton.BackTop
          visibilityHeight={400}
          target={() => document.getElementById('content')}
          style={{
            bottom: '20px',
            right: '20px',
          }}>
          <div style={style}>
            <ArrowUpOutlined />
          </div>
        </FloatButton.BackTop>
        {/* 不在需要了，采用脚本引入的 */}
        {/* <AuthWrapper auth={['B00000352']}>
          <AIHelper />
        </AuthWrapper> */}
      </section>
      <Modal title="升级通知" open={notice.showModel} footer={null} closable={false}>
        <div>
          <span>{notice.modelTitle}</span>
          <a href="https://c.ctrip.cn/s/e/TPHL00078" target="_blank" rel="noreferrer">
            点击打开
          </a>
          <div>紧急情况，联系郑佰云</div>
        </div>
      </Modal>
    </>
  )
}
