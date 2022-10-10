// routers/index.js
import Loading from '@/components/Loading'
import LayoutPage from '@/layout'
import {
  AimOutlined,
  BranchesOutlined,
  DotChartOutlined,
  FunctionOutlined,
  MacCommandOutlined,
  MailOutlined,
  MenuOutlined,
  SendOutlined,
  TabletOutlined,
  ToolOutlined,
  UsergroupAddOutlined,
  UserOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { Spin } from 'antd'
import React, { lazy, Suspense } from 'react'
import { useRoutes } from 'react-router-dom'
// import { filterRoutes } from '@/utils'
const Index = lazy(() => import('@/pages/index'))
const NoMatch = lazy(() => import('@/pages/noMatch'))
const Forbidden = lazy(() => import('@/pages/forbidden'))
// const NoPerm = lazy(() => import('@/pages/noPerm'))
const User = lazy(() => import('@/pages/user'))
const UserProfile = lazy(() => import('@/pages/user/profile'))
const UserEdit = lazy(() => import('@/pages/user/detail'))
const Email = lazy(() => import('@/pages/email'))
const Perm = lazy(() => import('@/pages/perm'))
const PermEdit = lazy(() => import('@/pages/perm/detail'))
const EventQuery = lazy(() => import('@/pages/eventQuery'))
const DistributionPolicyList = lazy(() => import('@/pages/distributionPolicy/list'))
const DistributionPolicyDetails = lazy(() => import('@/pages/distributionPolicy/details'))
//发布单
const ToPublish = lazy(() => import('@/pages/publish/toPublish'))
const PublishList = lazy(() => import('@/pages/publish/list/list'))
const Approve = lazy(() => import('@/pages/publish/approve'))
const History = lazy(() => import('@/pages/publish/history/history'))
const Report = lazy(() => import('@/pages/publish/report'))
//场景契约管理
const CPinfo = lazy(() => import('@/pages/cp-manager/cp-info'))
const CPinfoDetail = lazy(() => import('@/pages/cp-manager/cp-info/details'))
const Attribute = lazy(() => import('@/pages/cp-manager/attribute'))

//策略平台
//选择器
const Selector = lazy(() => import('@/pages/flow/selector'))
const SelectorView = lazy(() => import('@/pages/flow/selector/detailsView'))
const SelectorDetail = lazy(() => import('@/pages/flow/selector/details'))
//主决策流
const DeciFlow = lazy(() => import('@/pages/flow/deciFlow'))
const DeciFlowView = lazy(() => import('@/pages/flow/deciFlow/detailsView'))
const DeciFlowDetail = lazy(() => import('@/pages/flow/deciFlow/details'))
//识别主流
const Recognition = lazy(() => import('@/pages/flow/recognition'))
const RecognitionView = lazy(() => import('@/pages/flow/recognition/detailsView'))
const RecognitionDetail = lazy(() => import('@/pages/flow/recognition/details'))
//决策子流
const DeciTree = lazy(() => import('@/pages/flow/deciTree'))
const DeciTreeView = lazy(() => import('@/pages/flow/deciTree/detailsView'))
const DeciTreeDetail = lazy(() => import('@/pages/flow/deciTree/details'))
//快速规则
const RuleSpeed = lazy(() => import('@/pages/strategy-manage/rule-speed'))
const RuleSpeedView = lazy(() => import('@/pages/strategy-manage/rule-speed/detailsView'))
const RuleSpeedDetail = lazy(() => import('@/pages/strategy-manage/rule-speed/details'))
//深度规则集
const Ruledepths = lazy(() => import('@/pages/strategy-manage/rule-depths'))
const RuledepthsView = lazy(() => import('@/pages/strategy-manage/rule-depths/detailsView'))
const RuledepthsDetail = lazy(() => import('@/pages/strategy-manage/rule-depths/details'))
//深度规则
const Ruledepth = lazy(() => import('@/pages/strategy-manage/rule-depth'))
const RuledepthView = lazy(() => import('@/pages/strategy-manage/rule-depth/detailsView'))
const RuledepthDetail = lazy(() => import('@/pages/strategy-manage/rule-depth/details'))

//自定义决策结果
const CustomDecision = lazy(() => import('@/pages/strategy-manage/custom-decision'))
const CustomDecisionView = lazy(() => import('@/pages/strategy-manage/custom-decision/detailsView'))
const CustomDecisionDetail = lazy(() => import('@/pages/strategy-manage/custom-decision/details'))
//决策码管理
const DecisionCode = lazy(() => import('@/pages/strategy-manage/decision-code'))
//规则分类管理
const RuleClassify = lazy(() => import('@/pages/strategy-manage/rule-classify'))
//规则分类管理
const Action = lazy(() => import('@/pages/strategy-manage/action'))

//在线数据产品
//决策表
const DecisionTable = lazy(() => import('@/pages/decision-table'))
const DecisionTableView = lazy(() => import('@/pages/decision-table/detailsView'))
const DecisionTableDetail = lazy(() => import('@/pages/decision-table/details'))
const DecisionTableConfig = lazy(() => import('@/pages/decision-table/data-config'))

// 函数
const Func = lazy(() => import('@/pages/func'))
const FuncDetails = lazy(() => import('@/pages/func/DetailsView'))
const FuncEdit = lazy(() => import('@/pages/func/Detail'))
// 数据视图
const DataViewList = lazy(() => import('@/pages/feature-manage/data-view'))
const DataViewDetail = lazy(() => import('@/pages/feature-manage/data-view/detailsView'))
const DataViewEdit = lazy(() => import('@/pages/feature-manage/data-view/details'))
// feature-classify
const FeatureClassifyList = lazy(() => import('@/pages/feature-manage/feature-classify'))
const Feature = lazy(() => import('@/pages/feature-manage/feature'))
const FeatureEdit = lazy(() => import('@/pages/feature-manage/feature/details'))
const FeatureDetail = lazy(() => import('@/pages/feature-manage/feature/detailsView'))
// emp-基础配置
const Eventpoint = lazy(() => import('@/pages/basicconfig/eventpoint/eventpoint'))
const EventpointDetail = lazy(() => import('@/pages/basicconfig/eventpoint/detail'))
const EventpointMore = lazy(() => import('@/pages/basicconfig/eventpoint/more'))
const EditNormalizeRule = lazy(() => import('@/pages/basicconfig/eventpoint/editNormalizeRule'))
const ActionLog = lazy(() => import('@/pages/basicconfig/actionlog/actionlog'))
const Biz = lazy(() => import('@/pages/basicconfig/biz/biz'))
// const Blood = lazy(() => import('@/pages/feature-manage/blood-line/list'))

import Blood from '@/pages/feature-manage/blood-line/list'

// Forbidden

// 实现懒加载的用Suspense包裹 定义函数
const lazyLoad = (children) => {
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
      {children}
    </Suspense>
  )
}

const routeList = [
  {
    path: '',
    element: <LayoutPage />,
    children: [
      {
        path: '/',
        element: lazyLoad(<Index />),
      },
      {
        path: '',
        key: 'permission-manage',
        role: 'administrator',
        icon: <UsergroupAddOutlined />,
        title: '权限管理',
        children: [
          {
            path: 'user',
            title: '用户管理',
            role: 'administrator',
            element: lazyLoad(<User />),
          },
          {
            path: 'user/profile',
            title: '个人中心',
            hidden: true,
            element: lazyLoad(<UserProfile />),
          },
          {
            path: 'user/edit',
            title: '用户编辑',
            hidden: true,
            role: 'administrator',
            element: lazyLoad(<UserEdit />),
          },
          {
            path: 'email',
            title: '邮件组管理',
            role: 'administrator',
            element: lazyLoad(<Email />),
          },
          {
            path: 'permission',
            title: '权限组管理',
            role: 'administrator',
            element: lazyLoad(<Perm />),
          },
          {
            path: 'permission/edit',
            title: '权限组编辑',
            hidden: true,
            role: 'administrator',
            element: lazyLoad(<PermEdit />),
          },
        ],
      },

      {
        path: 'event-query',
        title: '事件查询',
        role: 'risk_event:view',
        icon: <MacCommandOutlined />,
        element: lazyLoad(<EventQuery />),
      },
      // {
      //   path: 'publish/toPublish',
      //   title: '待发布清单',
      //   // auth: 'perms:role:query',
      //   icon: 'team',
      //   element: lazyLoad(<ToPublish />),
      // },

      {
        icon: <MenuOutlined />,
        title: '场景契约管理',
        path: 'cp-manager',
        role: ['scene_contract:view', 'attribute_dict:view'],
        children: [
          {
            key: 'cp-info',
            path: 'cp-info',
            title: '场景契约',
            role: ['scene_contract:view'],
            element: lazyLoad(<CPinfo />),
          },
          {
            key: 'cp-info/details',
            path: 'cp-info/details',
            title: '场景契约详情',
            role: ['scene_contract:edit', 'scene_contract:view'],
            element: lazyLoad(<CPinfoDetail />),
          },
          {
            key: 'attribute',
            path: 'attribute',
            title: '属性字典',
            role: ['attribute_dict:view'],
            element: lazyLoad(<Attribute />),
          },
        ],
      },
      {
        icon: <FunctionOutlined />,
        title: '特征平台',
        path: 'feature-manage',
        //role: ['nse_feature:view', 'nse_feature_function:view', 'nse_data_view:view'],
        children: [
          {
            path: 'feature',
            title: '特征管理',
            element: lazyLoad(<Feature />),
            role: ['nse_feature:view'],
          },
          {
            path: 'feature/details',
            title: '特征编辑',
            hidden: true,
            element: lazyLoad(<FeatureEdit />),
            role: ['nse_feature:view'],
          },
          {
            path: 'feature/detailsView',
            hidden: true,
            title: '特征详情',
            element: lazyLoad(<FeatureDetail />),
            role: ['nse_feature:view'],
          },
          {
            path: 'func',
            title: '函数管理',
            element: lazyLoad(<Func />),
            role: ['nse_feature_function:view'],
          },
          {
            path: 'func/details',
            title: '函数编辑',
            // element: <>函数详情</>,
            element: lazyLoad(<FuncEdit />),
            hidden: true,
            role: ['nse_feature_function:view'],
          },
          {
            path: 'func/detailsView',
            title: '函数详情',
            // element: <>函数详情</>,
            element: lazyLoad(<FuncDetails />),
            hidden: true,
            role: ['nse_feature_function:view'],
          },
          {
            path: 'data-view',
            title: '数据视图',
            element: lazyLoad(<DataViewList />),
            role: ['nse_data_view:view'],
          },
          {
            path: 'data-view/details',
            title: '数据视图编辑',
            hidden: true,

            element: lazyLoad(<DataViewEdit />),
            role: ['nse_data_view:view'],
          },
          {
            path: 'data-view/detailsView',
            hidden: true,
            title: '数据视图详情',
            element: lazyLoad(<DataViewDetail />),
            role: ['nse_data_view:view'],
          },
          {
            path: 'blood-line/list',
            title: '血缘关系',
            element: lazyLoad(<Blood />),
            // role: [],
          },
          {
            path: 'feature-classify',
            title: '特征分类管理',
            element: lazyLoad(<FeatureClassifyList />),
            role: ['nse_feature:view'],
          },
        ],
      },

      {
        icon: <BranchesOutlined />,
        path: '',
        title: '策略平台',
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
            title: '快速识别',
            role: ['nse_fast_rule:view'],
            path: '',
            children: [
              {
                path: 'strategy-manage/rule-speed',
                title: '快速规则',
                role: ['nse_fast_rule:view'],
                element: lazyLoad(<RuleSpeed />),
              },
              {
                path: 'strategy-manage/rule-speed/detailsView',
                title: '快速规则查看',
                role: ['nse_fast_rule:view'],
                hidden: true,
                element: lazyLoad(<RuleSpeedView />),
              },
              {
                path: 'strategy-manage/rule-speed/details',
                title: '快速规则详情',
                role: ['nse_fast_rule:view'],
                hidden: true,
                element: lazyLoad(<RuleSpeedDetail />),
              },
            ],
          },
          {
            path: '',
            title: '深度识别',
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
                key: 'flow/selector',
                path: 'flow/selector',
                title: '选择器',
                role: ['nse_flow_selector:view'],
                element: lazyLoad(<Selector />),
              },
              {
                key: 'flow/selectorView',
                path: 'flow/selector/detailsView',
                title: '选择器查看',
                hidden: true,
                element: lazyLoad(<SelectorView />),
              },
              {
                key: 'flow/selectorView',
                path: 'flow/selector/details',
                title: '选择器详情',
                hidden: true,
                element: lazyLoad(<SelectorDetail />),
              },
              {
                path: 'flow/deciFlow',
                title: '主决策流',
                role: ['nse_master_flow:view'],
                element: lazyLoad(<DeciFlow />),
              },
              {
                path: 'flow/deciFlow/detailsView',
                title: '主决策流查看',
                role: ['nse_master_flow:view'],
                hidden: true,
                element: lazyLoad(<DeciFlowView />),
              },
              {
                path: 'flow/deciFlow/details',
                title: '主决策详情',
                role: ['nse_master_flow:view'],
                hidden: true,
                element: lazyLoad(<DeciFlowDetail />),
              },
              {
                path: 'flow/recognition',
                title: '识别子流',
                role: ['nse_identification_tree:view'],
                element: lazyLoad(<Recognition />),
              },
              {
                path: 'flow/recognition/detailsView',
                title: '识别子流查看',
                role: ['nse_identification_tree:view'],
                hidden: true,
                element: lazyLoad(<RecognitionView />),
              },
              {
                path: 'flow/recognition/details',
                title: '识别子流详情',
                role: ['nse_identification_tree:view'],
                hidden: true,
                element: lazyLoad(<RecognitionDetail />),
              },
              {
                path: 'strategy-manage/rule-depths',
                title: '深度规则集',
                role: ['nse_deep_rule_set:view'],
                element: lazyLoad(<Ruledepths />),
              },
              {
                path: 'strategy-manage/rule-depths/detailsView',
                title: '深度规则集查看',
                role: ['nse_deep_rule_set:view'],
                hidden: true,
                element: lazyLoad(<RuledepthsView />),
              },
              {
                path: 'strategy-manage/rule-depths/details',
                title: '深度规则集详情',
                role: ['nse_deep_rule_set:view'],
                hidden: true,
                element: lazyLoad(<RuledepthsDetail />),
              },
              {
                path: 'strategy-manage/rule-depth',
                title: '深度规则',
                role: ['nse_deep_rule:view'],
                element: lazyLoad(<Ruledepth />),
              },
              {
                path: 'strategy-manage/rule-depth/detailsView',
                title: '深度规则查看',
                role: ['nse_deep_rule:view'],
                hidden: true,
                element: lazyLoad(<RuledepthView />),
              },
              {
                path: 'strategy-manage/rule-depth/details',
                title: '深度规则详情',
                role: ['nse_deep_rule:view'],
                hidden: true,
                element: lazyLoad(<RuledepthDetail />),
              },
              {
                path: 'flow/deciTree',
                title: '决策子流',
                role: ['nse_decision_tree:view'],
                element: lazyLoad(<DeciTree />),
              },
              {
                path: 'flow/deciTree/detailsView',
                title: '决策子流查看',
                role: ['nse_decision_tree:view'],
                hidden: true,
                element: lazyLoad(<DeciTreeView />),
              },
              {
                path: 'flow/deciTree/details',
                title: '决策子流详情',
                role: ['nse_decision_tree:view'],
                hidden: true,
                element: lazyLoad(<DeciTreeDetail />),
              },
            ],
          },
          {
            title: '自定义决策',
            role: ['custom_decision:view'],
            children: [
              {
                path: 'strategy-manage/custom-decision',
                title: '自定义决策结果',
                role: ['custom_decision:view'],
                element: lazyLoad(<CustomDecision />),
              },
              {
                path: 'strategy-manage/custom-decision/detailsView',
                title: '自定义决策结果查看',
                role: ['custom_decision:view'],
                hidden: true,
                element: lazyLoad(<CustomDecisionView />),
              },
              {
                path: 'strategy-manage/custom-decision/details',
                title: '自定义决策结果详情',
                role: ['custom_decision:view'],
                hidden: true,
                element: lazyLoad(<CustomDecisionDetail />),
              },
            ],
          },
          {
            title: '公共配置',
            role: ['decision_code:view', 'nse_feature:view', 'nse_rule_action:view'],
            children: [
              {
                path: 'strategy-manage/decision-code',
                title: '决策码管理',
                role: ['decision_code:view'],
                element: lazyLoad(<DecisionCode />),
              },
              {
                path: 'strategy-manage/rule-classify',
                title: '规则分类管理',
                role: ['rule_category:view'],
                element: lazyLoad(<RuleClassify />),
              },
              {
                path: 'strategy-manage/action',
                title: 'Action管理',
                role: ['nse_rule_action:view'],
                element: lazyLoad(<Action />),
              },
            ],
          },
        ],
      },
      {
        icon: <SendOutlined />,
        title: '发布管理',
        path: 'publish',
        role: ['rule_basic:view', 'rule_biz:view'],
        children: [
          {
            path: 'toPublish',
            title: '待发布清单',
            element: lazyLoad(<ToPublish />),
          },
          {
            path: 'list',
            title: '发布单',
            element: lazyLoad(<PublishList />),
          },
          {
            path: 'approve',
            title: '待审核',
            element: lazyLoad(<Approve />),
          },
          {
            path: 'history',
            title: '发布历史',
            element: lazyLoad(<History />),
          },
          {
            path: 'report',
            title: '旁路报告',
            element: lazyLoad(<Report />),
            hidden: true,
          },
        ],
      },
      {
        icon: <WarningOutlined />,
        title: '监控中心',
        path: 'monitor-center',
        // role: '',
        children: [
          {
            path: 'scenes',
            title: '场景监控',
            role: [],
            element: <>属性字典</>,
          },
        ],
      },
      {
        icon: <TabletOutlined />,
        title: '在线数据产品',
        path: '',
        role: ['counter_data_flow:view', 'nse_decision_table:view'],
        children: [
          // {
          //   path: 'counter',
          //   title: 'counter流量统计',
          //   role: ['counter_data_flow:view'],
          //   element: <>属性字典</>,
          // },
          {
            path: 'decision-table',
            title: '决策表管理',
            role: ['nse_decision_table:view'],
            element: lazyLoad(<DecisionTable />),
          },
          {
            path: 'decision-table/detailsView',
            title: '决策表查看',
            role: ['nse_decision_table:view'],
            hidden: true,
            element: lazyLoad(<DecisionTableView />),
          },
          {
            path: 'decision-table/details',
            title: '决策表详情',
            role: ['nse_decision_table:view'],
            hidden: true,
            element: lazyLoad(<DecisionTableDetail />),
          },
          {
            path: 'decision-table/data-config',
            title: '决策表数据配置',
            role: ['nse_decision_table:view'],
            hidden: true,
            element: lazyLoad(<DecisionTableConfig />),
          },
        ],
      },

      {
        icon: <ToolOutlined />,
        title: '通用工具',
        path: 'utils',
        role: ['system_tools_d:view'],
        children: [
          {
            path: 'strategy-common',
            title: '规则查询',
            role: ['system_tools_d:view'],
            element: <>属性字典</>,
          },
          {
            path: 'scenes-switch',
            title: '场景切流配置',
            role: ['scenes_switch_config:view'],
            element: <>属性字典</>,
          },
          {
            path: 'feature-commontool',
            title: '特征查询',
            role: ['system_tools_d:view'],
            element: <>属性字典</>,
          },
        ],
      },
      {
        icon: <AimOutlined />,
        title: '基础配置',
        // role: ['base_configs:view'],
        path: 'basicconfig',
        children: [
          {
            path: 'eventpoint',
            title: '接入点管理',
            element: lazyLoad(<Eventpoint />),
          },
          {
            path: 'detail',
            title: '接入点管理-详情',
            element: lazyLoad(<EventpointDetail />),
            hidden: true,
          },
          {
            path: 'eventpoint/more',
            title: '接入点配置',
            element: lazyLoad(<EventpointMore />),
            hidden: true,
          },
          {
            path: 'editNormalizeRule',
            title: '接入点数据标准化规则',
            element: lazyLoad(<EditNormalizeRule />),
            hidden: true,
          },
          {
            path: 'actionlog',
            title: '操作日志',
            element: lazyLoad(<ActionLog />),
          },
          {
            path: 'biz',
            title: '业务线',
            element: lazyLoad(<Biz />),
          },
        ],
      },
      {
        icon: <DotChartOutlined />,
        title: '数据分发策略',
        path: 'distributionPolicy',
        // role: [],
        children: [
          {
            path: 'list',
            title: '数据分发策略',
            // role: [],
            element: lazyLoad(<DistributionPolicyList />),
          },
          {
            path: 'details',
            title: '数据分发策略详情',
            // role: [],
            hidden: true,
            element: lazyLoad(<DistributionPolicyDetails />),
          },
        ],
      },
      {
        path: '403',
        name: '无权限',
        element: lazyLoad(<Forbidden />),
      },
      {
        path: '*',
        name: 'No Match',
        key: '*',
        element: lazyLoad(<NoMatch />),
      },
    ],
  },
]

export default () => {
  return useRoutes(routeList)
}
export { routeList }
