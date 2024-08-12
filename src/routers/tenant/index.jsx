import LayoutPage from '@/layout'
import { getQConfig } from '@/services/common'
import {
  AimOutlined,
  AlignCenterOutlined,
  BankOutlined,
  BranchesOutlined,
  CheckSquareOutlined,
  FunctionOutlined,
  MenuOutlined,
  SendOutlined,
  TabletOutlined,
  ToolOutlined,
  UsergroupAddOutlined,
  WarningOutlined,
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
        icon: <AlignCenterOutlined />,
        label: '租户管理',
        path: 'tenant',
        role: [
          'scene_contract:view',
          'attribute_dict:view',
          'nse_merge_data:view',
          'contract_attributes:view',
          'risk_contract:view',
          'standard_attribute:view',
          'complex_attribute:view',
        ],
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
            role: ['scene_contract:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/cp-info')),
          },
          {
            path: 'data/source',
            label: '场景管理-详情(旧)',
            role: ['scene_contract:edit', 'scene_contract:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/cp-info/details')),
          },
          {
            path: 'function/module',
            label: '功能模块',
            role: ['nse_merge_data:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/data-merge')),
          },
        ],
      },
      {
        icon: <MenuOutlined />,
        label: '函数与视图管理',
        path: 'feature-manage',
        role: ['nse_model:view'],
        children: [
          {
            path: 'func',
            label: '函数管理',
            element: lazyLoad(() => import('@/pages/func')),
            role: ['nse_feature_function:view'],
          },
          {
            path: 'func/details',
            label: '函数编辑',
            // element: <>函数详情</>,
            element: lazyLoad(() => import('@/pages/func/Detail')),
            hidden: true,
            role: ['nse_feature_function:view'],
          },
          {
            path: 'func/detailsView',
            label: '函数详情',
            // element: <>函数详情</>,
            element: lazyLoad(() => import('@/pages/func/DetailsView')),
            hidden: true,
            role: ['nse_feature_function:view'],
          },
          {
            path: 'data-view',
            label: '数据视图',
            element: lazyLoad(() => import('@/pages/feature-manage/data-view')),
            role: ['nse_data_view:view'],
          },
          {
            path: 'data-view/details',
            label: '数据视图编辑',
            hidden: true,

            element: lazyLoad(() => import('@/pages/feature-manage/data-view/details')),
            role: ['nse_data_view:view'],
          },
          {
            path: 'data-view/detailsView',
            hidden: true,
            label: '数据视图详情',
            element: lazyLoad(() => import('@/pages/feature-manage/data-view/detailsView')),
            role: ['nse_data_view:view'],
          },
        ],
      },
      {
        icon: <AlignCenterOutlined />,
        label: '属性管理',
        path: '',
        role: [
          'scene_contract:view',
          'attribute_dict:view',
          'nse_merge_data:view',
          'contract_attributes:view',
          'risk_contract:view',
          'standard_attribute:view',
          'complex_attribute:view',
        ],
        key: 'cp-manager',
        id: 'contract-manage',
        // loader: async () => {
        //   const { code, data } = await getQConfig('switch')
        //   window.switchConfig = data
        //   return data || null
        // },
        children: [
          {
            path: 'cp-manager/attrbute-system',
            label: '系统属性管理',
            role: ['system_attribute:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system')),
          },
          {
            path: 'cp-manager/attrbute-system/detailsView',
            label: '系统属性管理-查看',
            role: ['system_attribute:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system/detailsView')),
          },
          {
            path: 'cp-manager/attrbute-system/details',
            label: '系统属性管理-详情',
            role: ['system_attribute:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system/details')),
          },
          {
            path: 'cp-manager/attribute',
            label: '属性字典',
            role: ['attribute_dict:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/attribute')),
          },
          {
            path: 'cp-manager/attribute/completion',
            label: '属性补齐',
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attr-completion')),
            role: ['feature_makeup:view'],
          },
          {
            path: 'cp-manager/attribute/completion/details',
            label: '属性补齐编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attr-completion/details')),
            role: ['feature_makeup:edit'],
          },
          {
            path: 'cp-manager/attribute/completion/detailsView',
            label: '属性补齐详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attr-completion/detailsView')),
            role: ['feature_makeup:view'],
          },
        ],
      },
      {
        icon: <CheckSquareOutlined />,
        label: '旁路验证',
        path: 'bypass',
        role: [
          'shopping_cart:view',
          'release_order_bypass_verify_list:view',
          'release_order_bypass_verify_history:view',
        ],
        children: [
          {
            path: 'toPublish',
            label: '待验证清单',
            role: ['shopping_cart:view'],
            element: lazyLoad(() => import('@/pages/publish/toPublish')),
          },
          {
            path: 'task',
            label: '旁路验证任务',
            role: ['release_order_bypass_verify_list:view'],
            element: lazyLoad(() => import('@/pages/publish/list/list')),
          },
          {
            path: 'list',
            label: '旁路验证记录',
            role: ['release_order_bypass_verify_history:view'],
            element: lazyLoad(() => import('@/pages/publish/list/list')),
          },
          {
            path: 'bypass-verify',
            label: '旁路验证',
            role: ['nse_tool_bypass_verify:view'],
            element: lazyLoad(() => import('@/pages/tool/BypassVerify')),
          },
        ],
      },

      {
        icon: <SendOutlined />,
        label: '发布管理',
        path: 'publish',
        role: [
          'release_order_wait_online:view',
          'release_order_wait_apply:view',
          'release_order_wait_publish:view',
          'release_order_list:view',
          'release_order_history:view',
        ],
        children: [
          {
            path: 'toOnline',
            label: '待上线',
            role: ['release_order_wait_online:view'],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },
          {
            path: 'approve',
            label: '待审核',
            role: ['release_order_wait_apply:view'],
            element: lazyLoad(() => import('@/pages/publish/approve')),
          },
          {
            path: 'release',
            label: '待发布',
            role: ['release_order_wait_publish:view'],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },
          {
            path: 'releaseHis',
            label: '发布历史',
            role: ['release_order_list:view'],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },

          {
            path: 'report',
            label: '旁路报告',
            role: ['release_bypass_report:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/publish/report')),
          },
        ],
      },
    ],
  },
]
export default tenantRouteList
