// routers/index.js
import React, { lazy, Suspense, useMemo } from 'react'
import { useRoutes, Navigate } from 'react-router-dom'
import {
  PayCircleOutlined,
  ShoppingCartOutlined,
  MessageOutlined,
  TeamOutlined,
  UserOutlined,
  DashboardOutlined,
  ApiOutlined,
  CameraOutlined,
  EditOutlined,
  CodeOutlined,
  LineOutlined,
  BarChartOutlined,
  AreaChartOutlined,
  VideoCameraOutlined,
  ProjectOutlined,
  FormOutlined,
  PictureOutlined,
  ApartmentOutlined,
} from '@ant-design/icons'
import LayoutPage from '@/layout'
// import LayoutPage from '@/layout/proLayout'
import Loading from '@/components/Loading'

import { filterRoutes } from '@/utils'
import { memo } from 'react'
const Index = lazy(() => import('@/pages/index'))
const NoMatch = lazy(() => import('@/pages/noMatch'))
const User = lazy(() => import('@/pages/user'))
const Role = lazy(() => import('@/pages/role'))
const EventQuery = lazy(() => import('@/pages/eventQuery'))

// 实现懒加载的用Suspense包裹 定义函数
const lazyLoad = (children) => {
  return <Suspense>{children}</Suspense>
}

const routeList = [
  {
    path: '',
    element: <LayoutPage />,
    children: [
      {
        path: '/',
        element:lazyLoad(<Index />),
      },
      {
        path: 'user',
        title: '用户管理',
        icon: <UserOutlined />,
        // auth: 'user:query',
        element: lazyLoad(<User />),
      },
      {
        path: 'role',
        title: '角色管理',
        // auth: 'perms:role:query',
        icon: <UserOutlined />,
        element: lazyLoad(<Role />),
      },
      {
        path: 'event-query',
        title: '事件查询',
        // auth: 'perms:role:query',
        icon: <UserOutlined />,
        element: lazyLoad(<EventQuery />),
      },
      {
        icon: <UserOutlined />,
        title: '特征平台',
        // role: ['nse_feature:view', 'nse_feature_function:view', 'nse_data_view:view'],
        children: [
          {
            path: '/feature-manage/feature',
            title: '特征管理',
            role: ['nse_feature:view'],
          },
          {
            path: '/feature-manage/func?current=1&pageSize=20',
            title: '函数管理',
            role: ['nse_feature_function:view'],
          },
          {
            path: '/feature-manage/data-view',
            title: '数据视图',
            role: ['nse_data_view:view'],
          },
          {
            path: '/feature-manage/blood-line/list',
            title: '血缘关系',
            role: [],
          },
          {
            path: '/feature-manage/feature-classify',
            title: '特征分类管理',
            role: ['nse_feature:view'],
          },
        ],
      },
      // {
      //   path: 'statistic',
      //   title: '统计分析',
      //   element: lazyLoad(<Statistic />),
      // },
      // {
      //   path: 'components',
      //   title: '组件',
      //   children: [
      //     {
      //       path: 'table',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table2',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table3',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table4',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table5',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table6',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table7',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table9',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'template',
      //       title: 'template',
      //       element: lazyLoad(<TemplateList />),
      //     },
      //   ],
      // },
      // {
      //   path: 'components2',
      //   title: '组件2',
      //   children: [
      //     {
      //       path: 'table',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table2',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table3',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table4',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table5',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table6',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table7',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'table9',
      //       title: '表格',
      //       element: lazyLoad(<TableList />),
      //     },
      //     {
      //       path: 'template',
      //       title: 'template',
      //       element: lazyLoad(<TemplateList />),
      //     },
      //   ],
      // },
      {
        path: '*',
        name: 'No Match',
        key: '*',
        element: lazyLoad(<NoMatch />),
      },
    ],
  },
]
function isEqual(prevProps, nextProps) {
  if (prevProps.roles?.toString() === nextProps.roles?.toString()) {
    return true
  } else {
    return false
  }
}
export default memo((props) => {
  let { roles = [] } = props
  const memoRouteList = useMemo(() => filterRoutes(roles, routeList), [roles?.toString()])
  return useRoutes(memoRouteList)
}, isEqual)
export { routeList }
// export default RenderRouter
