import LayoutPage from '@/layout'
import { getQConfig } from '@/services/common'
import { getPushConfigDetail } from '@/services/strategy-manage/push-action'
import { getTenantAndDomain } from '@/services/tenant/tenAndUser'
import {
  AimOutlined,
  AlignCenterOutlined,
  BankOutlined,
  BlockOutlined,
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
import queryString from 'query-string'
import { EventQueryModule, FactMonitorModule, IndexRouteItem } from '../common'
import { lazyLoad } from '../lazyload'
// NSE菜单页
const nseRouteList = [
  {
    path: '',
    element: <LayoutPage />,
    id: 'root-layout',
    loader: async ({ params, ...rest }) => {
      const { data } = await getQConfig()
      window.domainMap = data
      if (window.tenantAndDomain?.rsk_tenant_id) {
        return window.tenantAndDomain
      }
      const res = await getTenantAndDomain()
      const location = window.location
      if (location.pathname === '/strategy-manage/push-config/details') {
        const queryObj = queryString.parse(location.search)
        const { actionNo, ruleVersion } = queryObj
        if (actionNo) {
          const { code, body } = await getPushConfigDetail({
            actionCode: actionNo,
            ruleVersion,
          })
          return (
            {
              ...res,
              ...body,
            } || null
          )
        }
      }

      return res || null
    },
    children: [
      IndexRouteItem,
      ...EventQueryModule,

      {
        path: 'app-list',
        label: '事件聚合查询',
        role: ['M00000002'],
        icon: <BlockOutlined />,
        element: lazyLoad(() => import('@/pages/tool/agg-list')),
      },
      FactMonitorModule,
      {
        icon: <AlignCenterOutlined />,
        label: '引擎接入管理',
        path: '',
        role: ['P00000006'],
        key: 'cp-manager',
        id: 'contract-manage',
        loader: async () => {
          const { code, data } = await getQConfig('switch')
          window.switchConfig = data
          return data || null
        },
        children: [
          {
            path: '',
            label: '契约管理',
            role: ['P00000007'],
            key: 'contract-manage',
            children: [
              {
                path: 'cp-manager/contract-manage',
                label: '契约概览',
                role: ['M00000007'],
                element: lazyLoad(() => import('@/pages/cp-manager/contract-manage')),
              },
              {
                path: 'cp-manager/contract-manage/detailsView',
                label: '契约概览-查看',
                role: ['B00000008'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/contract-manage/detailsView')),
              },
              {
                path: 'cp-manager/contract-manage/details',
                label: '契约概览-详情',
                role: ['B00000009'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/contract-manage/details')),
              },
              {
                path: 'cp-manager/contract-feature/detailsView',
                label: '契约概览-特征查看',
                role: ['B00000008'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/contract-feature/detailsView')),
              },
              {
                path: 'cp-manager/contract-feature/details',
                label: '契约概览-特征详情',
                role: ['B00000009'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/contract-feature/details')),
              },
              {
                path: 'cp-manager/scene-manage',
                label: '场景管理',
                role: ['M00000008'],
                element: lazyLoad(() => import('@/pages/cp-manager/scene-manage')),
              },
              {
                path: 'cp-manager/scene-manage/detailsView',
                label: '场景管理-基础信息',
                hidden: true,
                role: ['M00000008'],
                element: lazyLoad(() => import('@/pages/cp-manager/scene-manage/detailsView')),
              },
              {
                path: 'cp-manager/scene-manage/details',
                label: '场景管理-基础信息-详情',
                role: ['scene_contract:edit', 'B00000012'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/scene-manage/details')),
              },
              {
                path: 'cp-manager/scene-admin/detailsView',
                label: '场景管理-后台配置',
                role: ['M00000008'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/scene-admin/detailsView')),
              },
              {
                path: 'cp-manager/scene-admin/details',
                label: '场景管理-后台配置-详情',
                role: ['scene_contract:edit', 'B00000012'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/scene-admin/details')),
              },
              {
                path: 'cp-manager/contract-business',
                label: '业务契约配置',
                role: ['M00000009'],
                element: lazyLoad(() => import('@/pages/cp-manager/contract-business')),
              },
              {
                path: 'cp-manager/contract-business/detailsView',
                label: '业务契约配置-查看',
                role: ['risk_contract:view', 'B00000016'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/contract-business/detailsView')),
              },
              {
                path: 'cp-manager/contract-business/details',
                label: '业务契约配置-详情',
                role: ['risk_contract:edit'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/contract-business/details')),
              },
              {
                path: 'cp-manager/attrbute-script',
                label: '标准属性管理',
                role: ['M00000010'],
                element: lazyLoad(() => import('@/pages/cp-manager/attrbute-script')),
              },
              {
                path: 'cp-manager/attrbute-script/detailsView',
                label: '标准属性管理-查看',
                role: ['standard_attribute:view', 'B00000019'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/attrbute-script/detailsView')),
              },
              {
                path: 'cp-manager/attrbute-script/details',
                label: '标准属性管理-详情',
                role: ['standard_attribute:edit', 'B00000020'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/attrbute-script/details')),
              },
              {
                path: 'cp-manager/attrbute-complex',
                label: '拼接属性管理',
                role: ['M00000011'],
                element: lazyLoad(() => import('@/pages/cp-manager/attrbute-complex')),
              },
              {
                path: 'cp-manager/attrbute-complex/detailsView',
                label: '拼接属性管理-查看',
                role: ['complex_attribute:view', 'B00000022'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/attrbute-complex/detailsView')),
              },
              {
                path: 'cp-manager/attrbute-complex/details',
                label: '拼接属性管理-详情',
                role: ['complex_attribute:edit', 'B00000023'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/attrbute-complex/details')),
              },
              {
                path: 'cp-manager/attrbute-system',
                label: '系统属性管理',
                role: ['M00000076'],
                element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system')),
              },
              {
                path: 'cp-manager/attrbute-system/detailsView',
                label: '系统属性管理-查看',
                role: ['system_attribute:view', 'B00000206'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system/detailsView')),
              },
              {
                path: 'cp-manager/attrbute-system/details',
                label: '系统属性管理-详情',
                role: ['system_attribute:view', 'B00000207'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/cp-manager/attrbute-system/details')),
              },
            ],
          },
          // {
          //   path: 'cp-manager/cp-info',
          //   label: '场景管理(旧)',
          //   role: ['scene_contract:view'],
          //   element: lazyLoad(() => import('@/pages/cp-manager/cp-info')),
          // },
          // {
          //   path: 'cp-manager/cp-info/details',
          //   label: '场景管理-详情(旧)',
          //   role: ['scene_contract:edit', 'scene_contract:view'],
          //   hidden: true,
          //   element: lazyLoad(() => import('@/pages/cp-manager/cp-info/details')),
          // },

          {
            path: 'cp-manager/attribute',
            label: '属性字典',
            role: ['M00000014'],
            element: lazyLoad(() => import('@/pages/cp-manager/attribute')),
          },
          {
            path: 'cp-manager/attribute/completion',
            label: '属性补齐',
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attr-completion')),
            role: ['feature_makeup:view', 'B00000036'],
          },
          {
            path: 'cp-manager/attribute/completion/details',
            label: '属性补齐编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attr-completion/details')),
            role: ['feature_makeup:edit', 'B00000037'],
          },
          {
            path: 'cp-manager/attribute/completion/detailsView',
            label: '属性补齐详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/attr-completion/detailsView')),
            role: ['feature_makeup:view', 'B00000036'],
          },
        ],
      },
      {
        icon: <MenuOutlined />,
        label: '模型管理',
        path: 'model-platform',
        role: ['P00000017'],
        children: [
          {
            path: 'model',
            label: '模型',
            role: ['M00000048'],
            element: lazyLoad(() => import('@/pages/model-platform/model')),
          },
          {
            path: 'model/details',
            label: '模型编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/model-platform/model/details')),
            role: ['nse_model:view', 'B00000097'],
          },
          {
            path: 'model/detailsView',
            label: '模型详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/model-platform/model/detailsView')),
            role: ['nse_model:view', 'B00000096'],
          },
          {
            path: 'model/auto-model-file',
            label: '自动迭代模型下载',
            hidden: true,
            element: lazyLoad(() => import('@/pages/model-platform/auto-model')),
            role: ['nse_model:view', 'B00000096'],
          },
          {
            path: 'model/uniform-model-file',
            label: '归一化模型历史版本下载',
            hidden: true,
            element: lazyLoad(() => import('@/pages/model-platform/uniform-model')),
            role: ['nse_model:view', 'B00000096'],
          },
          {
            path: 'model/history-model-file',
            label: '历史模型下载',
            element: lazyLoad(() => import('@/pages/model-platform/history-model')),
            role: ['M00000049'],
          },
        ],
      },
      {
        icon: <FunctionOutlined />,
        label: '特征平台',
        path: 'feature-manage',
        role: ['P00000025'],
        //role: ['nse_feature:view', 'P00000025','nse_feature_function:view', 'nse_data_view:view'],
        children: [
          {
            path: 'feature',
            label: '特征管理',
            // element: lazyLoad(<Feature />),
            element: lazyLoad(() => import('@/pages/feature-manage/feature')),
            role: ['M00000015'],
          },
          {
            path: 'rename',
            label: '特征批量替换列表',
            role: ['M00000016'],
            element: lazyLoad(() => import('@/pages/rename/feature')),
          },
          {
            path: 'rename/detailsView',
            label: '特征批量替换查看',
            role: ['B00000035'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/rename/feature/detailsView')),
          },
          {
            path: 'rename/details',
            label: '特征批量替换新增',
            role: ['nse_rename_task:view', 'B00000034'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/rename/feature/details')),
          },
          {
            path: 'feature/details',
            label: '特征编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/feature-manage/feature/details')),
            role: ['nse_feature:view', 'B00000031'],
          },
          {
            path: 'feature/detailsView',
            hidden: true,
            label: '特征详情',
            element: lazyLoad(() => import('@/pages/feature-manage/feature/detailsView')),
            role: ['B00000032'],
          },
          {
            path: 'feature/completion',
            label: '特征补齐',
            element: lazyLoad(() => import('@/pages/feature-manage/feature-completion')),
            role: ['feature_makeup:view', 'M00000017'],
          },
          {
            path: 'feature/completion/details',
            label: '特征补齐编辑',
            hidden: true,

            element: lazyLoad(() => import('@/pages/feature-manage/feature-completion/details')),
            role: ['feature_makeup:edit', 'B00000037'],
          },
          {
            path: 'feature/completion/detailsView',
            label: '特征补齐详情',
            hidden: true,

            element: lazyLoad(() =>
              import('@/pages/feature-manage/feature-completion/detailsView')
            ),
            role: ['feature_makeup:view', 'B00000036'],
          },
          {
            path: 'func',
            label: '函数管理',
            element: lazyLoad(() => import('@/pages/func')),
            role: ['M00000018'],
          },
          {
            path: 'func/details',
            label: '函数编辑',
            // element: <>函数详情</>,
            element: lazyLoad(() => import('@/pages/func/Detail')),
            hidden: true,
            role: ['nse_feature_function:view', 'B00000179'],
          },
          {
            path: 'func/detailsView',
            label: '函数详情',
            // element: <>函数详情</>,
            element: lazyLoad(() => import('@/pages/func/DetailsView')),
            hidden: true,
            role: ['nse_feature_function:view', 'B00000178'],
          },
          {
            path: 'data-view',
            label: '数据视图',
            element: lazyLoad(() => import('@/pages/feature-manage/data-view')),
            role: ['M00000019'],
          },
          {
            path: 'data-view/details',
            label: '数据视图编辑',
            hidden: true,

            element: lazyLoad(() => import('@/pages/feature-manage/data-view/details')),
            role: ['nse_data_view:view', 'B00000043'],
          },
          {
            path: 'data-view/detailsView',
            hidden: true,
            label: '数据视图详情',
            element: lazyLoad(() => import('@/pages/feature-manage/data-view/detailsView')),
            role: ['nse_data_view:view', 'B00000042'],
          },
          {
            path: 'blood-line/list',
            label: '血缘关系',
            element: lazyLoad(() => import('@/pages/feature-manage/blood-line/list')),
            role: ['M00000020'],
          },
          {
            path: 'data-blood/list',
            label: '数据血缘',
            element: lazyLoad(() => import('@/pages/feature-manage/data-blood/list')),
            role: ['M00000021'],
          },
          {
            path: 'feature-classify',
            label: '特征分类管理',
            element: lazyLoad(() => import('@/pages/feature-manage/feature-classify')),
            role: ['nse_feature:view', 'B00000032'],
          },
        ],
      },

      {
        icon: <BranchesOutlined />,
        path: '',
        key: 'strategy',
        label: '策略平台',
        role: ['P00000008'],
        children: [
          {
            label: '快速识别',
            role: ['P00000009'],
            path: '',
            key: 'fastIdentify',
            children: [
              {
                path: 'strategy-manage/rule-speed',
                label: '快速规则',
                role: ['M00000023'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-speed')),
              },
              {
                path: 'strategy-manage/rule-speed/detailsView',
                label: '快速规则查看',
                role: ['B00000183'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-speed/detailsView')),
              },
              {
                path: 'strategy-manage/rule-speed/details',
                label: '快速规则详情',
                role: ['nse_fast_rule:view', 'B00000181'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-speed/details')),
              },
            ],
          },
          {
            path: '',
            key: 'deep',
            label: '深度识别',
            role: ['P00000010'],
            children: [
              {
                path: 'flow/selector',
                label: '选择器',
                role: ['M00000024'],
                element: lazyLoad(() => import('@/pages/flow/selector')),
              },
              {
                path: 'flow/selector/detailsView',
                label: '选择器查看',
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/selector/detailsView')),
              },
              {
                path: 'flow/selector/details',
                label: '选择器详情',
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/selector/details')),
              },
              {
                path: 'flow/deciFlow',
                label: '主决策流',
                role: ['M00000057'],
                element: lazyLoad(() => import('@/pages/flow/deciFlow')),
              },
              {
                path: 'flow/deciFlow/detailsView',
                label: '主决策流查看',
                role: ['B00000114'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciFlow/detailsView')),
              },
              {
                path: 'flow/deciFlow/details',
                label: '主决策详情',
                role: ['nse_master_flow:view', 'B00000115'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciFlow/details')),
              },
              {
                path: 'flow/recognition',
                label: '识别子流',
                role: ['M00000025'],
                element: lazyLoad(() => import('@/pages/flow/recognition')),
              },
              {
                path: 'flow/recognition/detailsView',
                label: '识别子流查看',
                role: ['nse_identification_tree:view', 'B00000187'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/recognition/detailsView')),
              },
              {
                path: 'flow/recognition/details',
                label: '识别子流详情',
                role: ['nse_identification_tree:view', 'B00000041'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/recognition/details')),
              },
              {
                path: 'strategy-manage/rule-depths',
                label: '深度规则集',
                role: ['M00000026'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depths')),
              },
              {
                path: 'strategy-manage/rule-depths/detailsView',
                label: '深度规则集查看',
                role: ['nse_deep_rule_set:view', 'B00000045'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depths/detailsView')),
              },
              {
                path: 'strategy-manage/rule-depths/details',
                label: '深度规则集详情',
                role: ['nse_deep_rule_set:view', 'B00000044'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depths/details')),
              },
              {
                path: 'strategy-manage/rule-depth',
                label: '深度规则',
                role: ['M00000027'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depth')),
              },
              {
                path: 'strategy-manage/rule-depth/detailsView',
                label: '深度规则查看',
                role: ['nse_deep_rule:view', 'B00000047'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depth/detailsView')),
              },
              {
                path: 'strategy-manage/rule-depth/details',
                label: '深度规则详情',
                role: ['B00000048'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depth/details')),
              },
              {
                path: 'flow/deciTree',
                label: '决策子流',
                role: ['M00000028'],
                element: lazyLoad(() => import('@/pages/flow/deciTree')),
              },
              {
                path: 'flow/deciTree/detailsView',
                label: '决策子流查看',
                role: ['nse_decision_tree:view', 'B00000050'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciTree/detailsView')),
              },
              {
                path: 'flow/deciTree/details',
                label: '决策子流详情',
                role: ['nse_decision_tree:view', 'B00000051'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciTree/details')),
              },
              {
                path: 'flow/indicator/details',
                label: '指标规则详情',
                role: ['nse_decision_tree:view', 'B00000051'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/indicator/details')),
              },
              {
                path: 'flow/indicator/detailsView',
                label: '指标规则查看',
                role: ['B00000050'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/indicator/detailsView')),
              },
            ],
          },
          {
            label: '自定义决策',
            role: ['P00000011'],
            path: '',
            key: 'custom_decision',
            children: [
              {
                path: 'strategy-manage/custom-decision',
                label: '自定义决策结果',
                role: ['M00000029'],
                element: lazyLoad(() => import('@/pages/strategy-manage/custom-decision')),
              },
              {
                path: 'strategy-manage/custom-decision/detailsView',
                label: '自定义决策结果查看',
                role: ['custom_decision:view', 'B00000053'],
                hidden: true,
                element: lazyLoad(() =>
                  import('@/pages/strategy-manage/custom-decision/detailsView')
                ),
              },
              {
                path: 'strategy-manage/custom-decision/details',
                label: '自定义决策结果详情',
                role: ['custom_decision:view', 'B00000054'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/custom-decision/details')),
              },
            ],
          },
          {
            label: '后置路由',
            role: ['post_route:view', 'P00000012'],
            path: '',
            key: 'post-routing',
            children: [
              // 下线旧的后置路由
              {
                path: 'post-router',
                label: '后置路由规则(旧)',
                role: ['M00000030'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/post-routing')),
              },
              {
                path: 'post-router/details',
                label: '后置路由-详情',
                role: ['B00000056'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/post-routing/details')),
              },
              {
                path: 'post-routing',
                label: '后置路由规则',
                role: ['M00000030'],
                element: lazyLoad(() => import('@/pages/post-router')),
              },

              {
                path: 'post-routing/details',
                label: '后置路由-详情',
                role: ['B00000057'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/post-router/details')),
              },
              {
                path: 'post-routing/detailsView',
                label: '后置路由-详情',
                role: ['post_route:view', 'B00000056'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/post-router/detailsView')),
              },
            ],
          },

          {
            label: '公共配置',
            role: ['P00000013'],
            path: '',
            key: 'strategy-common',
            children: [
              {
                path: 'strategy-manage/decision-code',
                label: '决策码管理',
                role: ['M00000031'],
                element: lazyLoad(() => import('@/pages/strategy-manage/decision-code')),
              },

              {
                path: 'strategy-manage/rule-classify',
                label: '规则分类管理',
                role: ['M00000033'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-classify')),
              },
            ],
          },
          {
            label: '推送管理',
            role: ['P00000033'],
            path: '',
            key: 'push-manage',
            children: [
              {
                path: 'strategy-manage/push-config',
                label: 'Action推送配置',
                role: ['M00000093'],
                element: lazyLoad(() => import('@/pages/strategy-manage/push-config')),
              },
              {
                path: 'strategy-manage/push-config/detailsView',
                label: 'Action推送配置查看',
                role: ['B00000245'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/push-config/detailsView')),
              },
              {
                path: 'strategy-manage/push-config/details',
                label: 'Action推送配置详情',
                role: ['B00000246'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/push-config/details')),
              },
              {
                path: 'strategy-manage/push-action',
                label: '推送规则',
                role: ['M00000034'],
                element: lazyLoad(() => import('@/pages/strategy-manage/push-action')),
              },
              {
                path: 'strategy-manage/push-action/detailsView',
                label: '推送规则查看',

                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/push-action/detailsView')),
              },
              {
                path: 'strategy-manage/push-action/details',
                label: '推送规则详情',
                role: ['B00000068'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/push-action/details')),
              },
              // {
              //   path: 'strategy-manage/action',
              //   label: 'Action管理', 移动到管理平台
              //   role: ['M00000035'],
              //   element: lazyLoad(() => import('@/pages/strategy-manage/action')),
              // },
            ],
          },
          {
            path: 'strategy-manage/completion/rule',
            label: '补齐规则',
            // hidden: true,
            element: lazyLoad(() => import('@/pages/strategy-manage/completion-rule')),
            role: ['M00000089'],
          },
          {
            path: 'strategy-manage/completion/rule/details',
            label: '补齐规则编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/strategy-manage/completion-rule/details')),
            role: ['B00000268'],
          },
          {
            path: 'strategy-manage/completion/rule/detailsView',
            label: '补齐规则详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/strategy-manage/completion-rule/detailsView')),
            role: ['B00000267'],
          },
        ],
      },
      // {
      //   icon: <CheckSquareOutlined />,
      //   label: '旁路验证',
      //   path: 'bypass',
      //   role: ['P00000014'],
      //   children: [
      //     {
      //       path: 'toPublish',
      //       label: '待验证清单',
      //       role: ['M00000036'],
      //       element: lazyLoad(() => import('@/pages/publish/toPublish')),
      //     },
      //     {
      //       path: 'task',
      //       label: '旁路验证任务',
      //       role: ['M00000036'],
      //       element: lazyLoad(() => import('@/pages/publish/list/list')),
      //     },
      //     // {
      //     //   path: 'list',
      //     //   label: '旁路验证记录',
      //     //   role: ['M00000036'],
      //     //   element: lazyLoad(() => import('@/pages/publish/list/list')),
      //     // },
      //     // {
      //     //   path: 'bypass-verify',
      //     //   label: '旁路验证',
      //     //   role: ['M00000036'],
      //     //   element: lazyLoad(() => import('@/pages/tool/BypassVerify')),
      //     // },
      //   ],
      // },
      {
        icon: <SendOutlined />,
        label: '发布管理',
        path: '',
        role: ['P00000015'],
        children: [
          {
            path: 'bypass/toPublish',
            label: '待验证清单',
            role: ['M00000036'],
            element: lazyLoad(() => import('@/pages/publish/toPublish')),
          },
          {
            path: 'bypass/task',
            label: '旁路验证任务',
            role: ['M00000036'],
            element: lazyLoad(() => import('@/pages/publish/list/list')),
          },
          // {
          //   path: 'toOnline',
          //   label: '待上线',
          //   role: ['M00000041'],
          //   element: lazyLoad(() => import('@/pages/publish/release')),
          // },
          {
            path: 'publish/approve',
            label: '待审核',
            role: ['M00000042'],
            element: lazyLoad(() => import('@/pages/publish/approve')),
          },
          {
            path: 'publish/release',
            label: '待发布',
            role: ['M00000043'],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },
          {
            path: 'publish/releaseHis',
            label: '发布历史',
            role: ['M00000043'],
            element: lazyLoad(() => import('@/pages/publish/release')),
          },
          {
            path: 'publish/history',
            label: '发布历史(策略维度)',
            role: ['M00000044'],
            element: lazyLoad(() => import('@/pages/publish/history/history')),
          },
          {
            path: 'publish/report',
            label: '旁路报告',
            // role: ['B00000081'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/publish/report')),
          },
        ],
      },
      {
        icon: <WarningOutlined />,
        label: '监控中心',
        path: 'monitor-center',
        // role: '',
        children: [
          {
            path: 'scenes',
            label: '场景监控',
            //role: [],
            hidden: true,
            element: <>属性字典</>,
          },
        ],
      },
      {
        icon: <TabletOutlined />,
        label: '在线数据产品',
        path: '',
        key: 'data-product',
        role: ['P00000026'],
        children: [
          {
            path: 'decision-table',
            label: '决策表管理',
            role: ['M00000050'],
            element: lazyLoad(() => import('@/pages/decision-table')),
          },
          {
            path: 'decision-table/detailsView',
            label: '决策表查看',
            role: ['nse_decision_table:view', 'B00000101'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/decision-table/detailsView')),
          },
          {
            path: 'decision-table/details',
            label: '决策表详情',
            role: ['nse_decision_table:view', 'B00000102'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/decision-table/details')),
          },
          {
            path: 'decision-table/data-config',
            label: '决策表数据配置',
            role: ['nse_decision_table:view', 'B00000101'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/decision-table/data-config')),
          },
          {
            path: 'counter',
            label: 'counter流量统计',
            role: ['M00000069'],
            element: lazyLoad(() => import('@/pages/counter')),
          },
          {
            path: 'counter/details',
            label: 'counter流量统计-查看',
            role: ['M00000069'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/counter/details')),
          },
          {
            path: 'counter/detailsView',
            label: 'counter流量统计-详情',
            role: ['counter_data_flow:view', 'B00000164'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/counter/detailsView')),
          },
          {
            path: 'counter/query',
            label: 'counter流量统计-实时查询',
            role: ['counter_data_flow:view', 'B00000164'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/counter/query')),
          },
          {
            path: 'counter/verify',
            label: 'counter流量统计-验证',
            role: ['counter_data_flow:view', 'B00000164'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/counter/verify')),
          },
          // nse名单库
          {
            label: '名单库管理',
            path: '',
            key: 'bwlist',
            role: ['P00000027'],
            children: [
              {
                path: 'bwlist/queryBwList',
                label: '名单查询',
                role: ['M00000074'],
                element: lazyLoad(() => import('@/pages/nse/bwlist/queryBwList')),
              },
              {
                path: 'bwlist/bwlist',
                label: '名单库定义',
                role: ['M00000072'],
                element: lazyLoad(() => import('@/pages/nse/bwlist/bwlist')),
              },
              {
                path: 'bwlist/bwlist/edit',
                label: '名单库编辑',
                hidden: true,
                element: lazyLoad(() => import('@/pages/nse/bwlist/bwlist/edit')),
              },
              {
                path: 'bwlist/queryScenes',
                label: '服务场景配置',
                role: ['M00000073'],
                element: lazyLoad(() => import('@/pages/nse/bwlist/queryScenes')),
              },
              {
                path: 'bwlist/queryLog',
                label: '名单库日志查询',
                role: ['M00000075'],
                element: lazyLoad(() => import('@/pages/nse/bwlist/queryLog')),
              },
              {
                path: 'bwgraph',
                label: '名单图谱',
                hidden: true,
                element: lazyLoad(() => import('@/pages/bwgraph')),
              },
            ],
          },
          {
            path: 'cp-manager/data-merge',
            label: '数据合并',
            role: ['M00000013'],
            element: lazyLoad(() => import('@/pages/cp-manager/data-merge')),
          },
          {
            path: 'cp-manager/data-merge/detailsView',
            label: '数据合并-查看',
            role: ['B00000025'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/data-merge/detailsView')),
          },
          {
            path: 'cp-manager/data-merge/details',
            label: '数据合并-详情',
            role: ['nse_merge_data:edit', 'B00000026'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/data-merge/details')),
          },
          {
            path: 'wide-table',
            label: '实时宽表',
            role: ['M00000085'],
            element: lazyLoad(() => import('@/pages/wide-table')),
          },
          {
            path: 'wide-table/detailsView',
            label: '实时宽表查看',
            role: ['B00000261'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/wide-table/detailsView')),
          },
          {
            path: 'wide-table/details',
            label: '实时宽表详情',
            role: ['B00000262'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/wide-table/details')),
          },
          {
            path: 'wide-table/data-config',
            label: '实时宽表数据配置',
            role: ['M00000086'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/wide-table/data-config.jsx')),
          },
        ],
      },

      {
        icon: <ToolOutlined />,
        label: '通用工具',
        path: 'tool',
        role: ['P00000020'],
        children: [
          {
            path: 'strategy-common',
            label: '规则查询',
            role: ['M00000060'],
            element: lazyLoad(() => import('@/pages/tool/RuleQuery')),
          },
          // {
          //   path: 'tool/agg-list',
          //   label: '事件聚合查询',
          //   role: ['agg_query:view', 'agg_query_bypass:view'],
          //   element: lazyLoad(() => import('@/pages/tool/agg-list')),
          // },
          // {
          //   path: 'scenes-switch',
          //   label: '场景切流配置',
          //   role: ['scenes_switch_config:view'],
          //   element: lazyLoad(() => import('@/pages/tool/ScenesSwitch'))
          // },
          // {
          //   path: 'feature-query',
          //   label: '特征查询',
          //   role: ['nse_tool_feature_search:view'],
          //   element: lazyLoad(() => import('@/pages/tool/FeatureQuery')),
          // },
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
          {
            path: 'feature-commontool',
            label: '特征(不分风险域)',
            role: ['M00000065'],
            element: lazyLoad(() => import('@/pages/tool/feature-commontool')),
          },
        ],
      },
      {
        icon: <AimOutlined />,
        label: '基础配置',
        role: ['administrator', 'P00000030'],
        path: '',
        key: 'basicconfig',
        children: [
          {
            path: 'basicconfig/event/polymers',
            label: '事件聚合配置',
            role: ['administrator', 'M00000004'],
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers')),
          },
          {
            path: 'basicconfig/event/polymers/details',
            label: '事件聚合配置-详情',
            role: ['administrator', 'B00000005'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers/Detail')),
          },
          {
            path: 'distributionPolicy/list',
            label: '数据分发策略',
            role: ['administrator', 'M00000003'],
            element: lazyLoad(() => import('@/pages/distributionPolicy/list')),
          },
          {
            path: '/distributionPolicy/details',
            label: '数据分发策略详情',
            // role: [],
            hidden: true,
            element: lazyLoad(() => import('@/pages/distributionPolicy/details')),
          },
          {
            path: 'basicconfig/eventpoint',
            label: '接入点管理',
            role: ['administrator', 'M00000005'],
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/eventpoint')),
          },
          {
            path: 'basicconfig/detail',
            label: '接入点管理-详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/detail')),
          },
          {
            path: 'basicconfig/eventpoint/more',
            label: '接入点配置',
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/more')),
          },
          {
            path: 'basicconfig/editNormalizeRule',
            label: '接入点数据标准化规则',
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/editNormalizeRule')),
          },
          {
            path: 'basicconfig/actionlog',
            label: '接入配置操作日志',
            role: ['administrator', 'M00000005'],
            element: lazyLoad(() => import('@/pages/basicconfig/actionlog/actionlog')),
          },
          {
            path: 'basicconfig/biz',
            label: '业务线',
            role: ['administrator', 'M00000077'],
            element: lazyLoad(() => import('@/pages/basicconfig/biz/biz')),
          },

          {
            path: 'risk/domain',
            label: '风险域管理',
            element: lazyLoad(() => import('@/pages/basicconfig/riskDomain')),
            role: ['administrator', 'M00000088'],
          },
          {
            path: 'strategy-manage/decision-point',
            label: '决策分管理',
            role: ['M00000032'],
            element: lazyLoad(() => import('@/pages/strategy-manage/decision-point')),
          },
        ],
      },
      {
        icon: <BankOutlined />,
        label: '异步风控引擎',
        path: '',
        role: ['P00000028'],
        key: 'syncrisk',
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
        icon: <BankOutlined />,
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
        path: '',
        key: 'permission-manage',
        role: ['administrator', 'P00000029'],
        icon: <UsergroupAddOutlined />,
        label: '权限管理',
        children: [
          {
            path: 'accessManage/accessGroup',
            label: '权限组管理',
            role: ['administrator', 'M00000082'],
            element: lazyLoad(() => import('@/pages/access-manage/access-group')),
          },

          {
            path: 'accessGroup/edit',
            label: '权限组管理|编辑',
            hidden: true,
            role: ['administrator', 'M00000082'],
            // role: 'nse_auth_mnt:role',
            element: lazyLoad(() => import('@/pages/access-manage/access-group/detail.jsx')),
          },
          {
            path: 'accessManage/roleList',
            label: '角色管理',
            role: ['administrator', 'M00000081'],
            // element: lazyLoad(() => import('@/pages/perm')),
            element: lazyLoad(() => import('@/pages/access-manage/role-manage')),
          },
          {
            path: 'accessManage/roleList/edit',
            label: '角色编辑',
            hidden: true,
            role: ['administrator', 'B00000221'],
            // element: lazyLoad(() => import('@/pages/perm')),
            element: lazyLoad(() => import('@/pages/access-manage/role-manage/detail.jsx')),
          },

          {
            path: 'access-manage/user-manage',
            label: '用户管理',
            role: ['administrator', 'M00000080'],
            // element: lazyLoad(() => import('@/pages/user')),
            element: lazyLoad(() => import('@/pages/access-manage/user-manage')),
          },
          {
            path: 'access-manage/user-manage/edit',
            label: '用户编辑',
            hidden: true,
            role: ['administrator', 'B00000218'],
            element: lazyLoad(() => import('@/pages/access-manage/user-manage/detail.jsx')),
          },
          {
            path: ':tenantId',
            label: '用户权限申请',
            hidden: true,
            // role: 'nse_auth_mnt:user_mnt',
            element: lazyLoad(() => import('@/pages/access-manage/user-manage/detail.jsx')),
          },
          {
            path: 'access-manage/access-log',
            label: '操作日志',
            element: lazyLoad(() => import('@/pages/access-manage/access-log/log.jsx')),
            role: ['administrator', 'M00000083'],
            // element: lazyLoad(() => import('@/pages/user/log')),
          },

          {
            path: 'user/profile',
            label: '个人中心',
            hidden: true,
            element: lazyLoad(() => import('@/pages/user/profile')),
          },

          // {
          //   path: 'user/edit',
          //   label: '用户编辑',
          //   hidden: true,
          //   role: 'nse_auth_mnt:user_mnt',
          //   element: lazyLoad(() => import('@/pages/user/detail')),
          // },

          // {
          //   path: 'role',
          //   label: '角色管理旧',
          //   //role: 'nse_auth_mnt:role',
          //   element: lazyLoad(() => import('@/pages/perm')),

          // },
          // {
          //   path: 'role/edit',
          //   label: '角色编辑（旧）',
          //   hidden: true,
          //   role: 'nse_auth_mnt:role',
          //   element: lazyLoad(() => import('@/pages/perm/detail')),
          // },
        ],
      },
      {
        path: '',
        key: 'approval-center',
        role: ['notBlankUser'],
        icon: <UsergroupAddOutlined />,
        // hidden: true,
        label: '审批中心',
        children: [
          {
            path: 'approval/permission/application',
            label: '权限申请',
            // role: ['administrator', 'M00000082'],
            element: lazyLoad(() => import('@/pages/approve-center/permission-application')),
          },

          {
            path: 'approval/personal/application',
            label: '我的申请',
            // role: ['administrator', 'M00000081'],
            // element: lazyLoad(() => import('@/pages/perm')),
            element: lazyLoad(() => import('@/pages/approve-center/my-application')),
          },

          {
            path: 'approval/personal/approvals',
            label: '我的审批',
            // role: ['administrator', 'M00000080'],
            // element: lazyLoad(() => import('@/pages/user')),
            element: lazyLoad(() => import('@/pages/approve-center/my-approves')),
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
    ],
  },
]
export default nseRouteList
