import LayoutPage from '@/layout'
import { getQConfig } from '@/services/common'
import {
  AlignCenterOutlined,
  CheckSquareOutlined,
  FunctionOutlined,
  SendOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons'
import { IndexRouteItem } from '../common'
import { lazyLoad } from '../lazyload'
// NSE菜单页
const tenantRouteList = [
  {
    path: '',
    element: <LayoutPage />,
    loader: async () => {
      const { code, data } = await getQConfig()
      window.domainMap = data
      return data || null
    },
    children: [
      IndexRouteItem,
      {
        path: 'user/profile',
        label: '个人中心',
        hidden: true,
        element: lazyLoad(() => import('@/pages/user/profile')),
      },
      {
        icon: <UsergroupAddOutlined />,
        label: '租户管理',
        path: 'tenant',
        // role: ['FP29113', 'FP29182'],
        key: 'tenant-manager',
        id: 'contract-manage',
        // loader: async () => {
        //   const { code, data } = await getQConfig('switch')
        //   window.switchConfig = data
        //   return data || null
        // },
        children: [
          {
            path: 'manager',
            label: '租户管理',
            role: ['FP29182'],
            element: lazyLoad(() => import('@/pages/tenant/user')),
          },
          {
            path: 'data/source',
            label: '数据源管理',
            role: ['FP29185'],
            element: lazyLoad(() => import('@/pages/tenant/dataSource')),
          },
          {
            path: 'data/source/detail',
            label: '数据源管理-配置',
            role: ['FP29186'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/tenant/dataSource/detail')),
          },
          {
            path: 'function/module',
            label: '功能模块',
            role: ['FP29187'],
            element: lazyLoad(() => import('@/pages/tenant/fx')),
          },
          {
            path: 'function/module/detail',
            label: '功能模块-配置',
            role: ['FP29187'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/tenant/fx/detail')),
          },
        ],
      },
      {
        icon: <FunctionOutlined />,
        label: '函数与视图管理',
        path: 'feature-manage',
        // role: ['nse_model:view'],
        children: [
          {
            path: 'func',
            label: '函数管理',
            element: lazyLoad(() => import('@/pages/func')),
            role: ['FP29178'],
          },
          {
            path: 'func/details',
            label: '函数编辑',
            // element: <>函数详情</>,
            element: lazyLoad(() => import('@/pages/func/Detail')),
            hidden: true,
            role: ['FP29179'],
          },
          {
            path: 'func/detailsView',
            label: '函数详情',
            // element: <>函数详情</>,
            element: lazyLoad(() => import('@/pages/func/DetailsView')),
            hidden: true,
            role: ['FP29178'],
          },
          {
            path: 'data-view',
            label: '数据视图',
            element: lazyLoad(() => import('@/pages/feature-manage/data-view')),
            role: ['FP29180'],
          },
          {
            path: 'data-view/details',
            label: '数据视图编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/feature-manage/data-view/details')),
            role: ['FP29181'],
          },
          {
            path: 'data-view/detailsView',
            hidden: true,
            label: '数据视图详情',
            element: lazyLoad(() => import('@/pages/feature-manage/data-view/detailsView')),
            role: ['FP29180'],
          },
        ],
      },
      {
        icon: <AlignCenterOutlined />,
        label: '属性管理',
        path: '',
        // role: [],
        key: 'cp-manager',
        id: 'cp-manager',
        // loader: async () => {
        //   const { code, data } = await getQConfig('switch')
        //   window.switchConfig = data
        //   return data || null
        // },
        children: [
          {
            path: 'cp-manager/attrbute-system',
            label: '系统属性管理',
            // role: ['system_attribute:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system')),
          },
          {
            path: 'cp-manager/attrbute-system/detailsView',
            label: '系统属性管理-查看',
            // role: ['system_attribute:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system/detailsView')),
          },
          {
            path: 'cp-manager/attrbute-system/details',
            label: '系统属性管理-详情',
            // role: ['system_attribute:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system/details')),
          },
          {
            path: 'cp-manager/attribute',
            label: '属性字典',
            // role: ['attribute_dict:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/attribute')),
          },
          // {
          //   path: 'cp-manager/attribute/completion',
          //   label: '属性补齐',
          //   hidden: true,
          //   element: lazyLoad(() => import('@/pages/cp-manager/attr-completion')),
          //   role: ['feature_makeup:view'],
          // },
          // {
          //   path: 'cp-manager/attribute/completion/details',
          //   label: '属性补齐编辑',
          //   hidden: true,
          //   element: lazyLoad(() => import('@/pages/cp-manager/attr-completion/details')),
          //   role: ['feature_makeup:edit'],
          // },
          // {
          //   path: 'cp-manager/attribute/completion/detailsView',
          //   label: '属性补齐详情',
          //   hidden: true,
          //   element: lazyLoad(() => import('@/pages/cp-manager/attr-completion/detailsView')),
          //   role: ['feature_makeup:view'],
          // },
        ],
      },
      {
        icon: <CheckSquareOutlined />,
        label: '旁路验证',
        path: 'bypass',
        role: [],
        children: [
          {
            path: 'toPublish',
            label: '待验证清单',
            // role: [],
            element: lazyLoad(() => import('@/pages/publish/toPublish')),
          },
          {
            path: 'task',
            label: '旁路验证任务',
            // role: [],
            element: lazyLoad(() => import('@/pages/publish/list/list')),
          },
          {
            path: 'list',
            label: '旁路验证记录',
            // role: [],
            element: lazyLoad(() => import('@/pages/publish/list/list')),
          },
          {
            path: 'bypass-verify',
            label: '旁路验证',
            // role: [],
            element: lazyLoad(() => import('@/pages/tool/BypassVerify')),
          },
        ],
      },

      {
        icon: <SendOutlined />,
        label: '发布管理',
        path: 'publish',
        // role: [],

        children: [
          {
            path: 'toOnline',
            label: '待上线',
            // role: [],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },
          {
            path: 'approve',
            label: '待审核',
            // role: [],
            element: lazyLoad(() => import('@/pages/publish/approve')),
          },
          {
            path: 'release',
            label: '待发布',
            // role: [],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },
          {
            path: 'releaseHis',
            label: '发布历史',
            // role: [],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },

          {
            path: 'report',
            label: '旁路报告',
            // role: [],
            hidden: true,
            element: lazyLoad(() => import('@/pages/publish/report')),
          },
        ],
      },
    ],
  },
  {
    path: '403',
    name: '无权限',
    hidden: true,
    element: lazyLoad(() => import('@/pages/forbidden')),
  },
  {
    path: '*',
    name: 'No Match',
    hidden: true,
    key: '*',
    element: lazyLoad(() => import('@/pages/noMatch')),
  },
]
export default tenantRouteList
