import React, { useEffect, useState } from 'react'
import {
    Layout,
    Drawer,
    Menu,
    Button,
    Dropdown,
    Avatar,
    Modal,
    Select,
    BackTop,
} from 'antd'
import {
    MenuOutlined,
    CaretDownFilled,
    ExclamationCircleOutlined,
    ExportOutlined,
    SettingFilled,
    ArrowUpOutlined,
    UsergroupAddOutlined
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import {
    Link,
    matchRoutes,
    Outlet,
    useLocation,
    useNavigate,
    useRouteLoaderData
} from 'react-router-dom'
import { getEnumAndEP, getInfo, getWebSite } from '@/store/stateSlice/commonSlice'
import { routeList } from '@/routers'
import {
    filterMenuRoutes,
    getAuthDomainKey,
    getEnv,
    getEnvMap,
    isTeant,
    platform,
    platformEnum
} from '@/utils'
import { getDefaultImg, logOut } from '@/utils/member'
import { getTenantGenerate, domainGenerate } from '@/services/tenant/tenAndUser'
import { setCookie } from '@ctrip/nfes-util'
import { getQConfig } from '@/services/common'
import { handleCopyInfo } from '@/utils/expression'
import multiplePlatformText from '@/config/multiplePlatformText'
import { getDeviceInfo } from '@/utils/hooks/useMediaQuery'
import { logStyleStatus } from '@/utils/styleCheck'
import './MobileLayout.less'

const { Header, Content } = Layout
const { title, subTitle } = multiplePlatformText[platform]

const MobileLayout = () => {
    const [drawerVisible, setDrawerVisible] = useState(false)
    const [notice, setNotice] = useState({})
    const [debugModalVisible, setDebugModalVisible] = useState(false)
    const [nseClickCount, setNseClickCount] = useState(0)
    const [nseClickTimer, setNseClickTimer] = useState(null)
    const [hoverStates, setHoverStates] = useState({
        tenantButton: false,
        domainButton: false,
        permissionButton: false,
        reportButton: false
    })
    const { userInfo, eventPoint } = useSelector(({ common }) => {
        const { userInfo = {}, eventPoint = {} } = common
        return {
            userInfo,
            eventPoint
        }
    })
    const { roles } = userInfo || {}
    const tenantDomain = useRouteLoaderData('root-layout') || {}
    const { rsk_tenant_id = '' } = tenantDomain
    const location = useLocation()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const env = getEnv()
    const { fatEnv } = getEnvMap()

    const routes = matchRoutes(routeList, location.pathname)
    const lastRoute = routes[routes.length - 1]
    document.title = `${lastRoute?.route?.label || ''} ${subTitle}`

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

    const filteredRouteList = filterMenuRoutes(roles, routeList)
    const sideMenuList = filteredRouteList[0]?.children

    useEffect(() => {
        dispatch(getInfo(tenantDomain?.rsk_tenant_token))
        dispatch(getEnumAndEP())
        dispatch(getWebSite())
    }, [])

    useEffect(() => {
        const getconfig = async () => {
            const { code, data } = await getQConfig('notice')
            if (code == '0' && Object.keys(data).length > 0) {
                setNotice(data)
            }
        }
        getconfig()
    }, [])

    // 组件卸载时清理定时器
    useEffect(() => {
        return () => {
            if (nseClickTimer) {
                clearTimeout(nseClickTimer)
            }
        }
    }, [nseClickTimer])

    // 处理NSE图标点击
    const handleNseClick = () => {
        // 清除之前的定时器
        if (nseClickTimer) {
            clearTimeout(nseClickTimer)
        }

        const newCount = nseClickCount + 1
        setNseClickCount(newCount)

        if (newCount >= 5) {
            setDebugModalVisible(true)
            setNseClickCount(0) // 重置计数
            setNseClickTimer(null) // 清除定时器引用
        } else {
            // 3秒后重置计数
            const timer = setTimeout(() => {
                setNseClickCount(0)
                setNseClickTimer(null)
            }, 3000)
            setNseClickTimer(timer)
        }
    }

    // 获取调试信息
    const getDebugInfo = () => {
        const deviceInfo = getDeviceInfo()
        const currentTime = new Date().toLocaleString('zh-CN')
        const url = window.location.href
        const userAgent = navigator.userAgent
        const styleStatus = logStyleStatus() // 添加样式状态检查

        return {
            // 设备信息
            device: {
                isMobile: deviceInfo.isMobile,
                deviceType: deviceInfo.deviceType,
                screenWidth: deviceInfo.screenWidth,
                screenHeight: deviceInfo.screenHeight,
                platform: deviceInfo.platform,
                language: deviceInfo.language
            },
            // 环境信息
            environment: {
                env: env,
                fatEnv: fatEnv,
                platform: platform,
                currentTime: currentTime,
                url: url,
                userAgent: userAgent
            },
            // 用户信息
            user: {
                userName: userInfo?.userName,
                roles: roles,
                tenantId: rsk_tenant_id,
                tenantName: tenantDomain?.rsk_tenant_name,
                domainId: tenantDomain?.rsk_domain_id,
                domainName: tenantDomain?.rsk_domain_name
            },
            // 应用信息
            app: {
                title: title,
                subTitle: subTitle,
                currentPath: location.pathname,
                currentRoute: lastRoute?.route?.label || ''
            },
            // 样式状态
            styles: {
                antdLoaded: styleStatus.antd.loaded,
                customLoaded: styleStatus.custom.loaded,
                mobileLoaded: styleStatus.mobile.loaded,
                lessLoaded: styleStatus.less.loaded,
                overallLoaded: styleStatus.overall,
                antdDetails: styleStatus.antd,
                customDetails: styleStatus.custom,
                mobileDetails: styleStatus.mobile,
                lessDetails: styleStatus.less
            }
        }
    }

    const authDomainsChange = ({ key }) => {
        const authDomainKey = getAuthDomainKey()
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
                await domainGenerate({ domainId: authDomain[0] })
                location.reload()
                close()
            }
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
                await getTenantGenerate({ tenantId: key })
                const newOriginUrl = `${window.location.protocol}//${window.location.host}`
                window.location.href = newOriginUrl
                close()
            }
        })
    }

    const renderRiskDomain = () => {
        let riskDomain = []
        userInfo?.authDomainTree?.forEach((item) => {
            const children = item.children.map((childItem) => {
                return {
                    key: `${childItem?.code}-${childItem?.title}`,
                    label: <div className="domain-dropdown-label">{childItem.title}</div>
                }
            })
            riskDomain.push({
                key: item.code,
                children,
                label: item.title,
                type: 'group'
            })
        })
        return riskDomain
    }

    const renderTenand = () => {
        return tenantDomain.tenantList?.map((item) => ({
            key: item.tenantId,
            label: item.tenantName
        }))
    }

    const navOrLink = (menuList) => {
        if (!menuList) return []

        return menuList.map((item) => {
            const newItem = { ...item }
            newItem.label = <span className="menu-label">{item.label}</span>

            if (
                item.key.indexOf('event-query') > -1 ||
                item.key.indexOf('app-list') > -1 ||
                !item.children
            ) {
                newItem.label = (
                    <div
                        onClick={() => {
                            navigate(item.key)
                            setDrawerVisible(false)
                        }}
                        className="menu-clickable-item"
                    >
                        {item.label}
                    </div>
                )
            }

            if (item.children) {
                newItem.children = item.children.map((childItem) => {
                    const newChildItem = {
                        ...childItem,
                        label: (
                            <div
                                onClick={() => {
                                    navigate(childItem.key)
                                    setDrawerVisible(false)
                                }}
                                className="menu-clickable-item menu-clickable-item-child"
                            >
                                {childItem.label}
                            </div>
                        )
                    }

                    if (childItem.children) {
                        newChildItem.children = childItem.children.map((thirdItem) => ({
                            ...thirdItem,
                            label: (
                                <div
                                    onClick={() => {
                                        navigate(thirdItem.key)
                                        setDrawerVisible(false)
                                    }}
                                    className="menu-clickable-item menu-clickable-item-child"
                                >
                                    {thirdItem.label}
                                </div>
                            )
                        }))
                    }

                    return newChildItem
                })
            }

            return newItem
        })
    }

    const menuItems = navOrLink(sideMenuList)

    const userMenuItems = [
        {
            key: '1',
            icon: <SettingFilled />,
            label: <Link to="/user/profile">个人资料</Link>
        },
        {
            key: '4',
            icon: <ExportOutlined />,
            label: <div onClick={() => logOut()}>退出登录</div>
        }
    ]

    // 渲染内容（等待公共数据加载完成后再渲染业务页面）
    const renderContent = () => {
        if (tenantDomain.tenantList?.length > 0) {
            if (userInfo.account && eventPoint?.code == '0') {
                return <Outlet key={location.pathname + location.search} />
            }
            return null
        }
        return <Outlet key={location.pathname + location.search} />
    }

    // 渲染调试信息
    const renderDebugInfo = () => {
        const debugInfo = getDebugInfo()

        return (
            <div className="debug-info-container">
                <div className="debug-section">
                    <h4>设备信息</h4>
                    <div className="debug-item">
                        <span className="debug-label">设备类型:</span>
                        <span className="debug-value">{debugInfo.device.deviceType}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">屏幕尺寸:</span>
                        <span className="debug-value">{debugInfo.device.screenWidth} x {debugInfo.device.screenHeight}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">平台:</span>
                        <span className="debug-value">{debugInfo.device.platform}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">语言:</span>
                        <span className="debug-value">{debugInfo.device.language}</span>
                    </div>
                </div>

                <div className="debug-section">
                    <h4>环境信息</h4>
                    <div className="debug-item">
                        <span className="debug-label">环境:</span>
                        <span className="debug-value">{debugInfo.environment.env}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">FAT环境:</span>
                        <span className="debug-value">{debugInfo.environment.fatEnv}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">平台:</span>
                        <span className="debug-value">{debugInfo.environment.platform}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">当前时间:</span>
                        <span className="debug-value">{debugInfo.environment.currentTime}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">当前URL:</span>
                        <span className="debug-value">{debugInfo.environment.url}</span>
                    </div>
                </div>

                <div className="debug-section">
                    <h4>用户信息</h4>
                    <div className="debug-item">
                        <span className="debug-label">用户名:</span>
                        <span className="debug-value">{debugInfo.user.userName}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">租户ID:</span>
                        <span className="debug-value">{debugInfo.user.tenantId}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">租户名称:</span>
                        <span className="debug-value">{debugInfo.user.tenantName}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">风险域ID:</span>
                        <span className="debug-value">{debugInfo.user.domainId}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">风险域名称:</span>
                        <span className="debug-value">{debugInfo.user.domainName}</span>
                    </div>
                </div>

                <div className="debug-section">
                    <h4>应用信息</h4>
                    <div className="debug-item">
                        <span className="debug-label">应用名称:</span>
                        <span className="debug-value">{debugInfo.app.title}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">应用副标题:</span>
                        <span className="debug-value">{debugInfo.app.subTitle}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">当前路径:</span>
                        <span className="debug-value">{debugInfo.app.currentPath}</span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">当前页面:</span>
                        <span className="debug-value">{debugInfo.app.currentRoute}</span>
                    </div>
                </div>

                <div className="debug-section">
                    <h4>样式状态</h4>
                    <div className="debug-item">
                        <span className="debug-label">总体状态:</span>
                        <span className="debug-value" style={{ color: debugInfo.styles.overallLoaded ? '#52c41a' : '#f5222d' }}>
                            {debugInfo.styles.overallLoaded ? '✅ 样式正常' : '❌ 存在问题'}
                        </span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">Antd样式:</span>
                        <span className="debug-value" style={{ color: debugInfo.styles.antdLoaded ? '#52c41a' : '#f5222d' }}>
                            {debugInfo.styles.antdLoaded ? '✅ 已加载' : '❌ 未加载'}
                        </span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">自定义样式:</span>
                        <span className="debug-value" style={{ color: debugInfo.styles.customLoaded ? '#52c41a' : '#f5222d' }}>
                            {debugInfo.styles.customLoaded ? '✅ 已加载' : '❌ 未加载'}
                        </span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">移动端样式:</span>
                        <span className="debug-value" style={{ color: debugInfo.styles.mobileLoaded ? '#52c41a' : '#f5222d' }}>
                            {debugInfo.styles.mobileLoaded ? '✅ 已加载' : '❌ 未加载'}
                        </span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">Less编译:</span>
                        <span className="debug-value" style={{ color: debugInfo.styles.lessLoaded ? '#52c41a' : '#f5222d' }}>
                            {debugInfo.styles.lessLoaded ? '✅ 已编译' : '❌ 未编译'}
                        </span>
                    </div>
                    <div className="debug-item">
                        <span className="debug-label">自定义详情:</span>
                        <span className="debug-value">{debugInfo.styles.customDetails.reason}</span>
                    </div>
                </div>

                <div className="debug-section">
                    <h4>User Agent</h4>
                    <div className="debug-item full-width">
                        <span className="debug-value user-agent">{debugInfo.environment.userAgent}</span>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <Layout className="mobile-layout">
            {/* 测试less样式是否正常工作 */}
            <Header className="mobile-header">
                <div className="mobile-header-content">
                    <div className="mobile-header-left">
                        <Button
                            type="text"
                            icon={<MenuOutlined />}
                            onClick={() => setDrawerVisible(prevVisible => !prevVisible)}
                            className="menu-trigger"
                        />
                        <div
                            className="mobile-title"
                            onClick={handleNseClick}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="title-main">{title}</div>
                            <div className="title-sub">{subTitle}</div>
                        </div>
                        <div className="env-badge">{env.toUpperCase()}</div>

                    </div>

                    <div className="mobile-header-right">

                        {/* 通知信息 */}
                        {notice.showTitle && (
                            <div className="mobile-notice">{notice.title}</div>
                        )}

                        {/* 用户信息 */}
                        <Dropdown
                            menu={{
                                items: platformEnum.TENANT == platform ? [userMenuItems[1]] : userMenuItems
                            }}
                            placement="bottomRight"
                        >
                            <div className="user-info">
                                <span className="user-name">{userInfo?.userName}</span>
                                <Avatar
                                    size="small"
                                    src={userInfo?.userImg}
                                    onError={(event) => getDefaultImg(event)}
                                />
                            </div>
                        </Dropdown>
                    </div>
                </div>
            </Header>

            <Drawer
                // title="菜单"
                placement="left"
                onClose={() => setDrawerVisible(false)}
                open={drawerVisible}
                width={280}
                className="mobile-drawer"
            >
                <div className="drawer-container">
                    <div className="drawer-menu-container">
                        <Menu
                            mode="inline"
                            selectedKeys={[location.pathname]}
                            defaultOpenKeys={pathArr}
                            items={menuItems}
                            className="mobile-menu"
                        />
                    </div>
                    <div className="drawer-footer">
                        {platformEnum.TENANT !== platform && (
                            <div className="footer-content">
                                {/* 租户切换 */}
                                {tenantDomain && tenantDomain['rsk_tenant_id'] ? (
                                    <div className="domain-item">
                                        <div className="domain-label">租户:</div>
                                        <Dropdown
                                            menu={{ items: renderTenand(), onClick: authTenantChange }}
                                            placement="topLeft"
                                            getPopupContainer={(triggerNode) => triggerNode.parentNode}
                                            overlayStyle={{ maxHeight: '60vh', overflow: 'auto' }}
                                        >
                                            <Button
                                                size="small"
                                                onMouseEnter={() => setHoverStates(prev => ({ ...prev, tenantButton: true }))}
                                                onMouseLeave={() => setHoverStates(prev => ({ ...prev, tenantButton: false }))}
                                                className="domain-dropdown-button"
                                            >
                                                <span className="button-text">
                                                    {tenantDomain['rsk_tenant_name']}
                                                </span>
                                                <CaretDownFilled className={`button-icon ${hoverStates.tenantButton ? 'hover' : ''}`} />
                                            </Button>
                                        </Dropdown>
                                    </div>
                                ) : (
                                    <div className="domain-item">
                                        <div className="domain-label">租户:</div>
                                        <div className="domain-value">没有租户</div>
                                    </div>
                                )}

                                {/* 风险域切换 */}
                                {tenantDomain && tenantDomain['rsk_domain_id'] ? (
                                    <div className="domain-item">
                                        <div className="domain-label">风险域:</div>
                                        <Dropdown
                                            menu={{ items: renderRiskDomain(), onClick: authDomainsChange }}
                                            placement="topLeft"
                                            getPopupContainer={(triggerNode) => triggerNode.parentNode}
                                            overlayStyle={{ maxHeight: '60vh', overflow: 'auto' }}
                                        >
                                            <Button
                                                size="small"
                                                onMouseEnter={() => setHoverStates(prev => ({ ...prev, domainButton: true }))}
                                                onMouseLeave={() => setHoverStates(prev => ({ ...prev, domainButton: false }))}
                                                className="domain-dropdown-button"
                                            >
                                                <span className="button-text">
                                                    {tenantDomain['rsk_domain_name']}
                                                </span>
                                                <CaretDownFilled className={`button-icon ${hoverStates.domainButton ? 'hover' : ''}`} />
                                            </Button>
                                        </Dropdown>
                                    </div>
                                ) : (
                                    <div className="domain-item">
                                        <div className="domain-label">风险域:</div>
                                        <div className="domain-value">没有风险域权限</div>
                                    </div>
                                )}
                            </div>
                        )}

                        {!isTeant && (
                            <div className="footer-buttons">
                                <Button
                                    size="small"
                                    icon={<UsergroupAddOutlined className="button-icon" />}
                                    onClick={() => {
                                        const hostName = window.location.host
                                        navigate(`nse/${rsk_tenant_id}`)
                                        handleCopyInfo(hostName + '/nse/' + rsk_tenant_id, 'permission')
                                    }}
                                    className="footer-button"
                                >
                                    权限申请
                                </Button>
                                <Button
                                    size="small"
                                    icon={
                                        <svg
                                            width="16px"
                                            height="16px"
                                            viewBox="0 0 30 30"
                                            className="button-icon"
                                        >
                                            <g>
                                                <path
                                                    d="M0.5,20.825l29,3v-17L2.843,3.149C1.604,2.978,0.5,3.94,0.5,5.191V20.825z"
                                                    style={{ fill: 'rgb(213, 224, 238)' }}
                                                />
                                                <path
                                                    d="M0.5,9.761v14.874c0,0.637,0.551,1.133,1.184,1.068l20.892-2.161 c0.225-0.023,0.451,0.025,0.647,0.138l5.389,3.111c0.395,0.228,0.888-0.057,0.888-0.513v-3.453v-6V6.057 c0-0.651-0.575-1.152-1.22-1.063L1.427,8.697C0.896,8.771,0.5,9.225,0.5,9.761z"
                                                    style={{ fill: 'rgb(40, 123, 247)' }}
                                                />
                                                <g>
                                                    <path
                                                        d="M5.224,13.384v4.591H4.021v-4.591H2.649v-1.02h3.947v1.02H5.224z"
                                                        style={{ fill: 'rgb(255, 255, 255)' }}
                                                    />
                                                    <path
                                                        d="M7.7,15.181c0.11-0.365,0.268-0.639,0.473-0.819c0.206-0.182,0.46-0.272,0.765-0.272 c0.069,0,0.183,0.013,0.341,0.038c0.031,0.006,0.054,0.01,0.069,0.012l-0.165,1.173c-0.082-0.033-0.164-0.059-0.247-0.075 s-0.17-0.024-0.263-0.024c-0.332,0-0.571,0.085-0.716,0.255c-0.146,0.17-0.218,0.454-0.218,0.853v1.655H6.646v-3.759h1.077 L7.7,15.181z"
                                                        style={{ fill: 'rgb(255, 255, 255)' }}
                                                    />
                                                    <path
                                                        d="M9.788,12.671c0-0.174,0.062-0.323,0.188-0.448c0.125-0.125,0.274-0.188,0.448-0.188 c0.176,0,0.328,0.062,0.454,0.186s0.189,0.274,0.189,0.45c0,0.177-0.063,0.327-0.189,0.452s-0.278,0.188-0.454,0.188 c-0.174,0-0.323-0.064-0.448-0.192C9.851,12.992,9.788,12.843,9.788,12.671z M9.884,17.975v-3.759h1.088v3.759H9.884z"
                                                        style={{ fill: 'rgb(255, 255, 255)' }}
                                                    />
                                                    <path
                                                        d="M12.08,19.684v-5.468h1.046v0.62c0.143-0.25,0.319-0.438,0.527-0.562 c0.208-0.123,0.451-0.186,0.727-0.186c0.534,0,0.952,0.177,1.253,0.531c0.302,0.354,0.452,0.847,0.452,1.48 c0,0.61-0.151,1.101-0.456,1.47c-0.304,0.369-0.704,0.554-1.199,0.554c-0.299,0-0.553-0.056-0.761-0.167 c-0.208-0.11-0.387-0.285-0.535-0.522c0.013,0.095,0.022,0.197,0.029,0.309c0.006,0.11,0.01,0.237,0.01,0.381v1.56H12.08z  M13.076,16.089c0,0.34,0.084,0.604,0.251,0.794c0.167,0.188,0.4,0.283,0.7,0.283c0.299,0,0.532-0.095,0.699-0.283 c0.167-0.189,0.251-0.454,0.251-0.794c0-0.339-0.085-0.607-0.255-0.803s-0.404-0.293-0.703-0.293 c-0.289,0-0.518,0.099-0.688,0.295C13.161,15.485,13.076,15.752,13.076,16.089z"
                                                        style={{ fill: 'rgb(255, 255, 255)' }}
                                                    />
                                                    <path
                                                        d="M17.012,17.975v-5.61h1.379c0.736,0,1.279,0.141,1.631,0.422s0.527,0.715,0.527,1.303 c0,0.544-0.178,0.971-0.531,1.28c-0.354,0.309-0.844,0.463-1.47,0.463h-0.329v2.143H17.012z M18.219,14.898h0.172 c0.327,0,0.565-0.067,0.713-0.203c0.148-0.136,0.223-0.353,0.223-0.651c0-0.276-0.074-0.478-0.223-0.604 c-0.147-0.127-0.386-0.189-0.713-0.189h-0.172V14.898z"
                                                        style={{ fill: 'rgb(255, 255, 255)' }}
                                                    />
                                                    <path
                                                        d="M24.768,17.975H23.71l0.016-0.54c-0.148,0.237-0.327,0.412-0.535,0.522 c-0.208,0.111-0.462,0.167-0.761,0.167c-0.498,0-0.899-0.186-1.205-0.556c-0.305-0.37-0.458-0.859-0.458-1.468 c0-0.634,0.15-1.127,0.45-1.48c0.301-0.354,0.718-0.531,1.252-0.531c0.278,0,0.522,0.062,0.733,0.188 c0.211,0.126,0.388,0.312,0.53,0.56v-0.62h1.035V17.975z M23.772,16.089c0-0.337-0.085-0.604-0.255-0.801 c-0.17-0.196-0.399-0.295-0.688-0.295c-0.296,0-0.529,0.098-0.699,0.293s-0.255,0.464-0.255,0.803c0,0.34,0.084,0.604,0.251,0.794 c0.168,0.188,0.399,0.283,0.696,0.283c0.301,0,0.535-0.095,0.701-0.283C23.689,16.693,23.772,16.429,23.772,16.089z"
                                                        style={{ fill: 'rgb(255, 255, 255)' }}
                                                    />
                                                    <path
                                                        d="M25.837,17.975v-5.939h1.088v5.939H25.837z"
                                                        style={{ fill: 'rgb(255, 255, 255)' }}
                                                    />
                                                </g>
                                            </g>
                                        </svg>
                                    }
                                    onClick={() => window.open('https://c.ctrip.cn/s/e/TPHL00078')}
                                    className="footer-button"
                                >
                                    一键报障
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </Drawer>
            <Content className="mobile-content">
                {renderContent()}
            </Content>

            <BackTop
                visibilityHeight={400}
                className="mobile-backtop-container"
            >
                <div className="mobile-backtop">
                    <ArrowUpOutlined />
                </div>
            </BackTop>

            {/* 调试信息弹窗 */}
            <Modal
                title="调试信息"
                open={debugModalVisible}
                onCancel={() => setDebugModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setDebugModalVisible(false)}>
                        关闭
                    </Button>
                ]}
                width="90%"
                style={{ maxWidth: '600px' }}
                className="debug-modal"
            >
                {renderDebugInfo()}
            </Modal>
        </Layout>
    )
}

export default MobileLayout 