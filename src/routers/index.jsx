import ErrorBoundary from '@/components/ErrorBoundary'
import Loading from '@/components/Loading'
import LayoutPage from '@/layout'
import { getEnv, platform, platformEnum } from '@/utils'
import {
  AimOutlined,
  BranchesOutlined,
  DotChartOutlined,
  FunctionOutlined,
  MacCommandOutlined,
  MenuOutlined,
  SendOutlined,
  CheckSquareOutlined,
  TabletOutlined,
  ToolOutlined,
  UsergroupAddOutlined,
  WarningOutlined,
  FileMarkdownOutlined,
  MonitorOutlined,
} from '@ant-design/icons'
import { Spin } from 'antd'
import React, { lazy, Suspense } from 'react'
import { useRoutes } from 'react-router-dom'

const lazyLoad = (path) => {
  const Component = lazy(path)
  return (
    <Suspense
      fallback={
        <>
          <Loading />
          <div className="inline-grid	 justify-items-center items-center	h-full w-full text-center">
            <Spin size="large"></Spin>
          </div>
        </>
      }>
      {/* {children} */}
      <ErrorBoundary>
        <Component />
      </ErrorBoundary>
    </Suspense>
  )
}
const routeListVL = [
  {
    path: '',
    element: <LayoutPage />,
    children: [
      {
        path: '/',
        element: lazyLoad(() => import('@/pages/index')),
        hidden: true,
      },
      {
        path: 'event-query',
        label: '事件查询',
        role: ['risk_event:view', 'risk_event_bypass:view'],
        icon: <MacCommandOutlined />,
        element: lazyLoad(() => import('@/pages/eventQuery')),
      },
      {
        path: 'event-query/detailsView',
        label: '事件查询详情',
        role: ['risk_event:view', 'risk_event_bypass:view'],
        hidden: true,
        element: lazyLoad(() => import('@/pages/eventQuery/details')),
      },
      {
        key: 'fact-monitor',
        icon: <MonitorOutlined />,
        label: '业务监控',
        role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
        path: '',
        children: [
          {
            path: 'fact-monitor/dashboard',
            label: '我的关注',
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
            element: lazyLoad(() => import('@/pages/fact-monitor/dashboard')),
            // element: <Dashboard />,
          },
          {
            path: 'fact-monitor/definition',
            label: '业务监控',
            element: lazyLoad(() => import('@/pages/fact-monitor/definition')),
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
          },

          {
            path: 'fact-monitor/dashboard/graph',
            label: '业务监控-图表',
            element: lazyLoad(() => import('@/pages/fact-monitor/dashboard/graph')),
            hidden: true,
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
          },
          {
            path: 'fact-monitor/definition/details',
            label: '业务监控-详情',
            element: lazyLoad(() => import('@/pages/fact-monitor/definition/details')),
            hidden: true,
            role: ['biz_monitor:edit'],
          },
          {
            path: 'fact-monitor/dashboard/manager',
            element: lazyLoad(() => import('@/pages/fact-monitor/dashboard/manager')),
            label: '管理仪表盘',
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
          },
          {
            path: 'fact-monitor/alert-log',
            element: lazyLoad(() => import('@/pages/fact-monitor/alert-log')),
            label: '告警日志',
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
          },
        ],
      },
      {
        icon: <MenuOutlined />,
        label: '场景契约管理',
        path: 'cp-manager',
        role: ['scene_contract:view', 'attribute_dict:view'],
        children: [
          {
            path: 'cp-info',
            label: '场景契约',
            role: ['scene_contract:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/cp-info')),
          },
          {
            path: 'cp-info/details',
            label: '场景契约详情',
            role: ['scene_contract:edit', 'scene_contract:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/cp-info/details')),
          },
          {
            path: 'attribute',
            label: '属性字典',
            role: ['attribute_dict:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/attribute')),
          },
        ],
      },
      {
        icon: <MenuOutlined />,
        label: '模型管理',
        path: 'model-platform',
        role: ['nse_model:view'],
        children: [
          {
            path: 'model',
            label: '模型',
            role: ['nse_model:view'],
            element: lazyLoad(() => import('@/pages/model-platform/model')),
          },
          {
            path: 'model/details',
            label: '模型编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/model-platform/model/details')),
            role: ['nse_model:view'],
          },
          {
            path: 'model/detailsView',
            label: '模型详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/model-platform/model/detailsView')),
            role: ['nse_model:view'],
          },
        ],
      },
      {
        icon: <FunctionOutlined />,
        label: '特征平台',
        path: 'feature-manage',
        //role: ['nse_feature:view', 'nse_feature_function:view', 'nse_data_view:view'],
        children: [
          {
            path: 'feature',
            label: '特征管理',
            // element: lazyLoad(<Feature />),
            element: lazyLoad(() => import('@/pages/feature-manage/feature')),
            role: ['nse_feature:view'],
          },
          {
            path: 'feature/details',
            label: '特征编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/feature-manage/feature/details')),
            role: ['nse_feature:edit'],
          },
          {
            path: 'feature/detailsView',
            hidden: true,
            label: '特征详情',
            element: lazyLoad(() => import('@/pages/feature-manage/feature/detailsView')),
            role: ['nse_feature:view'],
          },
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
          {
            path: 'blood-line/list',
            label: '血缘关系',
            element: lazyLoad(() => import('@/pages/feature-manage/blood-line/list')),
            role: ['nse_feature:view', 'nse_feature_function:view', 'nse_data_view:view'],
          },
          {
            path: 'feature-classify',
            label: '特征分类管理',
            element: lazyLoad(() => import('@/pages/feature-manage/feature-classify')),
            role: ['nse_feature:view'],
          },
        ],
      },

      {
        icon: <BranchesOutlined />,
        path: '',
        key: 'strategy',
        label: '策略平台',
        role: [
          'nse_fast_rule:view',
          'nse_deep_rule:view',
          'nse_deep_rule_set:view',
          'custom_decision:view',
          'decision_code:view',
          'rule_category:view',
          'nse_flow_selector:view',
          'nse_master_flow:view',
          'nse_decision_tree:view',
          'nse_identification_tree:view',
        ],
        children: [
          {
            label: '快速识别',
            role: ['nse_fast_rule:view'],
            path: '',
            key: 'fastIdentify',
            children: [
              {
                path: 'strategy-manage/rule-speed',
                label: '快速规则',
                role: ['nse_fast_rule:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-speed')),
              },
              {
                path: 'strategy-manage/rule-speed/detailsView',
                label: '快速规则查看',
                role: ['nse_fast_rule:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-speed/detailsView')),
              },
              {
                path: 'strategy-manage/rule-speed/details',
                label: '快速规则详情',
                role: ['nse_fast_rule:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-speed/details')),
              },
            ],
          },
          {
            path: '',
            key: 'deep',
            label: '深度识别',
            role: [
              'nse_deep_rule:view',
              'nse_deep_rule_set:view',
              'nse_flow_selector:view',
              'nse_master_flow:view',
              'nse_decision_tree:view',
              'nse_identification_tree:view',
            ],
            children: [
              {
                path: 'flow/selector',
                label: '选择器',
                role: ['nse_flow_selector:view'],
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
                role: ['nse_master_flow:view'],
                element: lazyLoad(() => import('@/pages/flow/deciFlow')),
              },
              {
                path: 'flow/deciFlow/detailsView',
                label: '主决策流查看',
                role: ['nse_master_flow:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciFlow/detailsView')),
              },
              {
                path: 'flow/deciFlow/details',
                label: '主决策详情',
                role: ['nse_master_flow:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciFlow/details')),
              },
              {
                path: 'flow/recognition',
                label: '识别子流',
                role: ['nse_identification_tree:view'],
                element: lazyLoad(() => import('@/pages/flow/recognition')),
              },
              {
                path: 'flow/recognition/detailsView',
                label: '识别子流查看',
                role: ['nse_identification_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/recognition/detailsView')),
              },
              {
                path: 'flow/recognition/details',
                label: '识别子流详情',
                role: ['nse_identification_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/recognition/details')),
              },
              {
                path: 'strategy-manage/rule-depths',
                label: '深度规则集',
                role: ['nse_deep_rule_set:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depths')),
              },
              {
                path: 'strategy-manage/rule-depths/detailsView',
                label: '深度规则集查看',
                role: ['nse_deep_rule_set:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depths/detailsView')),
              },
              {
                path: 'strategy-manage/rule-depths/details',
                label: '深度规则集详情',
                role: ['nse_deep_rule_set:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depths/details')),
              },
              {
                path: 'strategy-manage/rule-depth',
                label: '深度规则',
                role: ['nse_deep_rule:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depth')),
              },
              {
                path: 'strategy-manage/rule-depth/detailsView',
                label: '深度规则查看',
                role: ['nse_deep_rule:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depth/detailsView')),
              },
              {
                path: 'strategy-manage/rule-depth/details',
                label: '深度规则详情',
                role: ['nse_deep_rule:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depth/details')),
              },
              {
                path: 'flow/deciTree',
                label: '决策子流',
                role: ['nse_decision_tree:view'],
                element: lazyLoad(() => import('@/pages/flow/deciTree')),
              },
              {
                path: 'flow/deciTree/detailsView',
                label: '决策子流查看',
                role: ['nse_decision_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciTree/detailsView')),
              },
              {
                path: 'flow/deciTree/details',
                label: '决策子流详情',
                role: ['nse_decision_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciTree/details')),
              },
              {
                path: 'flow/indicator/details',
                label: '指标规则详情',
                role: ['nse_decision_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/indicator/details')),
              },
              {
                path: 'flow/indicator/detailsView',
                label: '指标规则查看',
                role: ['nse_identification_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/indicator/detailsView')),
              },
            ],
          },
          {
            label: '自定义决策',
            role: ['custom_decision:view'],
            path: '',
            key: 'custom_decision',
            children: [
              {
                path: 'strategy-manage/custom-decision',
                label: '自定义决策结果',
                role: ['custom_decision:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/custom-decision')),
              },
              {
                path: 'strategy-manage/custom-decision/detailsView',
                label: '自定义决策结果查看',
                role: ['custom_decision:view'],
                hidden: true,
                element: lazyLoad(() =>
                  import('@/pages/strategy-manage/custom-decision/detailsView')
                ),
              },
              {
                path: 'strategy-manage/custom-decision/details',
                label: '自定义决策结果详情',
                role: ['custom_decision:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/custom-decision/details')),
              },
            ],
          },
          {
            label: '后置路由',
            role: ['post_route:view'],
            path: '',
            key: 'post-routing',
            children: [
              {
                path: 'post-routing',
                label: '后置路由规则',
                role: ['post_route:view'],
                hidden: platform !== platformEnum.SC,
                element: lazyLoad(() => import('@/pages/post-routing')),
              },
              {
                path: 'post-routing/details',
                label: '后置路由-详情',
                role: ['post_route:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/post-routing/details')),
              },
            ],
          },

          {
            label: '公共配置',
            role: ['decision_code:view', 'nse_rule_action:view'],
            path: '',
            key: 'strategy-common',
            children: [
              {
                path: 'strategy-manage/decision-code',
                label: '决策码管理',
                role: ['decision_code:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/decision-code')),
              },
              {
                path: 'strategy-manage/rule-classify',
                label: '规则分类管理',
                role: ['rule_category:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-classify')),
              },
              // {
              //   path: 'strategy-manage/action',
              //   label: 'Action管理',
              //   role: ['nse_rule_action:view'],
              //   element: lazyLoad(() => import('@/pages/strategy-manage/action'))
              // },
            ],
          },
        ],
      },
      {
        icon: <FileMarkdownOutlined />,
        label: '名单库管理',
        path: '',
        key: 'bwlist',
        hidden: getEnv() == 'pro',
        role: ['bwlist_detail:view', 'list_library:view'],
        children: [
          {
            path: 'bwlist/queryBwList',
            label: '名单查询',
            element: lazyLoad(() => import('@/pages/bwlist/queryBwList')),
          },
          {
            path: 'bwlist/bwlist',
            label: '名单库定义',
            element: lazyLoad(() => import('@/pages/bwlist/bwList')),
          },
          {
            path: 'bwlist/queryScenes',
            label: '服务场景配置',
            element: lazyLoad(() => import('@/pages/bwlist/queryScenes')),
          },
          {
            path: 'bwlist/queryLog',
            label: '名单库日志查询',
            element: lazyLoad(() => import('@/pages/bwlist/queryLog')),
          },
          {
            path: 'list-rule',
            label: '名单库规则配置',
            element: lazyLoad(() => import('@/pages/list-rule')),
          },
          {
            path: 'list-rule/detailsView',
            label: '名单库规则查看',
            hidden: true,
            element: lazyLoad(() => import('@/pages/list-rule/detailsView')),
          },
          {
            path: 'list-rule/details',
            label: '名单库规则编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/list-rule/details')),
          },
          {
            path: 'list-rule/history',
            label: '名单规则发布历史',
            element: lazyLoad(() => import('@/pages/list-rule/history')),
          },
          {
            path: 'bwlist/log',
            label: '名单更新日志',
            element: lazyLoad(() => import('@/pages/bwlist/log')),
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
          {
            path: 'report',
            label: '旁路报告',
            role: ['release_bypass_report:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/publish/report')),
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
            path: 'history',
            label: '发布历史(策略维度)',
            role: ['release_order_history:view'],
            element: lazyLoad(() => import('@/pages/publish/history/history')),
          },
          // {
          //   path: 'list',
          //   label: '发布单',
          //   role: ['release_order_list:view'],
          //   element: lazyLoad(() => import('@/pages/publish/list/list')),
          // },
          // {
          //   path: 'approve',
          //   label: '待审核',
          //   role: ['release_order_wait_apply:view'],
          //   element: lazyLoad(() => import('@/pages/publish/approve')),
          // },
          // {
          //   path: 'history',
          //   label: '发布历史',
          //   role: ['release_order_history:view'],
          //   element: lazyLoad(() => import('@/pages/publish/history/history')),
          // },
          {
            path: 'report',
            label: '旁路报告',
            role: ['release_bypass_report:view'],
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
            role: [],
            element: <>属性字典</>,
          },
        ],
      },
      {
        icon: <TabletOutlined />,
        label: '在线数据产品',
        path: '',
        key: 'data-product',
        role: ['counter_data_flow:view', 'nse_decision_table:view'],
        children: [
          {
            path: 'decision-table',
            label: '决策表管理',
            role: ['nse_decision_table:view'],
            element: lazyLoad(() => import('@/pages/decision-table')),
          },
          {
            path: 'decision-table/detailsView',
            label: '决策表查看',
            role: ['nse_decision_table:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/decision-table/detailsView')),
          },
          {
            path: 'decision-table/details',
            label: '决策表详情',
            role: ['nse_decision_table:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/decision-table/details')),
          },
          {
            path: 'decision-table/data-config',
            label: '决策表数据配置',
            role: ['nse_decision_table:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/decision-table/data-config')),
          },
        ],
      },

      {
        icon: <ToolOutlined />,
        label: '通用工具',
        path: 'tool',
        role: ['system_tools_d:view'],
        children: [
          {
            path: 'strategy-common',
            label: '规则查询',
            role: ['system_tools_d:view'],
            element: lazyLoad(() => import('@/pages/tool/RuleQuery')),
          },
          // {
          //   path: 'scenes-switch',
          //   label: '场景切流配置',
          //   role: ['scenes_switch_config:view'],
          //   element: lazyLoad(() => import('@/pages/tool/ScenesSwitch'))
          // },
          {
            path: 'feature-query',
            label: '特征查询',
            role: ['nse_tool_feature_search:view'],
            element: lazyLoad(() => import('@/pages/tool/FeatureQuery')),
          },
          {
            path: 'agg-list',
            label: '事件聚合查询',
            role: ['agg_query:view', 'agg_query_bypass:view'],
            element: lazyLoad(() => import('@/pages/tool/agg-list')),
          },
        ],
      },
      {
        icon: <AimOutlined />,
        label: '基础配置',
        // role: ['base_configs:view'],
        path: 'basicconfig',
        children: [
          {
            path: 'event/polymers',
            label: '事件聚合配置',
            role: ['agg_query:config'],
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers')),
          },
          {
            path: 'event/polymers/details',
            label: '事件聚合配置-详情',
            role: ['agg_query:config'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers/Detail')),
          },
          {
            path: 'eventpoint',
            label: '接入点管理',
            role: ['base_configs:view'],
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/eventpoint')),
          },
          {
            path: 'detail',
            label: '接入点管理-详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/detail')),
          },
          {
            path: 'eventpoint/more',
            label: '接入点配置',
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/more')),
          },
          {
            path: 'editNormalizeRule',
            label: '接入点数据标准化规则',
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/editNormalizeRule')),
          },
          {
            path: 'actionlog',
            label: '接入配置操作日志',
            role: ['base_configs:view'],
            element: lazyLoad(() => import('@/pages/basicconfig/actionlog/actionlog')),
          },
        ],
      },
      {
        icon: <DotChartOutlined />,
        label: '数据分发策略',
        path: 'distributionPolicy',
        // role: [],
        children: [
          {
            path: 'list',
            label: '数据分发策略',
            role: ['data_dispatcher:view'],
            element: lazyLoad(() => import('@/pages/distributionPolicy/list')),
          },
          {
            path: 'details',
            label: '数据分发策略详情',
            // role: [],
            hidden: true,
            element: lazyLoad(() => import('@/pages/distributionPolicy/details')),
          },
        ],
      },
      {
        icon: <DotChartOutlined />,
        label: '异步风控引擎',
        path: '',
        role: [],
        children: [
          {
            path: 'asyncrisk/executeLog',
            label: '执行日志查询',
            role: ['async_risk_task:view'],
            element: lazyLoad(() => import('@/pages/asyncrisk/executeLog')),
          },
          {
            path: 'asyncrisk/hangupTask',
            label: '挂起任务查询',
            role: ['async_risk_handle_up:view'],
            element: lazyLoad(() => import('@/pages/asyncrisk/hangupTask')),
          },
        ],
      },
      {
        path: '',
        key: 'permission-manage',
        role: 'nse_auth_mnt:user_mnt',
        icon: <UsergroupAddOutlined />,
        label: '权限管理',
        children: [
          {
            path: 'user',
            label: '用户管理',
            role: 'nse_auth_mnt:user_mnt',
            element: lazyLoad(() => import('@/pages/user')),
          },
          {
            path: 'user/profile',
            label: '个人中心',
            hidden: true,
            element: lazyLoad(() => import('@/pages/user/profile')),
          },
          {
            path: 'user/edit',
            label: '用户编辑',
            hidden: true,
            role: 'nse_auth_mnt:user_mnt',
            element: lazyLoad(() => import('@/pages/user/detail')),
          },
          {
            path: 'permission',
            label: '角色管理',
            role: 'nse_auth_mnt:role',
            element: lazyLoad(() => import('@/pages/perm')),
          },
          {
            path: 'user/log',
            label: '操作日志',
            role: 'nse_auth_mnt_log:view',
            element: lazyLoad(() => import('@/pages/user/log')),
          },
          {
            path: 'permission/edit',
            label: '角色编辑',
            hidden: true,
            role: 'nse_auth_mnt:role',
            element: lazyLoad(() => import('@/pages/perm/detail')),
          },
          // {
          //   path: 'email',
          //   label: '邮件组管理',
          //   role: 'administrator',
          //   element: lazyLoad(<Email />),
          // },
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

const routeListNSE = [
  {
    path: '',
    element: <LayoutPage />,
    children: [
      {
        path: '/',
        element: lazyLoad(() => import('@/pages/index')),
        hidden: true,
      },
      {
        path: 'event-query',
        label: '事件查询',
        role: ['risk_event:view', 'risk_event_bypass:view'],
        icon: <MacCommandOutlined />,
        element: lazyLoad(() => import('@/pages/eventQuery')),
      },
      {
        path: 'event-query/detailsView',
        label: '事件查询详情',
        role: ['risk_event:view', 'risk_event_bypass:view'],
        hidden: true,
        element: lazyLoad(() => import('@/pages/eventQuery/details')),
      },
      {
        key: 'fact-monitor',
        icon: <MonitorOutlined />,
        label: '业务监控',
        role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
        path: '',
        children: [
          {
            path: 'fact-monitor/dashboard',
            label: '我的关注',
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
            element: lazyLoad(() => import('@/pages/fact-monitor/dashboard')),
            // element: <Dashboard />,
          },
          {
            path: 'fact-monitor/definition',
            label: '业务监控',
            element: lazyLoad(() => import('@/pages/fact-monitor/definition')),
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
          },

          {
            path: 'fact-monitor/dashboard/graph',
            label: '业务监控-图表',
            element: lazyLoad(() => import('@/pages/fact-monitor/dashboard/graph')),
            hidden: true,
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
          },
          {
            path: 'fact-monitor/definition/details',
            label: '业务监控-详情',
            element: lazyLoad(() => import('@/pages/fact-monitor/definition/details')),
            hidden: true,
            role: ['biz_monitor:edit'],
          },
          {
            path: 'fact-monitor/dashboard/manager',
            element: lazyLoad(() => import('@/pages/fact-monitor/dashboard/manager')),
            label: '管理仪表盘',
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
          },
          {
            path: 'fact-monitor/alert-log',
            element: lazyLoad(() => import('@/pages/fact-monitor/alert-log')),
            label: '告警日志',
            role: ['biz_monitor:view', 'biz_monitor_bypass:view'],
          },
        ],
      },
      {
        icon: <MenuOutlined />,
        label: '场景契约管理',
        path: 'cp-manager',
        role: ['scene_contract:view', 'attribute_dict:view'],
        children: [
          {
            path: 'cp-info',
            label: '场景契约',
            role: ['scene_contract:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/cp-info')),
          },
          {
            path: 'cp-info/details',
            label: '场景契约详情',
            role: ['scene_contract:edit', 'scene_contract:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/cp-manager/cp-info/details')),
          },
          {
            path: 'attribute',
            label: '属性字典',
            role: ['attribute_dict:view'],
            element: lazyLoad(() => import('@/pages/cp-manager/attribute')),
          },
        ],
      },
      {
        icon: <MenuOutlined />,
        label: '模型管理',
        path: 'model-platform',
        role: ['nse_model:view'],
        children: [
          {
            path: 'model',
            label: '模型',
            role: ['nse_model:view'],
            element: lazyLoad(() => import('@/pages/model-platform/model')),
          },
          {
            path: 'model/details',
            label: '模型编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/model-platform/model/details')),
            role: ['nse_model:view'],
          },
          {
            path: 'model/detailsView',
            label: '模型详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/model-platform/model/detailsView')),
            role: ['nse_model:view'],
          },
        ],
      },
      {
        icon: <FunctionOutlined />,
        label: '特征平台',
        path: 'feature-manage',
        //role: ['nse_feature:view', 'nse_feature_function:view', 'nse_data_view:view'],
        children: [
          {
            path: 'feature',
            label: '特征管理',
            // element: lazyLoad(<Feature />),
            element: lazyLoad(() => import('@/pages/feature-manage/feature')),
            role: ['nse_feature:view'],
          },
          {
            path: 'rename',
            label: '特征重命名列表',
            role: ['nse_feature:view'],
            element: lazyLoad(() => import('@/pages/rename/feature')),
          },
          {
            path: 'rename/detailsView',
            label: '特征重命名查看',
            hidden: true,
            element: lazyLoad(() => import('@/pages/rename/feature/detailsView')),
          },
          {
            path: 'rename/details',
            label: '特征重命名任务新增',
            role: ['nse_feature:edit'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/rename/feature/details')),
          },
          {
            path: 'feature/details',
            label: '特征编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/feature-manage/feature/details')),
            role: ['nse_feature:view'],
          },
          {
            path: 'feature/detailsView',
            hidden: true,
            label: '特征详情',
            element: lazyLoad(() => import('@/pages/feature-manage/feature/detailsView')),
            role: ['nse_feature:view'],
          },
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
          {
            path: 'blood-line/list',
            label: '血缘关系',
            element: lazyLoad(() => import('@/pages/feature-manage/blood-line/list')),
            role: ['nse_feature:view', 'nse_feature_function:view', 'nse_data_view:view'],
          },
          {
            path: 'feature-classify',
            label: '特征分类管理',
            element: lazyLoad(() => import('@/pages/feature-manage/feature-classify')),
            role: ['nse_feature:view'],
          },
        ],
      },

      {
        icon: <BranchesOutlined />,
        path: '',
        key: 'strategy',
        label: '策略平台',
        role: [
          'nse_fast_rule:view',
          'nse_deep_rule:view',
          'nse_deep_rule_set:view',
          'custom_decision:view',
          'decision_code:view',
          'rule_category:view',
          'nse_flow_selector:view',
          'nse_master_flow:view',
          'nse_decision_tree:view',
          'nse_identification_tree:view',
        ],
        children: [
          {
            label: '快速识别',
            role: ['nse_fast_rule:view'],
            path: '',
            key: 'fastIdentify',
            children: [
              {
                path: 'strategy-manage/rule-speed',
                label: '快速规则',
                role: ['nse_fast_rule:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-speed')),
              },
              {
                path: 'strategy-manage/rule-speed/detailsView',
                label: '快速规则查看',
                role: ['nse_fast_rule:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-speed/detailsView')),
              },
              {
                path: 'strategy-manage/rule-speed/details',
                label: '快速规则详情',
                role: ['nse_fast_rule:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-speed/details')),
              },
            ],
          },
          {
            path: '',
            key: 'deep',
            label: '深度识别',
            role: [
              'nse_deep_rule:view',
              'nse_deep_rule_set:view',
              'nse_flow_selector:view',
              'nse_master_flow:view',
              'nse_decision_tree:view',
              'nse_identification_tree:view',
            ],
            children: [
              {
                path: 'flow/selector',
                label: '选择器',
                role: ['nse_flow_selector:view'],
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
                role: ['nse_master_flow:view'],
                element: lazyLoad(() => import('@/pages/flow/deciFlow')),
              },
              {
                path: 'flow/deciFlow/detailsView',
                label: '主决策流查看',
                role: ['nse_master_flow:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciFlow/detailsView')),
              },
              {
                path: 'flow/deciFlow/details',
                label: '主决策详情',
                role: ['nse_master_flow:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciFlow/details')),
              },
              {
                path: 'flow/recognition',
                label: '识别子流',
                role: ['nse_identification_tree:view'],
                element: lazyLoad(() => import('@/pages/flow/recognition')),
              },
              {
                path: 'flow/recognition/detailsView',
                label: '识别子流查看',
                role: ['nse_identification_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/recognition/detailsView')),
              },
              {
                path: 'flow/recognition/details',
                label: '识别子流详情',
                role: ['nse_identification_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/recognition/details')),
              },
              {
                path: 'strategy-manage/rule-depths',
                label: '深度规则集',
                role: ['nse_deep_rule_set:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depths')),
              },
              {
                path: 'strategy-manage/rule-depths/detailsView',
                label: '深度规则集查看',
                role: ['nse_deep_rule_set:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depths/detailsView')),
              },
              {
                path: 'strategy-manage/rule-depths/details',
                label: '深度规则集详情',
                role: ['nse_deep_rule_set:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depths/details')),
              },
              {
                path: 'strategy-manage/rule-depth',
                label: '深度规则',
                role: ['nse_deep_rule:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depth')),
              },
              {
                path: 'strategy-manage/rule-depth/detailsView',
                label: '深度规则查看',
                role: ['nse_deep_rule:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depth/detailsView')),
              },
              {
                path: 'strategy-manage/rule-depth/details',
                label: '深度规则详情',
                role: ['nse_deep_rule:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-depth/details')),
              },
              {
                path: 'flow/deciTree',
                label: '决策子流',
                role: ['nse_decision_tree:view'],
                element: lazyLoad(() => import('@/pages/flow/deciTree')),
              },
              {
                path: 'flow/deciTree/detailsView',
                label: '决策子流查看',
                role: ['nse_decision_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciTree/detailsView')),
              },
              {
                path: 'flow/deciTree/details',
                label: '决策子流详情',
                role: ['nse_decision_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/deciTree/details')),
              },
              {
                path: 'flow/indicator/details',
                label: '指标规则详情',
                role: ['nse_decision_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/indicator/details')),
              },
              {
                path: 'flow/indicator/detailsView',
                label: '指标规则查看',
                role: ['nse_identification_tree:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/flow/indicator/detailsView')),
              },
            ],
          },
          {
            label: '自定义决策',
            role: ['custom_decision:view'],
            path: '',
            key: 'custom_decision',
            children: [
              {
                path: 'strategy-manage/custom-decision',
                label: '自定义决策结果',
                role: ['custom_decision:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/custom-decision')),
              },
              {
                path: 'strategy-manage/custom-decision/detailsView',
                label: '自定义决策结果查看',
                role: ['custom_decision:view'],
                hidden: true,
                element: lazyLoad(() =>
                  import('@/pages/strategy-manage/custom-decision/detailsView')
                ),
              },
              {
                path: 'strategy-manage/custom-decision/details',
                label: '自定义决策结果详情',
                role: ['custom_decision:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/strategy-manage/custom-decision/details')),
              },
            ],
          },
          {
            label: '后置路由',
            role: ['post_route:view'],
            path: '',
            key: 'post-routing',
            children: [
              {
                path: 'post-routing',
                label: '后置路由规则',
                role: ['post_route:view'],
                hidden: platform !== platformEnum.SC,
                element: lazyLoad(() => import('@/pages/post-routing')),
              },
              {
                path: 'post-routing/details',
                label: '后置路由-详情',
                role: ['post_route:view'],
                hidden: true,
                element: lazyLoad(() => import('@/pages/post-routing/details')),
              },
            ],
          },

          {
            label: '公共配置',
            role: ['decision_code:view', 'nse_rule_action:view'],
            path: '',
            key: 'strategy-common',
            children: [
              {
                path: 'strategy-manage/decision-code',
                label: '决策码管理',
                role: ['decision_code:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/decision-code')),
              },
              {
                path: 'strategy-manage/rule-classify',
                label: '规则分类管理',
                role: ['rule_category:view'],
                element: lazyLoad(() => import('@/pages/strategy-manage/rule-classify')),
              },
              // {
              //   path: 'strategy-manage/action',
              //   label: 'Action管理',
              //   role: ['nse_rule_action:view'],
              //   element: lazyLoad(() => import('@/pages/strategy-manage/action'))
              // },
            ],
          },
        ],
      },
      {
        icon: <FileMarkdownOutlined />,
        label: '名单库管理',
        path: '',
        key: 'bwlist',
        hidden: getEnv() == 'pro',
        role: ['bwlist_detail:view', 'list_library:view'],
        children: [
          {
            path: 'bwlist/queryBwList',
            label: '名单查询',
            element: lazyLoad(() => import('@/pages/bwlist/queryBwList')),
          },
          {
            path: 'bwlist/bwlist',
            label: '名单库定义',
            element: lazyLoad(() => import('@/pages/bwlist/bwList')),
          },
          {
            path: 'bwlist/queryScenes',
            label: '服务场景配置',
            element: lazyLoad(() => import('@/pages/bwlist/queryScenes')),
          },
          {
            path: 'bwlist/queryLog',
            label: '名单库日志查询',
            element: lazyLoad(() => import('@/pages/bwlist/queryLog')),
          },
          {
            path: 'list-rule',
            label: '名单库规则配置',
            element: lazyLoad(() => import('@/pages/list-rule')),
          },
          {
            path: 'list-rule/detailsView',
            label: '名单库规则查看',
            hidden: true,
            element: lazyLoad(() => import('@/pages/list-rule/detailsView')),
          },
          {
            path: 'list-rule/details',
            label: '名单库规则编辑',
            hidden: true,
            element: lazyLoad(() => import('@/pages/list-rule/details')),
          },
          {
            path: 'list-rule/history',
            label: '名单规则发布历史',
            element: lazyLoad(() => import('@/pages/list-rule/history')),
          },
          {
            path: 'bwlist/log',
            label: '名单更新日志',
            element: lazyLoad(() => import('@/pages/bwlist/log')),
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
          {
            path: 'report',
            label: '旁路报告',
            role: ['release_bypass_report:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/publish/report')),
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
            path: 'history',
            label: '发布历史(策略维度)',
            role: ['release_order_history:view'],
            element: lazyLoad(() => import('@/pages/publish/history/history')),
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
        role: ['counter_data_flow:view', 'nse_decision_table:view'],
        children: [
          {
            path: 'decision-table',
            label: '决策表管理',
            role: ['nse_decision_table:view'],
            element: lazyLoad(() => import('@/pages/decision-table')),
          },
          {
            path: 'decision-table/detailsView',
            label: '决策表查看',
            role: ['nse_decision_table:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/decision-table/detailsView')),
          },
          {
            path: 'decision-table/details',
            label: '决策表详情',
            role: ['nse_decision_table:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/decision-table/details')),
          },
          {
            path: 'decision-table/data-config',
            label: '决策表数据配置',
            role: ['nse_decision_table:view'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/decision-table/data-config')),
          },
        ],
      },

      {
        icon: <ToolOutlined />,
        label: '通用工具',
        path: 'tool',
        role: ['system_tools_d:view'],
        children: [
          {
            path: 'strategy-common',
            label: '规则查询',
            role: ['system_tools_d:view'],
            element: lazyLoad(() => import('@/pages/tool/RuleQuery')),
          },
          // {
          //   path: 'scenes-switch',
          //   label: '场景切流配置',
          //   role: ['scenes_switch_config:view'],
          //   element: lazyLoad(() => import('@/pages/tool/ScenesSwitch'))
          // },
          {
            path: 'feature-query',
            label: '特征查询',
            role: ['nse_tool_feature_search:view'],
            element: lazyLoad(() => import('@/pages/tool/FeatureQuery')),
          },
          {
            path: 'agg-list',
            label: '事件聚合查询',
            role: ['agg_query:view', 'agg_query_bypass:view'],
            element: lazyLoad(() => import('@/pages/tool/agg-list')),
          },
        ],
      },
      {
        icon: <AimOutlined />,
        label: '基础配置',
        // role: ['base_configs:view'],
        path: 'basicconfig',
        children: [
          {
            path: 'event/polymers',
            label: '事件聚合配置',
            role: ['agg_query:config'],
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers')),
          },
          {
            path: 'event/polymers/details',
            label: '事件聚合配置-详情',
            role: ['agg_query:config'],
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/event-polymers/Detail')),
          },
          {
            path: 'eventpoint',
            label: '接入点管理',
            role: ['base_configs:view'],
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/eventpoint')),
          },
          {
            path: 'detail',
            label: '接入点管理-详情',
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/detail')),
          },
          {
            path: 'eventpoint/more',
            label: '接入点配置',
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/more')),
          },
          {
            path: 'editNormalizeRule',
            label: '接入点数据标准化规则',
            hidden: true,
            element: lazyLoad(() => import('@/pages/basicconfig/eventpoint/editNormalizeRule')),
          },
          {
            path: 'actionlog',
            label: '接入配置操作日志',
            role: ['base_configs:view'],
            element: lazyLoad(() => import('@/pages/basicconfig/actionlog/actionlog')),
          },
        ],
      },
      {
        icon: <DotChartOutlined />,
        label: '数据分发策略',
        path: 'distributionPolicy',
        // role: [],
        children: [
          {
            path: 'list',
            label: '数据分发策略',
            role: ['data_dispatcher:view'],
            element: lazyLoad(() => import('@/pages/distributionPolicy/list')),
          },
          {
            path: 'details',
            label: '数据分发策略详情',
            // role: [],
            hidden: true,
            element: lazyLoad(() => import('@/pages/distributionPolicy/details')),
          },
        ],
      },
      {
        icon: <DotChartOutlined />,
        label: '异步风控引擎',
        path: '',
        role: [],
        children: [
          {
            path: 'asyncrisk/executeLog',
            label: '执行日志查询',
            role: ['async_risk_task:view'],
            element: lazyLoad(() => import('@/pages/asyncrisk/executeLog')),
          },
          {
            path: 'asyncrisk/hangupTask',
            label: '挂起任务查询',
            role: ['async_risk_handle_up:view'],
            element: lazyLoad(() => import('@/pages/asyncrisk/hangupTask')),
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

export  default () =>{
  return useRoutes(platformEnum.NSE==platform?routeListNSE:routeListVL)
}

const routeList=platformEnum.NSE==platform?routeListNSE:routeListVL
export {
  routeList
}
