import LayoutPage from '@/layout'
import { getQConfig } from '@/services/common'
import {
  AlignCenterOutlined,
  CheckSquareOutlined,
  RobotOutlined,
  FunctionOutlined,
  InteractionOutlined,
  MacCommandOutlined,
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
      // const { code, data } = await getQConfig()
      // window.domainMap = data
      return {} || null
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
            path: 'config',
            label: '配置管理',
            role: ['FP29185'],
            element: lazyLoad(() => import('@/pages/tenant/dataSource')),
          },
          {
            path: 'config/detail',
            label: '配置管理',
            role: ['FP29186'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/tenant/dataSource/detail')),
          },
          {
            path: 'function/module',
            label: '权限字典',
            role: ['FP29187', 'FP29186'],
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
        icon: <AlignCenterOutlined />,
        label: '引擎接入管理',
        path: '',
        key: 'engine-access-manage',
        id: 'engine-access-manage',
        children: [
          {
            path: 'validator-configuration',
            label: '校验器管理',
            role: ['FP43090'],
            element: lazyLoad(() => import('@/pages/contract/validator-configuration')),
          },
          {
            path: 'validator-configuration/detailsView',
            label: '校验器配置查看',
            role: ['FP43090'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/contract/validator-configuration/detailsView')),
          },
          {
            path: 'validator-configuration/details',
            label: '校验器配置详情',
            role: ['FP43090'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/contract/validator-configuration/details')),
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
            path: 'cp-manager/attrbute-system/detailsView',
            label: '系统属性管理-查看',
            role: ['FP30609'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system/detailsView')),
          },
          {
            path: 'cp-manager/attrbute-system/details',
            label: '系统属性管理-详情',
            role: ['FP30609'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system/details')),
          },
          {
            path: 'cp-manager/attribute',
            label: '属性字典',
            role: ['FP30606', 'FP30604'],
            element: lazyLoad(() => import('@/pages/cp-manager/attribute')),
          },
          {
            path: 'cp-manager/attrbute-system',
            label: '系统属性管理',
            role: ['FP30609', 'FP30603'],
            element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system')),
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
        icon: <SendOutlined />,
        label: '发布管理',
        path: 'publish',
        // role: [],

        children: [
          {
            path: 'toPublish',
            label: '待验证清单',
            role: ['FP31952'],
            element: lazyLoad(() => import('@/pages/publish/toPublish')),
          },
          {
            path: 'task',
            label: '旁路验证任务',
            role: ['FP31952'],
            element: lazyLoad(() => import('@/pages/publish/list/list')),
          },
          // {
          //   path: 'toOnline',
          //   label: '待上线',
          //   role: ['FP31955'],
          //   element: lazyLoad(() => import('@/pages/publish/release')),
          // },
          {
            path: 'approve',
            label: '待审核',
            role: ['FP30662'],
            element: lazyLoad(() => import('@/pages/publish/approve')),
          },
          {
            path: 'release',
            label: '待发布',
            role: ['FP30664'],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },
          {
            path: 'releaseHis',
            label: '发布历史',
            role: ['FP30664'],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },
          {
            path: 'report',
            label: '旁路报告',
            // role: ['FP30655'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/publish/report')),
          },
        ],
      },
      {
        path: 'distributionPolicy/list',
        label: '数据分发策略',
        role: ['FP31479'],
        element: lazyLoad(() => import('@/pages/distributionPolicy/list')),
        icon: <MacCommandOutlined />,
      },
      {
        path: '/distributionPolicy/details',
        label: '数据分发策略详情',
        // role: [],
        hidden: true,
        element: lazyLoad(() => import('@/pages/distributionPolicy/details')),
      },
      {
        path: 'strategy-manage/action',
        label: 'Action管理',
        role: ['FP35402'],
        element: lazyLoad(() => import('@/pages/strategy-manage/action')),
        icon: <InteractionOutlined />,
      },
      {
        icon: <RobotOutlined />,
        label: '小助手管理',
        key: 'assistant-manage',
        id: 'assistant-manage',
        children: [
          {
            path: 'assistant/template',
            label: '模板管理',
            element: lazyLoad(() => import('@/pages/assistant/template')),
          },
          // {
          //   path: 'assistant/type/details',
          //   label: '模板详情',
          //   element: lazyLoad(() => import('@/pages/assistant/category/Detail')),
          //   hidden: true,
          //   role: ['nse_feature_function:view', 'B00000179'],
          // },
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

// //旁路验证
// SHOPPING_CART_ADD("shopping_cart:add", "加入待验证清单", "FP31953"),

// SHOPPING_CART_DELETE("shopping_cart:delete", "删除待验证清单", "FP30642"),

// SHOPPING_CART_VIEW("shopping_cart:view", "待验证清单列表", "FP30643"),

// RELEASE_ORDER_BYPASS_VERIFY_CREATE("release_order_bypass_verify:create", "创建旁路验证任务", "FP30644"),

// RELEASE_ORDER_BYPASS_VERIFY_LIST_VIEW("release_order_bypass_verify_list:view", "旁路验证任务列表", "FP30646"),

// RELEASE_ORDER_BYPASS_VERIFY_HISTORY_VIEW("release_order_bypass_verify_history:view", "旁路验证记录列表", "FP30648"),

// RELEASE_ORDER_BYPASS_VERIFY_APPLY("release_order_bypass_verify:apply", "旁路验证通过/终止", "FP30650"),

// RELEASE_ORDER_WAIT_ONLINE_ADD("release_order_wait_online:add", "加入待上线清单", "FP30651"),

// RELEASE_ORDER_REPORT_UP("release_order_report:up", "上线申请报告上传", "FP30652"),

// RELEASE_ORDER_REPORT_DOWN("release_order_report:down", "上线申请报告下载", "FP30653"),

// RELEASE_BYPASS_REPORT_VIEW("release_bypass_report:view", "旁路报告查看", "FP30655"),

// //发布管理

// RELEASE_ORDER_WAIT_ONLINE_VIEW("release_order_wait_online:view", "待上线清单列表", "FP30657"),

// RELEASE_ORDER_ONLINE_APPLY("release_order_online:apply", "上线申请", "FP30659"),

// RELEASE_ORDER_WAIT_APPLY_VIEW("release_order_wait_apply:view", "待审核列表", "FP30660"),

// RELEASE_ORDER_APPLY("release_order:apply", "发布单审核", "FP30662"),

// RELEASE_ORDER_PUBLISH_APPLY("release_order_publish:apply", "发布单发布", "FP30664"),

// RELEASE_ORDER_WAIT_PUBLISH_VIEW("release_order_wait_publish:view", "待发布清单列表", "FP30665"),

// RELEASE_ORDER_LIST_VIEW("release_order_list:view", "发布记录", "FP30666")
