import { MacCommandOutlined, MonitorOutlined } from '@ant-design/icons'
import { lazyLoad } from './lazyload'

export const IndexRouteItem = {
  path: '/',
  element: lazyLoad(() => import('@/pages/index')),
  hidden: true,
}

export const EventQueryModule = [
  {
    path: 'event-query',
    label: '事件查询',
    role: ['risk_event:view', 'risk_event_bypass:view', 'M00000001'],
    icon: <MacCommandOutlined />,
    element: lazyLoad(() => import('@/pages/eventQuery')),
  },
  {
    path: 'event-query-old',
    label: '事件查询(旧)',
    role: ['risk_event:view', 'risk_event_bypass:view', 'M00000001'],
    icon: <MacCommandOutlined />,
    hidden: true,

    element: lazyLoad(() => import('@/pages/eventQuery/index_bak')),
  },
  {
    path: 'event-query/detailsView',
    label: '事件查询详情',
    role: ['risk_event:view', 'risk_event_bypass:view', 'B00000001'],
    hidden: true,
    element: lazyLoad(() => import('@/pages/eventQuery/details')),
  },
]

export const FactMonitorModule = {
  key: 'fact-monitor',
  icon: <MonitorOutlined />,
  label: '业务监控',
  role: ['biz_monitor:view', 'biz_monitor_bypass:view', 'generic_monitor:view', 'P00000023'],
  path: '',
  children: [
    {
      path: 'fact-monitor/dashboard',
      label: '我的关注',
      role: ['M00000051'],
      element: lazyLoad(() => import('@/pages/fact-monitor/dashboard')),
      // element: <Dashboard />,
    },
    {
      path: 'fact-monitor/definition',
      label: '业务监控',
      element: lazyLoad(() => import('@/pages/fact-monitor/definition')),
      role: ['M00000052'],
    },
    {
      path: 'fact-monitor/dashboard/graph',
      label: '业务监控-图表',
      element: lazyLoad(() => import('@/pages/fact-monitor/dashboard/graph')),
      hidden: true,
      // role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
    },
    {
      path: 'fact-monitor/definition/details',
      label: '业务监控-详情',
      element: lazyLoad(() => import('@/pages/fact-monitor/definition/details')),
      hidden: true,
      role: ['biz_monitor:edit', 'B00000105'],
    },
    {
      path: 'fact-monitor/general',
      label: '通用监控',
      element: lazyLoad(() => import('@/pages/fact-monitor/general')),
      role: ['generic_monitor:view', 'M00000053'],
    },
    {
      path: 'fact-monitor/dashboard/general/graph',
      label: '通用监控-图表',
      element: lazyLoad(() => import('@/pages/fact-monitor/dashboard/generalGraph')),
      hidden: true,
      role: ['generic_monitor:view'],
    },
    {
      path: 'fact-monitor/general/details',
      label: '通用监控-详情',
      element: lazyLoad(() => import('@/pages/fact-monitor/general/details')),
      hidden: true,
      role: ['generic_monitor:edit'],
    },
    {
      path: 'fact-monitor/attribute',
      label: '属性监控',
      element: lazyLoad(() => import('@/pages/fact-monitor/attribute')),
      role: ['M00000054'],
    },
    {
      path: 'fact-monitor/dashboard/attrGraph',
      label: '属性监控-图表',
      element: lazyLoad(() => import('@/pages/fact-monitor/dashboard/attrGraph')),
      hidden: true,
      role: ['attr_monitor:view', 'B00000110'],
    },
    {
      path: 'fact-monitor/attribute/details',
      label: '属性监控-详情',
      element: lazyLoad(() => import('@/pages/fact-monitor/attribute/details')),
      hidden: true,
      role: ['attr_monitor:edit', 'attr_monitor:view', 'B00000110'],
    },
    {
      path: 'fact-monitor/dashboard/manager',
      element: lazyLoad(() => import('@/pages/fact-monitor/dashboard/manager')),
      label: '管理仪表盘',
      role: ['M00000055'],
    },
    {
      path: 'fact-monitor/alert-log',
      element: lazyLoad(() => import('@/pages/fact-monitor/alert-log')),
      label: '告警日志',
      role: ['M00000056'],
    },
  ],
}

