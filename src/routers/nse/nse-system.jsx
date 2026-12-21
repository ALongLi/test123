import LayoutPage from '@/layout'
import { getQConfig } from '@/services/common'
import { getTenantAndDomain } from '@/services/tenant/tenAndUser'
import {
  AimOutlined,
  AlignCenterOutlined,
  BankOutlined,
  BlockOutlined,
  BranchesOutlined,
  FunctionOutlined,
  MenuOutlined,
  SendOutlined,
  TabletOutlined,
  ToolOutlined,
  UsergroupAddOutlined,
  WarningOutlined,
  DeploymentUnitOutlined,
  GatewayOutlined,
} from '@ant-design/icons'
import { EventQueryModule, FactMonitorModule, IndexRouteItem } from '../common'
import { getOpenSite } from '@/config/website'
import { getEnv } from '@/utils'
import { lazyLoad } from '../lazyload'

const env = getEnv()
const qatoolsSite = getOpenSite('qatools', env)
const empSite = getOpenSite('base', env)
const permissionSite = getOpenSite('permission', env)
// NSE菜单(系统运维平台)
const nseRouteList = [
  {
    path: '',
    element: <LayoutPage />,
    id: 'root-layout',
    loader: async ({ params, ...rest }) => {
      // const { data } = await getQConfig()
      // window.domainMap = data
      if (window.tenantAndDomain?.rsk_tenant_id) {
        return window.tenantAndDomain
      }
      const res = await getTenantAndDomain()

      return res || null
    },
    children: [
      IndexRouteItem,
      {
        icon: <BlockOutlined />,
        label: '安全生产',
        role: [],
        path: '',
        key: 'safety-prod',
        children: [
          {
            label: '生产白名单',
            key: `${qatoolsSite}whiteListCheck`,
            role: ['M00000118']
          },
          {
            label: '熔断配置',
            path: 'circuit-break',
            role: ['P00000024'],
            children: [
              {
                path: 'config',
                label: '策略熔断配置',
                role: ['M00000068'],
                element: lazyLoad(() => import('@/pages/circuit-break/config')),
              },
              {
                path: 'config/details',
                label: '策略熔断配置详情',
                hidden: true,
                role: ['B00000170'],
                element: lazyLoad(() => import('@/pages/circuit-break/config/details')),
              },
              {
                path: 'config/sample',
                label: '策略熔断采样',
                hidden: true,
                role: ['rule_circuit_break:edit', 'B00000171'],
                element: lazyLoad(() => import('@/pages/circuit-break/config/sample')),
              },
              {
                path: 'unbind',
                label: '策略熔断解除操作',
                role: ['rule_circuit_break:edit', 'B00000171'],
                element: lazyLoad(() => import('@/pages/circuit-break/unbind')),
              },
              {
                path: 'log',
                label: '策略熔断日志',
                role: ['rule_circuit_break:view', 'B00000170'],
                element: lazyLoad(() => import('@/pages/circuit-break/log')),
              },
            ],
          },
          {
            label: '脚本检查',
            path: 'vertification-rule',
            role: ['M00000064'],
            children: [
              {
                path: 'vertification-rule',
                label: '脚本检查规则',
                role: ['M00000064'],
                element: lazyLoad(() => import('@/pages/tool/vertification-rule')),
              },
              {
                path: 'vertification-rule/details',
                label: '脚本检查规则详情',
                role: ['M00000064'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/tool/vertification-rule/details')),
              },
              {
                path: 'vertification-log',
                label: '脚本检查规则日志',
                role: ['M00000064'],
                element: lazyLoad(() => import('@/pages/tool/vertification-log')),
              },
              {
                path: 'vertification-log/details',
                label: '脚本检查规则日志',
                role: ['M00000064'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/tool/vertification-log/details')),
              },
            ],
          },
        ],
      },
      {
        icon: <DeploymentUnitOutlined />,
        path: '',
        key: 'tool',
        label: '基础配置',
        role: [
          'M00000062',
          'M00000084',
          'M00000063',
          'M00000110',
          'B00000316',
          'M00000002',
          'M00000003',
        ],
        children: [
          {
            path: '',
            label: '精细化切流',
            role: ['M00000062', 'M00000084', 'M00000063'],
            children: [
              {
                path: 'cutflow-rules',
                label: '切流规则管理',
                role: ['M00000062'],
                element: lazyLoad(() => import('@/pages/tool/CutFlow')),
              },
              {
                path: 'cutflow-rules/detailsView',
                label: '切流规则管理查看',
                role: ['decision_cut_flow:view', 'B00000148'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/tool/CutFlow/detailsView')),
              },
              {
                path: 'cutflow-rules/details',
                label: '切流规则管理详情',
                role: ['decision_cut_flow:view', 'B00000149'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/tool/CutFlow/details')),
              },
              {
                path: 'fulllink-cloud',
                label: '全链路上云开量',
                role: ['M00000084'],
                element: lazyLoad(() => import('@/pages/tool/fulllink-cloud')),
              },
              {
                path: 'fulllink-cloud/details',
                label: '全链路上云开量编辑',
                role: ['M00000084'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/tool/fulllink-cloud/details')),
              },
              {
                path: 'fulllink-cloud/detailsView',
                label: '全链路上云开量详情',
                role: ['M00000084'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/tool/fulllink-cloud/detailsView')),
              },
              {
                path: 'vertification-forward',
                label: 'Trip验证转发配置',
                role: ['M00000063'],
                element: lazyLoad(() => import('@/pages/tool/vertification-forward')),
              },
              {
                path: 'vertification-forward/details',
                label: 'Trip验证转发配置详情',
                hidden: true,
                element: lazyLoad(() => import('@/pages/tool/vertification-forward/details')),
              },
            ],
          },
          {
            path: 'event-split',
            label: '事件拆分配置',
            role: ['M00000110', 'B00000316'],
            element: lazyLoad(() => import('@/pages/tool/event-split')),
          },
          {
            path: 'event-split/details',
            label: '事件拆分配置编辑',
            element: lazyLoad(() => import('@/pages/tool/event-split/Detail')),
            hidden: true,
            role: ['B00000317'],
          },
          {
            path: 'event-split/detailsView',
            label: '事件拆分配置详情',
            element: lazyLoad(() => import('@/pages/tool/event-split/DetailsView')),
            hidden: true,
            role: ['B00000316'],
          },
          {
            path: 'basicconfig/event/polymers',
            label: '事件聚合查询-配置',
            role: ['M00000004'],
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers')),
          },
          {
            path: 'basicconfig/event/polymers/details',
            label: '事件聚合查询配置-详情',
            role: ['B00000005'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers/Detail')),
          },
          {
            path: 'basicconfig/event/polymers-offline4j',
            label: '聚合查询配置-offline4j',
            role: ['M00000004'],
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers-offline4j')),
          },
          {
            path: 'basicconfig/event/polymers-offline4j/details',
            label: '聚合查询配置-offline4j详情',
            role: ['B00000005'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers-offline4j/Detail')),
          },
          {
            path: 'distributionPolicy/list',
            label: '数据分发策略',
            role: ['M00000003'],
            element: lazyLoad(() => import('@/pages/distributionPolicy/list')),
          },
          {
            path: '/distributionPolicy/details',
            label: '数据分发策略详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/distributionPolicy/details')),
          },
          {
            path: 'risk/domain',
            label: '风险域管理',
            element: lazyLoad(() => import('@/pages/basicconfig/riskDomain')),
            role: ['M00000088'],
          },
          {
            path: 'basicconfig/token-manage',
            label: 'Token管理',
            role: ['M00000111'], // 查询权限
            element: lazyLoad(() => import('@/pages/token-manage/list')),
          },
          {
            path: 'basicconfig/token-manage/form',
            label: 'Token表单',
            role: ['M00000111'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/token-manage/detail')),
          },
          {
            path: 'basicconfig/token-manage/view',
            label: '查看Token',
            role: ['M00000111'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/token-manage/detail')),
          },
          {

            path: 'basicconfig/app-manage',
            label: '飞书应用管理',
            role: ['M00000120'], 
            element: lazyLoad(() => import('@/pages/app-manage/list')),
          },
                    {
            path: 'basicconfig/app-manage/form',
            label: '应用表单',
            role: ['M00000120'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/app-manage/detail')),
          },
          {
            path: 'basicconfig/app-manage/view',
            label: '查看应用',
            role: ['M00000120'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/app-manage/detail')),
          },

          {
            path: 'tool/event-point-cache-config',
            label: '接入点缓存配置',
            role: ['cache_config:view', 'B00000336'],
            element: lazyLoad(() => import('@/pages/tool/event-point-cache-config')),
          },
          {
            path: 'tool/event-point-cache-config/details',
            label: '接入点缓存配置编辑',
            element: lazyLoad(() => import('@/pages/tool/event-point-cache-config/Detail')),
            hidden: true,
            role: ['cache_config:edit', 'B00000335'],
          },
          {
            path: 'tool/event-point-cache-config/detailsView',
            label: '接入点缓存配置详情',
            element: lazyLoad(() => import('@/pages/tool/event-point-cache-config/DetailsView')),
            hidden: true,
            role: ['cache_config:view', 'B00000336'],
          },
        ],
      },
      {
        icon: <AlignCenterOutlined />,
        label: 'QA工具',
        role: ['M00000118'],
        key: `${qatoolsSite}`
      },
      {
        icon: <GatewayOutlined />,
        path: '',
        label: '排查工具',
        key: 'check-util',
        role: ['M00000005'],
        children: [
          {
            path: 'basicconfig/actionlog',
            label: '接入配置操作日志',
            role: ['M00000005'],
            element: lazyLoad(() => import('@/pages/basicconfig/actionlog/actionlog')),
          },
          {
            label: '接入点管理EMP',
            key: `${empSite}`
          },
          {
            path: 'basicconfig/config-migration',
            label: '配置迁移',
            role: ['M00000123'],
            element: lazyLoad(() => import('@/pages/config-migration')),
          },
          {
            label: '异步风控引擎',
            path: '',
            key: 'asyncrisk',
            role: ['P00000028'],
            children: [
              {
                path: 'asyncrisk/executeLog',
                label: '执行日志查询',
                role: ['M00000078'],
                element: lazyLoad(() => import('@/pages/asyncrisk/executeLog')),
              },
              {
                path: 'asyncrisk/hangupTask',
                label: '挂起任务查询',
                role: ['M00000079'],
                element: lazyLoad(() => import('@/pages/asyncrisk/hangupTask')),
              },
            ],
          },
          {
            path: 'feature-commontool',
            label: '特征(不分风险域)',
            role: ['M00000065'],
            element: lazyLoad(() => import('@/pages/tool/feature-commontool')),
          },
          {
            path: 'strategy-common',
            label: '规则查询',
            role: ['M00000060'],
            element: lazyLoad(() => import('@/pages/tool/RuleQuery')),
          },
          {
            path: 'byte-code',
            label: '字节码管理',
            role: ['M00000061'],
            element: lazyLoad(() => import('@/pages/strategy-manage/byte-code')),
          },
          {
            path: 'byte-code/detailsView',
            label: '字节码管理详情',
            role: ['B00000242'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/strategy-manage/byte-code/detailsView')),
          },
        ],
      },
      {
        icon: <UsergroupAddOutlined />,
        label: '权限管理',
        key: `${permissionSite}accessManage/accessGroup`
      },
      {
        icon: <FunctionOutlined />,
        label: '审批中心',
        key: `${permissionSite}approval/personal/approvals`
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
    ],
  },
]

export default nseRouteList
